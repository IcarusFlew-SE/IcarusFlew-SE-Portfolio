import { describe, expect, it } from "vitest";
import { getProfile, getProjects, parseProject } from "./content";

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

describe("content folder", () => {
  it("every real content file is valid", () => {
    expect(getProfile().name).toBeTruthy();
    expect(getProjects().length).toBeGreaterThan(0);
  });
});
