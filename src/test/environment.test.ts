import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { preProcessFile } from "typescript";
import { describe, expect, it, vi } from "vitest";
import { getSupabaseConfig } from "@/lib/supabase/config";

function applicationFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "test") return [];
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) return applicationFiles(file);
    return /\.tsx?$/.test(file) ? [file] : [];
  });
}

function isFile(path: string) {
  return statSync(path, { throwIfNoEntry: false })?.isFile();
}

describe("environment isolation", () => {
  it("keeps secrets outside public env lookups and the transitive client import graph", () => {
    const files = applicationFiles(resolve("src"));
    const sources = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));
    const secret = /\b(?:YOUTUBE_API_KEY|SUPABASE_(?:SECRET_KEY|SERVICE_ROLE_KEY|SERVICE_KEY))\b/;
    const clientDirective = /^["']use client["'];/;
    const seen = new Set<string>();
    function visit(file: string) {
      if (seen.has(file)) return;
      seen.add(file);
      const source = sources.get(file);
      if (!source || /^["']use server["'];/.test(source)) return; // Next.js creates a server action reference.
      expect(source, file).not.toMatch(secret);
      expect(source, file).not.toMatch(/import ["']server-only["']/);
      for (const { fileName } of preProcessFile(source, true, true).importedFiles) {
        const target = fileName.startsWith("@/") ? resolve("src", fileName.slice(2))
          : fileName.startsWith(".") ? resolve(dirname(file), fileName) : null;
        if (!target) continue;
        const resolved = [target, target + ".ts", target + ".tsx", resolve(target, "index.ts")].find(isFile);
        if (resolved) visit(resolved);
      }
    }
    for (const [file, source] of sources) {
      expect(source, file).not.toMatch(/NEXT_PUBLIC_[A-Z_]*(?:YOUTUBE_API_KEY|SERVICE_ROLE|SECRET_KEY)/);
      if (secret.test(source)) expect(source, file).toMatch(/import ["']server-only["']/);
      if (clientDirective.test(source)) visit(file);
    }
  });

  it("rejects missing or malformed Supabase settings and accepts a public key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    expect(getSupabaseConfig()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https:example.test");
    expect(getSupabaseConfig()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "not a URL");
    expect(getSupabaseConfig()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.example.test");
    expect(getSupabaseConfig()).toEqual({ url: "https://supabase.example.test", key: "sb_publishable_test" });
  });

  it("rejects elevated Supabase keys supplied in either public slot", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_secret_test");
    expect(getSupabaseConfig()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
    const legacyKey = (role: string) => "header." + Buffer.from(JSON.stringify({ role })).toString("base64url") + ".signature";
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", legacyKey("service_role"));
    expect(getSupabaseConfig()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", legacyKey("anon"));
    expect(getSupabaseConfig()?.key).toBe(legacyKey("anon"));
  });
});
