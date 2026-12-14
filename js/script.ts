import { menuItems } from "./menu-data.js";
import { renderMenu } from "./menu-renderer.js";
import { setupNavigation } from "./navigation.js";
import { setupScrollbar } from "./scrollbar.js";
import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

setupNavigation();
renderMenu(menuItems);
const hoursList = document.querySelector(".hours-list");
const preorderForm = document.querySelector("#preorder-form");
if (!hoursList || !preorderForm)
  throw new Error("Required page content is missing.");
const hours = readBakeryHours(hoursList);
try {
  setupPreorder(preorderForm, hours);
} catch (error) {
  console.error("Could not initialize the preorder form.", error);
}
setupBakeryToday(hours);
setupScrollbar();
