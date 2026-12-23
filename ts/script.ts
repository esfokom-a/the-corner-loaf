import { watchMenuVersion } from "./menu-update";
import { required } from "./dom";
import { setupNavigation } from "./navigation";
import { setupScrollbar } from "./scrollbar";
import { readBakeryHours } from "./bakery-schedule";
import { setupBakeryToday } from "./bakery-today";
import { setupPreorder } from "./preorder";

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

watchMenuVersion();
