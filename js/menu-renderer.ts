import type { MenuItem, Offer, OpenDay, Sale } from "./menu-model";

const weekdays: Record<OpenDay, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function portions(sale: Sale): [string, Offer][] {
  switch (sale.kind) {
    case "pastry":
      return [["piece", sale.piece]];
    case "snack":
      return [["serving", sale.serving]];
    case "loaf":
      return [["loaf", sale.loaf]];
    case "slice":
      return [["slice", sale.slice]];
    case "slice-and-loaf":
      return [
        ["slice", sale.slice],
        ["loaf", sale.loaf],
      ];
  }
}

function bakeDays(schedule: MenuItem["schedule"]) {
  return Object.entries(weekdays)
    .map(([key, name], index) => ({ key, name, number: index + 1 }))
    .filter(
      ({ key }) =>
        schedule.kind === "every-open-day" ||
        schedule.days.some((day) => day === key),
    );
}

export function preorderCatalog(items: MenuItem[]) {
  return items.flatMap((item) => {
    const offers = portions(item.sale);
    return offers
      .filter(([, offer]) => offer.preorder)
      .map(([unit, offer]) => ({
        key: item.id + ":" + unit,
        id: item.id,
        name: offers.length > 1 ? item.name + " (" + unit + ")" : item.name,
        unitPrice: offer.pricePesewas,
        days: bakeDays(item.schedule).map((day) => day.number),
        season: item.season,
      }));
  });
}

function renderCard(item: MenuItem) {
  const { photo, schedule, season, morningOnly } = item;
  const days = bakeDays(schedule);
  const dayNumbers = days.map((day) => day.number);
  const names = days.map((day) => day.name);
  const label =
    new Intl.ListFormat("en").format(names) + (morningOnly ? " mornings" : "");
  const badges = days
    .map(
      ({ key, name }) =>
        `<abbr title="${name}" aria-hidden="true">${key.toUpperCase()}</abbr>`,
    )
    .join(" ");
  const offers = portions(item.sale);
  const name = escapeHtml(item.name);
  const prices = offers
    .map(([unit, offer]) => {
      const amount = (offer.pricePesewas / 100).toFixed(2);
      const suffix = offers.length > 1 ? " " + unit : "";
      const link = offer.preorder
        ? `<a class="card-preorder pill-link" href="#preorder" data-offer="${escapeHtml(item.id)}:${unit}" aria-label="Preorder ${name}${suffix}">
        Preorder${suffix}
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="12" />
          <path d="m8 16 8-8m-6 0h6v6" />
        </svg>
      </a>`
        : "";
      return `<p class="product-price" data-portion="${unit}">
      <span class="product-currency">GH&#8373;</span>
      <span class="product-amount">${amount}</span>
      ${unit === "loaf" || unit === "slice" ? `<span class="product-currency">per ${unit}</span>` : ""}
    </p>${link}`;
    })
    .join("");
  const canOrder = offers.some(([, offer]) => offer.preorder);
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
  return `<li class="product" id="bake-${escapeHtml(item.id)}"
    ${canOrder ? "data-preorder-bake" : ""} data-bake-days="${dayNumbers.join(" ")}"
    ${season.kind === "seasonal" ? `data-start="${escapeHtml(season.start)}" data-end="${escapeHtml(season.end)}"` : ""}>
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
  const slot = /<!-- menu:start -->[\s\S]*?<!-- menu:end -->/;
  if (!slot.test(html)) throw new Error("Missing menu markers in index.html");
  // Static Pages and Vite both receive the same typed offers without a second request.
  const json = JSON.stringify(preorderCatalog(items)).replaceAll(
    "<",
    "\\u003c",
  );
  return html
    .replace(
      /<script id="preorder-catalog" type="application\/json">[\s\S]*?<\/script>/,
      () =>
        `<script id="preorder-catalog" type="application/json">${json}</script>`,
    )
    .replace(
      slot,
      () =>
        `<!-- menu:start -->\n${items.map(renderCard).join("\n")}\n<!-- menu:end -->`,
    );
}
