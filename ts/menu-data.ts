import type { MenuItem } from "./menu-model";

export const menuItems: MenuItem[] = [
  {
    id: "sourdough",
    name: "Sourdough Loaf",
    photo: {
      src: "assets/sourdough-loaf-cutout.webp",
      smallSrc: "assets/sourdough-loaf-cutout-small.webp",
      alt: "Round sourdough loaf with a golden, scored crust",
    },
    description: "Crusty, soft and chewy.",
    sale: { kind: "loaf", loaf: { pricePesewas: 3500, preorder: true } },
    schedule: { kind: "selected-days", days: ["Tue", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "whole-wheat",
    name: "Whole Wheat Loaf",
    photo: {
      src: "assets/whole-wheat-loaf-cutout.webp",
      smallSrc: "assets/whole-wheat-loaf-cutout-small.webp",
      alt: "Rustic whole wheat loaf with a flour-dusted crust",
    },
    description: "Hearty with a nutty flavour.",
    sale: { kind: "loaf", loaf: { pricePesewas: 2800, preorder: true } },
    schedule: { kind: "selected-days", days: ["Mon", "Wed", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "chin-chin",
    name: "Chin Chin",
    photo: {
      src: "assets/chin-chin-cutout.webp",
      smallSrc: "assets/chin-chin-cutout-small.webp",
      alt: "Pile of golden chin chin pieces",
    },
    description: "Crunchy, lightly sweet bites.",
    sale: { kind: "snack", serving: { pricePesewas: 2000, preorder: true } },
    schedule: { kind: "every-open-day" },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "butter-croissants",
    name: "Butter Croissants",
    photo: {
      src: "assets/butter-croissants-cutout.webp",
      smallSrc: "assets/butter-croissants-cutout-small.webp",
      alt: "Golden butter croissant",
    },
    description: "Buttery, flaky croissants.",
    sale: { kind: "pastry", piece: { pricePesewas: 1800, preorder: true } },
    schedule: { kind: "selected-days", days: ["Sat"] },
    morningOnly: true,
    season: { kind: "year-round" },
  },
  {
    id: "banana-bread",
    name: "Banana Bread",
    photo: {
      src: "assets/banana-bread-cutout.webp",
      smallSrc: "assets/banana-bread-cutout-small.webp",
      alt: "Two slices of banana bread",
    },
    description: "Moist banana bread with a light sweetness.",
    sale: { kind: "slice", slice: { pricePesewas: 1500, preorder: true } },
    schedule: { kind: "selected-days", days: ["Thu", "Sat"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
  {
    id: "meat-pies",
    name: "Meat Pies",
    photo: {
      src: "assets/meat-pies-cutout.webp",
      smallSrc: "assets/meat-pies-cutout-small.webp",
      alt: "Golden meat pie with a crimped edge",
    },
    description:
      "Short-crust pastry filled with spiced minced meat and vegetables.",
    sale: { kind: "pastry", piece: { pricePesewas: 1200, preorder: true } },
    schedule: { kind: "selected-days", days: ["Wed", "Fri"] },
    morningOnly: false,
    season: { kind: "year-round" },
  },
];
