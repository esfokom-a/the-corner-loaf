import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

const hours = readBakeryHours(document.querySelector(".hours-list"));
setupPreorder(document.querySelector("#preorder-form"));
setupBakeryToday(hours);
