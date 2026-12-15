import type { OrderItem } from "./preorder-model";
import { inSeason, preorderCatalog } from "./menu-catalog";
import { menuItems } from "./menu-data";
import { required } from "./dom";
import { getAccraClock, type Hours } from "./bakery-schedule";
import { canSharePickup } from "./preorder-compatibility";

type CatalogOffer = ReturnType<typeof preorderCatalog>[number];
type BasketEntry = CatalogOffer & {
  maxQuantity: number;
  quantity: number;
  row: HTMLElement;
  option: HTMLElement;
  decrease: HTMLButtonElement;
  increase: HTMLButtonElement;
  lineTotal: HTMLElement;
  input: HTMLInputElement;
  compatibility: HTMLElement;
};

function cloneRow(template: HTMLTemplateElement) {
  const row = template.content.firstElementChild?.cloneNode(true);
  if (!(row instanceof HTMLElement))
    throw new Error("Invalid template: " + template.id);
  return row;
}

const priceNumber = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPreorderPrice(pesewas: number) {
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
  catalog: ReadonlyMap<string, BasketEntry>,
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

export function setupPreorderBasket(
  form: HTMLFormElement,
  hours: Hours,
  onChange: () => void,
) {
  let today = getAccraClock().date.toISOString().slice(0, 10);
  const offers = preorderCatalog(menuItems);
  const list = required(form, ".preorder-bakes");
  const template = required(form, "#bake-option-template", HTMLTemplateElement);
  const cart = required(form, ".preorder-cart-items");
  const cartTemplate = required(
    form,
    "#cart-bake-template",
    HTMLTemplateElement,
  );
  const maxQuantity = Number(
    required(cartTemplate.content, "input", HTMLInputElement).max,
  );
  const openCatalog = required(form, "[data-open-bakes]", HTMLButtonElement);
  const totals = required(form, ".preorder-order-totals");
  const empty = required(form, ".preorder-cart-empty");
  const catalog = new Map<string, BasketEntry>();

  const emptyMessage = empty.textContent;
  const submit = required(form, '[type="submit"]', HTMLButtonElement);

  function render(bake: BasketEntry) {
    const {
      quantity,
      unitPrice,
      input,
      row,
      option,
      increase,
      decrease,
      lineTotal,
    } = bake;
    input.value = String(quantity);
    row.hidden = quantity === 0;
    option.hidden = quantity > 0 || !inSeason(bake.season, today);
    decrease.disabled = quantity <= 1;
    lineTotal.textContent = formatPreorderPrice(quantity * unitPrice);
    increase.disabled = quantity >= maxQuantity;
  }

  function getItems() {
    return [...catalog.values()]
      .filter(({ quantity }) => quantity > 0)
      .map(({ key, name, quantity, unitPrice }) => ({
        key,
        bake: name,
        quantity,
        unitPrice,
      }));
  }

  function renderSummary() {
    const items = getItems();
    const selected = [...catalog.values()].filter(({ quantity }) => quantity);
    const now = new Date();
    for (const bake of catalog.values()) {
      const status = bake.compatibility;
      if (bake.quantity || bake.option.hidden || !selected.length) {
        status.textContent = "";
      } else {
        status.textContent = canSharePickup([...selected, bake], hours, now)
          ? "Can share a pickup"
          : "Needs a separate pickup";
      }
      bake.option
        .querySelector(".bake-card")
        ?.setAttribute(
          "aria-describedby",
          ["price-" + bake.key, status.textContent ? status.id : ""]
            .filter(Boolean)
            .join(" "),
        );
    }
    openCatalog.disabled = ![...catalog.values()].some(
      (bake) => !bake.option.hidden,
    );
    submit.disabled = openCatalog.disabled && items.length === 0;
    empty.textContent = submit.disabled
      ? "No bakes are available for preorder."
      : emptyMessage;
    empty.hidden = items.length > 0;
    renderOrderTotals(totals, items);
  }

  function setQuantity(bake: BasketEntry, quantity: number) {
    const changed = bake.quantity !== quantity;
    const focus = document.activeElement;
    bake.quantity = quantity;
    render(bake);
    if (changed) renderSummary();
    if (bake.row.contains(focus) && quantity === 0) openCatalog.focus();
    if (focus === bake.increase && bake.increase.disabled) bake.input.focus();
    if (focus === bake.decrease && bake.decrease.disabled) bake.input.focus();
    if (changed) onChange();
  }

  for (const offer of offers) {
    const { key, name, id } = offer;
    const card = document.getElementById("bake-" + id);
    if (!card) throw new Error("Missing card: " + id);
    const option = cloneRow(template);
    const row = cloneRow(cartTemplate);
    const thumbnail = required(card, "img", HTMLImageElement);
    for (const [element, sizes] of [
      [option, "48px"],
      [row, "72px"],
    ] as const) {
      const image = required(element, "img", HTMLImageElement);
      image.src = thumbnail.src;
      image.srcset = thumbnail.srcset;
      image.sizes = sizes;
    }
    required(option, ".bake-card-name").textContent = name;
    const price = document.createElement("small");
    price.textContent = formatPreorderPrice(offer.unitPrice);
    required(option, ".bake-card-copy").append(price);
    price.id = "price-" + key;
    const compatibility = required(option, ".bake-compatibility");
    compatibility.id = "compat-" + key;
    required(row, ".cart-bake-name").textContent = name;
    const add = required(option, ".bake-card");
    add.setAttribute("aria-label", "Add " + name);
    const lineTotal = required(row, ".cart-bake-total");
    const remove = required(row, ".cart-bake-remove", HTMLButtonElement);
    const stepper = required(row, ".bake-quantity");
    const input = required(stepper, "input", HTMLInputElement);
    const decrease = required(
      stepper,
      '[data-quantity-step="-1"]',
      HTMLButtonElement,
    );
    const increase = required(
      stepper,
      '[data-quantity-step="1"]',
      HTMLButtonElement,
    );

    stepper.setAttribute("aria-label", `Adjust ${name} quantity`);
    input.setAttribute("aria-label", `Quantity for ${name}`);
    decrease.setAttribute("aria-label", `Decrease ${name} quantity`);
    increase.setAttribute("aria-label", `Increase ${name} quantity`);
    remove.setAttribute("aria-label", `Remove ${name}`);

    const bake = {
      ...offer,
      maxQuantity,
      quantity: 0,
      option,
      decrease,
      lineTotal,
      row,
      input,
      increase,
      compatibility,
    };
    catalog.set(key, bake);
    render(bake);
    list.append(option);
    cart.append(row);

    add.addEventListener("click", () => {
      list.closest("dialog")?.close();
      setQuantity(bake, 1);
      input.focus({ preventScroll: true });
    });
    remove.addEventListener("click", () => setQuantity(bake, 0));
    decrease.addEventListener("click", () =>
      setQuantity(bake, bake.quantity - 1),
    );
    increase.addEventListener("click", () =>
      setQuantity(bake, bake.quantity + 1),
    );
    input.addEventListener("input", () => {
      const value = input.valueAsNumber;
      if (Number.isInteger(value) && value > 0 && value <= maxQuantity)
        setQuantity(bake, value);
    });
    input.addEventListener("change", () => {
      const value = input.valueAsNumber;
      setQuantity(
        bake,
        Number.isFinite(value)
          ? Math.min(maxQuantity, Math.max(1, Math.trunc(value)))
          : bake.quantity,
      );
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      input.blur();
      input.focus();
    });
  }

  renderSummary();
  return {
    catalog,
    getItems,
    refreshSeason(date: string) {
      if (today === date) return;
      today = date;
      for (const bake of catalog.values()) render(bake);
      renderSummary();
    },
    refreshCompatibility() {
      renderSummary();
    },
    restore(items: OrderItem[]) {
      const quantities = new Map(
        items.map(({ key, quantity }) => [key, quantity]),
      );
      for (const bake of catalog.values()) {
        bake.quantity = quantities.get(bake.key) ?? 0;
        render(bake);
      }
      renderSummary();
    },
    add(key: string) {
      const bake = catalog.get(key);
      if (!bake || !inSeason(bake.season, today)) return;
      setQuantity(bake, Math.min(maxQuantity, bake.quantity + 1));
      bake.input.focus({ preventScroll: true });
    },
  };
}
