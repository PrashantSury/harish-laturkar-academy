import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ComponentProps } from "react";
import { afterEach, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn((url: string) => { throw new Error(`Redirect to ${url}`); }),
  notFound: vi.fn(() => { throw new Error("Not found"); }),
}));

vi.mock("next/image", () => ({
  default: ({ unoptimized, ...props }: ComponentProps<"img"> & { unoptimized?: boolean }) => {
    void unoptimized;
    return createElement("img", props);
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.lang = "";
});
