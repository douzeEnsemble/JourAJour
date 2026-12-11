import { describe, expect, it } from "vitest";
import { dropIndex } from "./reorder";

const centers = [10, 30, 50];

describe("dropIndex", () => {
  it("la première ligne dont le milieu est au doigt ou dessous", () => {
    expect(dropIndex(centers, 0)).toBe(0);
    expect(dropIndex(centers, 10)).toBe(0);
    expect(dropIndex(centers, 11)).toBe(1);
    expect(dropIndex(centers, 30)).toBe(1);
    expect(dropIndex(centers, 50)).toBe(2);
  });
  it("sous toutes les lignes : la dernière", () => {
    expect(dropIndex(centers, 51)).toBe(2);
    expect(dropIndex(centers, 1000)).toBe(2);
  });
});
