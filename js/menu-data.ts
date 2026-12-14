import type { MenuItem } from "./menu-model";

export const menuItems: MenuItem[] = [
  {
    id: "sourdough",
    name: "Sourdough Loaf",
    photo: {
      src: new URL("../assets/sourdough-loaf-cutout.webp", import.meta.url)
        .href,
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
      src: new URL("../assets/whole-wheat-loaf-cutout.webp", import.meta.url)
        .href,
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
      src: new URL("../assets/chin-chin-cutout.webp", import.meta.url).href,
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
      src: new URL("../assets/butter-croissants-cutout.webp", import.meta.url)
        .href,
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
      src: new URL("../assets/banana-bread-cutout.webp", import.meta.url).href,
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
      src: new URL("../assets/meat-pies-cutout.webp", import.meta.url).href,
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
