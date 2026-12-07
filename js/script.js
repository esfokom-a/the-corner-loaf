import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

const hours = readBakeryHours(document.querySelector(".hours-list"));
// Keep today’s hours and menu available even if preorder setup fails.
setupBakeryToday(hours);
setupPreorder(document.querySelector("#preorder-form"));
