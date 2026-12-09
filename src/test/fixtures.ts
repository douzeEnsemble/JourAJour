import type { NumberCalendar, PaletteCalendar } from "../lib/calendars";

export const water: NumberCalendar = {
  id: "eau",
  name: "Eau",
  hue: "bleu",
  createdAt: "2026-11-01",
  kind: "number",
  unit: "verres",
  decimals: 0,
  goal: 8,
  atMost: false,
  scale: null,
};

export const sleep: NumberCalendar = {
  id: "sommeil",
  name: "Sommeil",
  hue: "violet",
  createdAt: "2026-11-01",
  kind: "number",
  unit: "",
  decimals: 1,
  goal: null,
  atMost: false,
  scale: null,
};

export const mood: PaletteCalendar = {
  id: "humeur",
  name: "Humeur",
  hue: "jaune",
  createdAt: "2026-11-01",
  kind: "palette",
  options: [
    { id: "bien", label: "Bien", hue: "vert" },
    { id: "bof", label: "Bof", hue: "orange" },
  ],
};
