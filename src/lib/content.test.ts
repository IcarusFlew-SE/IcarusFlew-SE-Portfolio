import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CASE_STUDY_SECTIONS,
  getProfile,
  getProjects,
  parseProject,
  splitChapters,
  thumbnailFiles,
} from "./content";
import { imageSize } from "./images";

const sections = `
## Problem & Constraints
a
## Architecture & Trade-offs
b
## Interactive Proof
c
## Measured Outcome
d`;

const project = (front: string, body = sections) =>
  `---\n${front}\n---\n${body}`;
const valid = `title: T\ntag: SYNC\nsummary: S\nrole: R\nperiod: "2024"\norder: 1\nstack: [TypeScript]`;

describe("parseProject", () => {
  it("keeps the third-project template valid, as a draft", () => {
    const raw = fs.readFileSync("content/projects/_template.md", "utf8");
    expect(parseProject("template", raw).draft).toBe(true);
  });

  it("defaults draft to false and accepts draft: true", () => {
    expect(parseProject("a", project(valid)).draft).toBe(false);
    expect(
      parseProject(
        "a",
        project(`${valid}
draft: true`),
      ).draft,
    ).toBe(true);
  });

  it("parses a valid project", () => {
    const p = parseProject("my-project", project(valid));
    expect(p).toMatchObject({
      slug: "my-project",
      title: "T",
      links: [],
      metrics: [],
    });
  });

  it("rejects a missing case-study section", () => {
    const body = sections.replace("## Measured Outcome", "## Outcome");
    expect(() => parseProject("x", project(valid, body))).toThrow(
      /Measured Outcome/,
    );
  });

  it("rejects a metric without a source", () => {
    const front = `${valid}\nmetrics: [{ label: Latency, value: "-40%" }]`;
    expect(() => parseProject("x", project(front))).toThrow(/source/);
  });

  it("rejects a highlight without a source and a lowercase tag", () => {
    const front = `${valid}\nhighlight: { value: "4 h", caption: C }`;
    expect(() => parseProject("x", project(front))).toThrow(/source/);
    const tag = valid.replace("tag: SYNC", "tag: sync");
    expect(() => parseProject("x", project(tag))).toThrow(/uppercase/);
  });

  it("rejects non-http links", () => {
    const front = `${valid}\nlinks: [{ label: X, href: "javascript:alert(1)" }]`;
    expect(() => parseProject("x", project(front))).toThrow();
    const ok = `${valid}\nlinks: [{ label: X, href: "https://example.com" }]`;
    expect(parseProject("x", project(ok)).links).toHaveLength(1);
  });

  it("rejects empty stack and non-kebab slugs", () => {
    expect(() =>
      parseProject("x", project(valid.replace("[TypeScript]", "[]"))),
    ).toThrow();
    expect(() => parseProject("My_Project", project(valid))).toThrow(
      /kebab-case/,
    );
  });
});

describe("splitChapters", () => {
  it("splits on ## headings, keeps the intro, ignores ### and inline ##", () => {
    const r = splitChapters(
      "Lead\n\n## Problem & Constraints\nA ## b\n### Sub\nc\n## Next\n",
    );
    expect(r.intro).toBe("Lead");
    expect(r.chapters).toEqual([
      {
        id: "problem-constraints",
        title: "Problem & Constraints",
        body: "A ## b\n### Sub\nc",
      },
      { id: "next", title: "Next", body: "" },
    ]);
  });

  it("gives every real project its four chapters", () => {
    for (const p of getProjects())
      expect(p.chapters.map((c) => c.title)).toEqual([...CASE_STUDY_SECTIONS]);
  });
});

describe("thumbnail and duration", () => {
  const thumb = (src: string, alt = "A") =>
    `${valid}\nduration: 4 months\nthumbnail: { src: "${src}", alt: "${alt}", width: 1600, height: 800 }`;

  it("accepts a public path without extension", () => {
    const p = parseProject("x", project(thumb("/work/x/cover")));
    expect(p.duration).toBe("4 months");
    expect(p.thumbnail).toMatchObject({ src: "/work/x/cover", width: 1600 });
    expect(thumbnailFiles("/work/x/cover")).toEqual([
      "/work/x/cover-800.avif",
      "/work/x/cover-800.webp",
      "/work/x/cover-1600.avif",
      "/work/x/cover-1600.webp",
    ]);
  });

  it("rejects an extension, a relative or external path, and empty alt", () => {
    for (const src of ["/work/x/cover.png", "work/x/cover", "https://x.com/a"])
      expect(() => parseProject("x", project(thumb(src)))).toThrow(/public/);
    expect(() =>
      parseProject("x", project(thumb("/work/x/cover", " "))),
    ).toThrow();
  });
});

describe("imageSize", () => {
  it("reads WxH from the file name, or nothing", () => {
    expect(imageSize("/a/shot-1505x907.webp")).toEqual({
      width: 1505,
      height: 907,
    });
    expect(imageSize("/a/shot.webp")).toEqual({});
  });
});

describe("content folder", () => {
  it("every real content file is valid", () => {
    expect(getProfile().name).toBeTruthy();
    expect(getProjects().length).toBeGreaterThan(0);
  });
});
