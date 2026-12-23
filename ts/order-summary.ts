import type { Order, OrderItem } from "./preorder-model";
import { required } from "./dom";
import { formatCompactDate, formatPickupTime } from "./pickup-dates";
const priceNumber = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPreorderPrice(pesewas: number) {
  return `GH₵\u00a0${priceNumber.format(pesewas / 100)}`;
}

export function renderOrderTotals(summary: HTMLElement, items: OrderItem[]) {
  let quantity = 0;
  let total = 0;
  for (const item of items) {
    quantity += item.quantity;
    total += item.quantity * item.unitPrice;
  }
  required(summary, "[data-order-count]").textContent = String(quantity);
  required(summary, "[data-order-total]").textContent =
    formatPreorderPrice(total);
}

export function renderOrderItems(
  list: HTMLElement,
  items: OrderItem[],
  catalog: ReadonlyMap<string, { row: HTMLElement }>,
) {
  list.replaceChildren(
    ...items.map(({ key, bake, quantity, unitPrice }) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      const count = document.createElement("strong");
      const price = document.createElement("span");
      name.className = "order-item-name";
      name.textContent = bake;
      count.textContent = `× ${quantity}`;
      price.textContent = formatPreorderPrice(quantity * unitPrice);
      const entry = catalog.get(key);
      if (entry) {
        const image = required(entry.row, "img", HTMLImageElement).cloneNode();
        if (!(image instanceof HTMLImageElement))
          throw new Error("Missing thumbnail");
        image.sizes = "44px";
        row.append(image);
      } else {
        row.dataset.unavailable = "true";
        row.append(document.createElement("span"));
        name.textContent += " (unavailable for new orders)";
      }
      row.append(name, count, price);
      return row;
    }),
  );
}

export function renderOrderPickup(container: HTMLElement, order: Order) {
  const date = document.createElement("span");
  date.textContent = formatCompactDate(order.pickup);
  if (!order.pickupTime) {
    container.replaceChildren(date, " Select a time when editing.");
    return;
  }
  const time = document.createElement("strong");
  time.textContent = formatPickupTime(order.pickupTime);
  const zone = document.createElement("small");
  zone.textContent = "Accra time";
  container.replaceChildren(date, " ", time, " ", zone);
}
