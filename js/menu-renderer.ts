import type { MenuItem } from "./menu-model";
import { bakeDays, offersFor } from "./menu-catalog.ts";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isDate(value: string) {
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function renderCard(item: MenuItem) {
  const { photo, season, morningOnly } = item;
  const days = bakeDays(item.schedule);
  const offers = offersFor(item);
  if (
    ![item.id, item.name, photo.src, photo.alt].every((value) =>
      value.trim(),
    ) ||
    !days.length
  )
    throw new Error("Incomplete menu item: " + item.id);
  if (
    offers.some(
      ({ unitPrice }) => !Number.isSafeInteger(unitPrice) || unitPrice <= 0,
    )
  )
    throw new Error("Invalid price for " + item.id);
  if (
    season.kind === "seasonal" &&
    (!isDate(season.start) || !isDate(season.end) || season.end < season.start)
  )
    throw new Error("Invalid season for " + item.id);
  const names = days.map((day) => day.name);
  const label =
    new Intl.ListFormat("en").format(names) + (morningOnly ? " mornings" : "");
  const badges = days
    .map(
      ({ key, name }) =>
        `<abbr title="${name}" aria-hidden="true">${key.toUpperCase()}</abbr>`,
    )
    .join(" ");
  const name = escapeHtml(item.name);
  const prices = offers
    .map(({ unit, key, unitPrice, preorder }) => {
      const amount = (unitPrice / 100).toFixed(2);
      const suffix = offers.length > 1 ? " " + unit : "";
      const link = preorder
        ? `<a class="card-preorder pill-link" href="#preorder" data-offer="${escapeHtml(key)}" aria-label="Preorder ${name}${suffix}">
        Preorder${suffix}
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="12" />
          <path d="m8 16 8-8m-6 0h6v6" />
        </svg>
      </a>`
        : "";
      return `<p class="product-price">
      <span class="product-currency">GH&#8373;</span>
      <span class="product-amount">${amount}</span>
      ${unit === "loaf" || unit === "slice" ? `<span class="product-currency">per ${unit}</span>` : ""}
    </p>${link}`;
    })
    .join("");
  const src = escapeHtml(photo.src);
  const small = src.replace(/-cutout\.webp$/, "-cutout-small.webp");
  const description = [
    item.description,
    morningOnly ? "Baked in the morning only." : "",
    season.kind === "seasonal"
      ? `Available ${season.start} to ${season.end}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<li class="product" id="bake-${escapeHtml(item.id)}">
    <img class="product-image" src="${src}"
      ${small !== src ? `srcset="${small} 176w, ${src} 640w"` : ""}
      sizes="(min-width: 48rem) 160px, 96px" alt="${escapeHtml(photo.alt)}"
      width="640" height="640" decoding="async" />
    <div class="product-copy">
      <h3>${name}</h3>
      <div class="bake-schedule" role="group" aria-label="Bake days: ${label}">${badges}</div>
      ${description ? `<p class="product-description">${escapeHtml(description)}</p>` : ""}
    </div>
    <div class="product-order">
      ${prices}
    </div>
  </li>`;
}

export function renderMenu(html: string, items: MenuItem[]) {
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error("Duplicate menu item ID");
  const slot = /<!-- menu:start -->[\s\S]*?<!-- menu:end -->/;
  if (!slot.test(html)) throw new Error("Missing menu markers in index.html");
  return html.replace(
    slot,
    () =>
      `<!-- menu:start -->\n${items.map(renderCard).join("\n")}\n<!-- menu:end -->`,
  );
}
