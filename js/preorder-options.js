import { getBakeDays, readBakeryHours } from "./bakery-schedule.js";
import { formatPickupDate, getPickupDates } from "./pickup-dates.js";

export function setupPreorderOptions(form) {
  const hours = readBakeryHours(document.querySelector(".hours-list"));
  const menu = document.querySelector("#bakes");
  const picker = form.querySelector(".bake-picker-grid");
  const template = form.querySelector("#bake-option-template");
  const pickup = form.elements.pickup;
  const shortcuts = form.querySelector(".pickup-shortcuts");
  const nextDate = form.querySelector("#preorder-next");
  const bakes = new Map();
  let displayedOptions;
  let refreshTimer;

  for (const card of menu.querySelectorAll("[data-preorder-bake]")) {
    const name = card.querySelector("h3").textContent.trim();
    const option = template.content.firstElementChild.cloneNode(true);
    const input = option.querySelector("input");
    const label = option.querySelector(".bake-option-caption");
    const image = card.dataset.preview;
    const id = `preorder-bake-${bakes.size + 1}`;

    input.value = name;
    input.setAttribute("aria-labelledby", id);
    label.id = id;
    label.textContent = name;
    option.querySelector("source").srcset = image.replace(
      /\.webp$/,
      "-small.webp",
    );
    option.querySelector("img").src = image;
    picker.append(option);

    bakes.set(name, {
      input,
      days: getBakeDays(card),
      sameDay: card.hasAttribute("data-same-day"),
    });
  }

  function syncShortcuts() {
    for (const button of shortcuts.querySelectorAll("button")) {
      button.setAttribute(
        "aria-pressed",
        String(button.value === pickup.value),
      );
    }
  }

  function update() {
    const bake = bakes.get(picker.querySelector("input:checked")?.value);
    const previous = pickup.value;
    const dates = bake ? getPickupDates(bake, hours) : [];
    const optionKey = JSON.stringify([Boolean(bake), dates]);
    if (optionKey === displayedOptions) return dates;
    displayedOptions = optionKey;
    const shortcutHadFocus = shortcuts.contains(document.activeElement);

    pickup.replaceChildren(
      new Option(bake ? "Choose from all dates" : "Choose a bake first", ""),
      ...dates.map((date) => new Option(formatPickupDate(date), date)),
    );
    pickup.value = dates.includes(previous) ? previous : "";
    pickup.disabled = !dates.length;
    shortcuts.hidden = !dates.length;
    shortcuts.replaceChildren(
      ...dates.slice(0, 3).map((date) => {
        const button = document.createElement("button");
        button.type = "button";
        button.value = date;
        button.textContent = formatPickupDate(date, { short: true });
        button.setAttribute(
          "aria-label",
          `${button.textContent} ${date.slice(0, 4)}`,
        );
        return button;
      }),
    );
    syncShortcuts();
    if (shortcutHadFocus) pickup.focus();
    nextDate.textContent = dates.length
      ? `Next pickup: ${formatPickupDate(dates[0])}.`
      : "Choose a bake to see its pickup dates.";
    return dates;
  }

  function refreshAtMinuteBoundary() {
    clearTimeout(refreshTimer);
    if (document.hidden) return;

    update();
    const millisecondsUntilNextMinute = 60_000 - (Date.now() % 60_000);
    refreshTimer = setTimeout(
      refreshAtMinuteBoundary,
      millisecondsUntilNextMinute,
    );
  }

  document.addEventListener("visibilitychange", refreshAtMinuteBoundary);
  refreshAtMinuteBoundary();

  picker.addEventListener("change", update);
  pickup.addEventListener("input", syncShortcuts);
  shortcuts.addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    pickup.value = button.value;
    pickup.dispatchEvent(new Event("input", { bubbles: true }));
  });

  menu.addEventListener("click", ({ target }) => {
    const link = target.closest(".card-preorder");
    if (!link) return;
    const name = link
      .closest("[data-preorder-bake]")
      .querySelector("h3")
      .textContent.trim();
    const { input } = bakes.get(name);
    if (input.matches(":disabled")) return;
    if (!input.checked) {
      input.checked = true;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    update();
  });
  return update;
}
