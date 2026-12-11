const maxQuantity = 99;

export function renderOrderItems(list, items) {
  list.replaceChildren(
    ...items.map(({ bake, quantity }) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      const count = document.createElement("strong");
      name.textContent = bake;
      count.textContent = `× ${quantity}`;
      row.append(name, count);
      return row;
    }),
  );
}

export function setupPreorderBasket(form, onChange) {
  const menu = document.querySelector("#bakes");
  const list = form.querySelector(".preorder-bakes");
  const template = form.querySelector("#bake-option-template");
  const cart = form.querySelector(".preorder-cart-items");
  const cartTemplate = form.querySelector("#cart-bake-template");
  const openCatalog = form.querySelector("[data-open-bakes]");
  const count = form.querySelector(".preorder-basket-count");
  const catalog = new Map();

  function render(bake) {
    const { name, quantity, input, row, add, increase } = bake;
    input.value = quantity;
    row.hidden = quantity === 0;
    add.setAttribute("aria-label", quantity ? `${name} added` : `Add ${name}`);
    add.setAttribute("aria-disabled", String(quantity > 0));
    increase.disabled = quantity >= maxQuantity;
  }

  function getItems() {
    return [...catalog.values()]
      .filter(({ quantity }) => quantity > 0)
      .map(({ name, quantity }) => ({ bake: name, quantity }));
  }

  function renderSummary() {
    const items = getItems();
    const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
    count.textContent = quantity
      ? `${quantity} ${quantity === 1 ? "item" : "items"} selected`
      : "No bakes selected yet.";
  }

  function setQuantity(bake, quantity) {
    const changed = bake.quantity !== quantity;
    const focus = document.activeElement;
    bake.quantity = quantity;
    render(bake);
    if (bake.row.contains(focus) && quantity === 0) openCatalog.focus();
    if (focus === bake.increase && bake.increase.disabled) bake.input.focus();
    if (changed) {
      renderSummary();
      onChange();
    }
  }

  for (const card of menu.querySelectorAll("[data-preorder-bake]")) {
    const name = card.querySelector("h3").textContent.trim();
    const option = template.content.firstElementChild.cloneNode(true);
    const row = cartTemplate.content.firstElementChild.cloneNode(true);
    const thumbnail = card.querySelector("img");
    for (const [element, sizes] of [
      [option, "(min-width: 48rem) 216px, 45vw"],
      [row, "64px"],
    ]) {
      const image = element.querySelector("img");
      image.src = thumbnail.src;
      image.srcset = thumbnail.srcset;
      image.sizes = sizes;
    }
    option.querySelector(".bake-card-name").textContent = name;
    row.querySelector(".cart-bake-name").textContent = name;
    const add = option.querySelector(".bake-card");
    const stepper = row.querySelector(".bake-quantity");
    const input = stepper.querySelector("input");
    const decrease = stepper.querySelector('[data-quantity-step="-1"]');
    const increase = stepper.querySelector('[data-quantity-step="1"]');

    stepper.setAttribute("aria-label", `Adjust ${name} quantity`);
    input.setAttribute("aria-label", `Quantity for ${name}`);
    decrease.setAttribute("aria-label", `Decrease ${name} quantity`);
    increase.setAttribute("aria-label", `Increase ${name} quantity`);

    const bake = {
      name,
      quantity: 0,
      add,
      row,
      input,
      increase,
    };
    catalog.set(name, bake);
    render(bake);
    list.append(option);
    cart.append(row);

    add.addEventListener("click", () => {
      if (!bake.quantity) setQuantity(bake, 1);
    });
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
          ? Math.min(maxQuantity, Math.max(0, Math.trunc(value)))
          : bake.quantity,
      );
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      input.blur();
      (bake.quantity ? input : openCatalog).focus();
    });
  }

  return {
    catalog,
    getItems,
    restore(items) {
      const quantities = new Map(
        items.map(({ bake, quantity }) => [bake, quantity]),
      );
      for (const bake of catalog.values()) {
        bake.quantity = quantities.get(bake.name) ?? 0;
        render(bake);
      }
      renderSummary();
    },
    add(name) {
      const bake = catalog.get(name);
      if (!bake) return;
      setQuantity(bake, Math.min(maxQuantity, bake.quantity + 1));
      bake.input.focus({ preventScroll: true });
    },
  };
}
