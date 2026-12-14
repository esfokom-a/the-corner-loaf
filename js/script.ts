import { required } from "./dom";
import { setupNavigation } from "./navigation.js";
import { setupScrollbar } from "./scrollbar.js";
import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

setupNavigation();
const hours = readBakeryHours(required(document, ".hours-list"));
try {
  // Build the picker in catalog order before the menu groups its cards by day.
  setupPreorder(required(document, "#preorder-form", HTMLFormElement), hours);
} catch (error) {
  console.error("Could not initialize the preorder form.", error);
}
setupBakeryToday(hours);
setupScrollbar();
