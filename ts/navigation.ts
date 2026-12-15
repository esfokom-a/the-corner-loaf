import { required } from "./dom";
export function setupNavigation() {
  const menu = required(document, ".site-menu");
  const openMenu = required(document, ".menu-toggle");
  const closeMenu = required(menu, ".menu-close");
  const mobileNav = matchMedia("(width < 59rem)");
  const behindMenu = document.querySelectorAll<HTMLElement>(
    ".site-wordmark, .mobile-nav-actions, body > .skip-link, main, .site-footer",
  );
  openMenu.setAttribute("aria-expanded", "false");

  function setMenuOpen(open: boolean) {
    menu.classList.toggle("is-open", open);
    openMenu.setAttribute("aria-expanded", String(open));
    if (open) closeMenu.focus({ preventScroll: true });
    for (const element of behindMenu) element.inert = open;
  }

  function dismissMenu() {
    setMenuOpen(false);
    openMenu.focus({ preventScroll: true });
  }

  openMenu.addEventListener("click", (event) => {
    event.preventDefault();
    setMenuOpen(true);
  });
  menu.addEventListener("click", (event) => {
    const expanded = menu.classList.contains("is-open");
    if (mobileNav.matches && !expanded) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (link === closeMenu) {
      event.preventDefault();
      dismissMenu();
      return;
    }

    if (
      !link ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;

    event.preventDefault();
    if (expanded) setMenuOpen(false);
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
      dismissMenu();
    }
  });
  mobileNav.addEventListener("change", () => {
    if (!mobileNav.matches && menu.classList.contains("is-open"))
      setMenuOpen(false);
  });
}
