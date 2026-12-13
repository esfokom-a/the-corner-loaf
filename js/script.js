import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

const hours = readBakeryHours(document.querySelector(".hours-list"));
try {
  // Build the picker in catalog order before the menu groups its cards by day.
  setupPreorder(document.querySelector("#preorder-form"));
} catch (error) {
  console.error("Could not initialize the preorder form.", error);
}
setupBakeryToday(hours);

const menu = document.querySelector(".site-menu");
const openMenu = document.querySelector(".menu-toggle");
const closeMenu = menu.querySelector(".menu-close");
const mobileNav = matchMedia("(width < 59rem)");
const behindMenu = document.querySelectorAll(
  ".site-wordmark, .mobile-nav-actions, body > .skip-link, main, .site-footer",
);
openMenu.setAttribute("aria-expanded", "false");

function hideMenu(restoreFocus) {
  menu.classList.remove("is-open");
  behindMenu.forEach((element) => {
    element.inert = false;
  });
  openMenu.setAttribute("aria-expanded", "false");
  if (restoreFocus) openMenu.focus({ preventScroll: true });
}

openMenu.addEventListener("click", (event) => {
  event.preventDefault();
  menu.classList.add("is-open");
  openMenu.setAttribute("aria-expanded", "true");
  closeMenu.focus({ preventScroll: true });
  behindMenu.forEach((element) => {
    element.inert = true;
  });
});
menu.addEventListener("click", (event) => {
  if (!menu.classList.contains("is-open")) return;
  const link = event.target.closest("a");
  if (link === closeMenu) {
    event.preventDefault();
    hideMenu(true);
  } else if (link) {
    hideMenu(false);
  }
});
menu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    event.preventDefault();
    hideMenu(true);
  }
});
mobileNav.addEventListener("change", () => {
  if (!mobileNav.matches && menu.classList.contains("is-open")) hideMenu(false);
});
