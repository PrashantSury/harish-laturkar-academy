import "server-only";

export const PDF_BUCKET = "study-materials";

function isPublicKey(key: string): boolean {
  if (key.startsWith("sb_publishable_")) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;

  try {
    // This inspects the configured legacy key's type. Supabase verifies the JWT.
    const claims: { role?: string } = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return claims?.role === "anon";
  } catch {
    return false;
  }
}

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !/^https?:\/\//i.test(url) || !key || !isPublicKey(key)) return null;

  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password) return null;
    return { url, key };
  } catch {
    return null;
  }
}
