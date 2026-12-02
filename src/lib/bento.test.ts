import { describe, expect, it } from "vitest";
import { wideCards } from "./bento";

describe("wideCards", () => {
  it("aucune carte", () => {
    expect(wideCards([])).toEqual([]);
  });

  it("une légende de couleurs est toujours large", () => {
    expect(wideCards(["palette", "palette"])).toEqual([true, true]);
  });

  it("les chiffres vont par deux, le dernier d'une suite impaire s'élargit", () => {
    expect(wideCards(["number"])).toEqual([true]);
    expect(wideCards(["number", "number"])).toEqual([false, false]);
    expect(wideCards(["number", "number", "number"])).toEqual([false, false, true]);
    expect(wideCards(["number", "number", "number", "number"])).toEqual([false, false, false, false]);
  });

  it("une légende coupe la suite de chiffres", () => {
    expect(wideCards(["number", "palette", "number", "number"])).toEqual([true, true, false, false]);
    expect(wideCards(["number", "number", "number", "palette", "number"])).toEqual([false, false, true, true, true]);
    expect(wideCards(["palette", "number", "number", "number", "palette"])).toEqual([true, false, false, true, true]);
  });
});
