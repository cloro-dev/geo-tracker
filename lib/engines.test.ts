import { describe, expect, it } from "vitest";

import { ENGINES, buildPayload, isEngine, toTaskType } from "./engines";

describe("toTaskType", () => {
  it("maps every engine to a cloro task type", () => {
    for (const engine of ENGINES) {
      expect(toTaskType(engine)).toMatch(/^[A-Z_]+$/);
    }
  });

  it("converts the hyphenated slug to an underscored task type", () => {
    expect(toTaskType("google-news")).toBe("GOOGLE_NEWS");
    expect(toTaskType("bing-aimode")).toBe("BING_AIMODE");
    expect(toTaskType("bing")).toBe("BING");
    expect(toTaskType("meta-ai")).toBe("META_AI");
  });
});

describe("buildPayload", () => {
  it("sends `prompt` to the AI engines", () => {
    for (const engine of [
      "chatgpt",
      "aimode",
      "bing-aimode",
      "meta-ai",
    ] as const) {
      expect(buildPayload(engine, "who sells CRMs?", "US")).toEqual({
        prompt: "who sells CRMs?",
        country: "US",
      });
    }
  });

  // The google endpoints reject a body that carries `prompt`, so this
  // mapping is the difference between a run working and every google
  // result coming back as a validation failure.
  it("sends `query` to the google engines", () => {
    expect(buildPayload("google-news", "crm tools", "GB")).toEqual({
      query: "crm tools",
      country: "GB",
    });
  });

  // Without the flag cloro returns no AI Overview, and every Google or Bing
  // result counts as an answer that names no brand.
  it("asks google and bing for the AI Overview", () => {
    for (const engine of ["google", "bing"] as const) {
      expect(buildPayload(engine, "crm tools", "GB")).toEqual({
        query: "crm tools",
        country: "GB",
        include: { aioverview: true },
      });
    }
  });

  it("never sends both fields", () => {
    for (const engine of ENGINES) {
      const payload = buildPayload(engine, "x", "US");
      expect("prompt" in payload && "query" in payload).toBe(false);
    }
  });
});

describe("isEngine", () => {
  it("accepts known slugs and rejects everything else", () => {
    expect(isEngine("gemini")).toBe(true);
    expect(isEngine("bing-aimode")).toBe(true);
    expect(isEngine("bing")).toBe(true);
    expect(isEngine("meta-ai")).toBe(true);
    expect(isEngine("bing-search")).toBe(false);
    expect(isEngine("grok")).toBe(false);
    expect(isEngine("copilot")).toBe(false);
    expect(isEngine("perplexity")).toBe(false);
    expect(isEngine("")).toBe(false);
  });
});
