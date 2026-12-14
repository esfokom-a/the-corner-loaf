import type { MenuItem } from "./menu-model.js";

const preorderable = { preorder: true } as const;

export const menuItems: MenuItem[] = [
  {
    id: "sourdough-loaf",
    name: "Sourdough Loaf",
    photo: {
      src: "assets/sourdough-loaf-cutout.webp",
      alt: "Round sourdough loaf with a golden, scored crust",
    },
    description: "Crusty, soft and chewy.",
    sale: { kind: "loaf", loaf: { ...preorderable, pricePesewas: 3500 } },
    schedule: { kind: "selected-days", days: ["Tue", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "whole-wheat-loaf",
    name: "Whole Wheat Loaf",
    photo: {
      src: "assets/whole-wheat-loaf-cutout.webp",
      alt: "Rustic whole wheat loaf with a flour-dusted crust",
    },
    description: "Hearty with a nutty flavour.",
    sale: { kind: "loaf", loaf: { ...preorderable, pricePesewas: 2800 } },
    schedule: { kind: "selected-days", days: ["Mon", "Wed", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "chin-chin",
    name: "Chin Chin",
    photo: {
      src: "assets/chin-chin-cutout.webp",
      alt: "Pile of golden chin chin pieces",
    },
    sale: { kind: "snack", serving: { ...preorderable, pricePesewas: 2000 } },
    schedule: { kind: "every-open-day" },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "butter-croissants",
    name: "Butter Croissants",
    photo: {
      src: "assets/butter-croissants-cutout.webp",
      alt: "Golden butter croissants",
    },
    description: "Buttery, flaky croissants, baked in the morning only.",
    sale: { kind: "pastry", piece: { ...preorderable, pricePesewas: 1800 } },
    schedule: { kind: "selected-days", days: ["Sat"] },
    morningOnly: true,
    season: { kind: "year-round" },
  },
  {
    id: "banana-bread",
    name: "Banana Bread",
    photo: {
      src: "assets/banana-bread-cutout.webp",
      alt: "Two slices of banana bread",
    },
    description: "Moist banana bread with a light sweetness.",
    sale: { kind: "slice", slice: { ...preorderable, pricePesewas: 1500 } },
    schedule: { kind: "selected-days", days: ["Thu", "Sat"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "meat-pies",
    name: "Meat Pies",
    photo: {
      src: "assets/meat-pies-cutout.webp",
      alt: "Golden meat pie with a crimped edge",
    },
    description:
      "Short-crust pastry filled with spiced minced meat and vegetables.",
    sale: { kind: "pastry", piece: { ...preorderable, pricePesewas: 1200 } },
    schedule: { kind: "selected-days", days: ["Wed", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
];
