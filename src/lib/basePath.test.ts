import { describe, expect, it } from "vitest";
import { BASE_PATH, withBase } from "./basePath";

describe("withBase", () => {
  it("prefixes root-relative paths", () => {
    expect(withBase("/art/x.webp")).toBe(`${BASE_PATH}/art/x.webp`);
    expect(withBase("/#work")).toBe(`${BASE_PATH}/#work`);
  });
  it("leaves hashes, relative, protocol-relative and absolute URLs alone", () => {
    for (const url of [
      "#main",
      "art/x.webp",
      "//cdn.example/x",
      "https://example.com/x",
      "",
    ])
      expect(withBase(url)).toBe(url);
  });
});
