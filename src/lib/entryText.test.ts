import { describe, expect, it } from "vitest";
import { mood, sleep, water } from "../test/fixtures";
import { entryText } from "./entryText";
import { hueOf } from "./hues";

describe("entryText", () => {
  it("un chiffre, avec ou sans unité", () => {
    expect(entryText(water, { value: 6 })).toEqual({ short: "6", spoken: "6 verres", hue: undefined });
    expect(entryText(water, { value: 1 }).spoken).toBe("1 verre");
    expect(entryText(water, { value: 2 }).spoken).toBe("2 verres");
    expect(entryText(sleep, { value: 7.5 })).toEqual({ short: "7,5", spoken: "7,5", hue: undefined });
  });

  it("une couleur : son nom et sa teinte", () => {
    expect(entryText(mood, { value: "bof" })).toEqual({ short: "", spoken: "Bof", hue: hueOf("orange") });
  });
});
