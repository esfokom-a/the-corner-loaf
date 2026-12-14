import type { MenuItem, OpenDay } from "./menu-model.js";

const dayLabels: Record<OpenDay, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

function primaryOffer(item: MenuItem) {
  switch (item.sale.kind) {
    case "pastry":
      return item.sale.piece;
    case "snack":
      return item.sale.serving;
    case "slice":
      return item.sale.slice;
    case "loaf":
      return item.sale.loaf;
    case "slice-and-loaf":
      return item.sale.slice;
  }
}

export function renderMenu(items: MenuItem[]): void {
  const list = document.querySelector<HTMLUListElement>("#today-bakes");
  if (!list) throw new Error("Menu list #today-bakes is missing.");

  list.replaceChildren(
    ...items.map((item) => {
      const card = document.createElement("li");
      card.className = "product";
      card.id = `bake-${item.id}`;
      if (primaryOffer(item).preorder) card.dataset.preorderBake = "";
      if (item.schedule.kind === "selected-days") {
        const dayNumbers = item.schedule.days.map(
          (day) => Object.keys(dayLabels).indexOf(day) + 1,
        );
        card.dataset.bakeDays = dayNumbers.join(" ");
      } else {
        card.dataset.bakeDays = "1 2 3 4 5 6";
      }

      const image = document.createElement("img");
      image.className = "product-image";
      image.src = item.photo.src;
      image.srcset = `${item.photo.src.replace("-cutout.webp", "-cutout-small.webp")} 176w, ${item.photo.src} 640w`;
      image.sizes = "(min-width: 48rem) 160px, 96px";
      image.alt = item.photo.alt;
      image.width = 640;
      image.height = 640;
      image.decoding = "async";

      const copy = document.createElement("div");
      copy.className = "product-copy";
      const heading = document.createElement("h3");
      heading.textContent = item.name;
      const schedule = document.createElement("div");
      schedule.className = "bake-schedule";
      schedule.setAttribute("role", "group");
      const days =
        item.schedule.kind === "every-open-day"
          ? (Object.keys(dayLabels) as OpenDay[])
          : item.schedule.days;
      schedule.setAttribute(
        "aria-label",
        `Bake days: ${days.map((day) => dayLabels[day]).join(", ")}${item.morningOnly ? " mornings" : ""}`,
      );
      for (const day of days) {
        const abbreviation = document.createElement("abbr");
        abbreviation.title = dayLabels[day];
        abbreviation.setAttribute("aria-hidden", "true");
        abbreviation.textContent = day.toUpperCase();
        schedule.append(abbreviation);
      }
      copy.append(heading, schedule);
      if (item.description) {
        const description = document.createElement("p");
        description.className = "product-description";
        description.textContent = item.description;
        copy.append(description);
      }

      const offer = primaryOffer(item);
      const order = document.createElement("div");
      order.className = "product-order";
      const price = document.createElement("p");
      price.className = "product-price";
      const currency = document.createElement("span");
      currency.className = "product-currency";
      currency.textContent = "GH₵";
      const amount = document.createElement("span");
      amount.className = "product-amount";
      amount.textContent = (offer.pricePesewas / 100).toFixed(2);
      price.append(currency, amount);
      order.append(price);
      if (offer.preorder) {
        const link = document.createElement("a");
        link.className = "card-preorder pill-link";
        link.href = "#preorder";
        link.setAttribute("aria-label", `Preorder ${item.name}`);
        link.textContent = "Preorder";
        order.append(link);
      }
      card.append(image, copy, order);
      return card;
    }),
  );
}
