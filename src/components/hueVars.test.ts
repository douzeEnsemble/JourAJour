import { describe, expect, it } from "vitest";
import { hueOf } from "../lib/hues";
import { hueVars } from "./hueVars";

describe("hueVars", () => {
  it("donne la couleur et l'encre de la teinte", () => {
    expect(hueVars("jaune")).toEqual({ "--hue": hueOf("jaune").color, "--hue-ink": hueOf("jaune").ink });
    expect(hueVars("bleu")).toEqual({ "--hue": "#1e63c6", "--hue-ink": "#ffffff" });
  });
});
