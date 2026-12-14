import { readBakeryHours } from "./bakery-schedule.js";
import { setupBakeryToday } from "./bakery-today.js";
import { setupPreorder } from "./preorder.js";

const hours = readBakeryHours(document.querySelector(".hours-list"));
try {
  // Build the picker in catalog order before the menu groups its cards by day.
  setupPreorder(document.querySelector("#preorder-form"), hours);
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
  const expanded = menu.classList.contains("is-open");
  if (mobileNav.matches && !expanded) return;
  const link = event.target.closest("a");
  if (link === closeMenu) {
    event.preventDefault();
    hideMenu(true);
    return;
  }

  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    return;
  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  event.preventDefault();
  if (expanded) hideMenu(false);
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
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
