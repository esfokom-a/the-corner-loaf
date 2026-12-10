import { getBakeDays, readBakeryHours } from "./bakery-schedule.js";
import { setupPickupCalendar } from "./pickup-calendar.js";
import {
  formatPickupDate,
  formatPickupTime,
  getPickupDates,
  getPickupTimes,
} from "./pickup-dates.js";

export function setupPreorderOptions(form) {
  const hours = readBakeryHours(document.querySelector(".hours-list"));
  const menu = document.querySelector("#bakes");
  const picker = form.querySelector(".bake-picker");
  const slides = picker.querySelector(".bake-slides");
  const thumbnails = picker.querySelector(".bake-thumbnails");
  const carouselStatus = picker.querySelector(".bake-carousel-status");
  const template = form.querySelector("#bake-option-template");
  const { pickup, pickupTime } = form.elements;
  const updateCalendar = setupPickupCalendar(form);
  const nextDate = form.querySelector("#preorder-next");
  const bakes = new Map();
  let displayedDate = "";
  let displayedTimes = "";
  let refreshTimer;
  let visibleBake;

  for (const card of menu.querySelectorAll("[data-preorder-bake]")) {
    const name = card.querySelector("h3").textContent.trim();
    const option = template.content.firstElementChild.cloneNode(true);
    const input = option.querySelector("input");
    const label = option.querySelector(".bake-option-caption");
    const id = `preorder-bake-${bakes.size + 1}`;

    input.value = name;
    input.setAttribute("aria-labelledby", id);
    label.id = id;
    label.textContent = name;
    option.querySelector("img").src = card.dataset.preview;
    slides.append(option);

    const thumbnail = document.createElement("button");
    thumbnail.type = "button";
    thumbnail.className = "bake-thumbnail";
    thumbnail.value = name;
    thumbnail.setAttribute("aria-label", `Select ${name}`);
    thumbnail.setAttribute("aria-pressed", "false");
    const preview = document.createElement("img");
    preview.src = card.dataset.preview.replace(/\.webp$/, "-small.webp");
    preview.alt = "";
    thumbnail.append(preview);
    thumbnails.append(thumbnail);

    bakes.set(name, {
      input,
      option,
      thumbnail,
      index: bakes.size,
      days: getBakeDays(card),
      sameDay: card.hasAttribute("data-same-day"),
    });
  }

  const bakeOrder = [...bakes.values()];

  function showBake(bake) {
    const visible = bake ?? bakeOrder[0];
    if (visible !== visibleBake) {
      if (visibleBake) visibleBake.option.hidden = true;
      visibleBake = visible;
      visibleBake.option.hidden = false;
      const strip = thumbnails.getBoundingClientRect();
      const thumb = visibleBake.thumbnail.getBoundingClientRect();
      if (thumb.right > strip.right - 4)
        thumbnails.scrollLeft += thumb.right - strip.right + 4;
      else if (thumb.left < strip.left + 4)
        thumbnails.scrollLeft -= strip.left + 4 - thumb.left;
    }
    const pressed = thumbnails.querySelector('[aria-pressed="true"]');
    if (pressed !== bake?.thumbnail) {
      pressed?.setAttribute("aria-pressed", "false");
      bake?.thumbnail.setAttribute("aria-pressed", "true");
    }
    const message = bake
      ? `${bake.input.value}, bake ${bake.index + 1} of ${bakeOrder.length}, selected.`
      : "";
    if (carouselStatus.textContent !== message)
      carouselStatus.textContent = message;
  }

  function update() {
    const bake = bakes.get(picker.querySelector("input:checked")?.value);
    showBake(bake);
    const now = new Date();
    const dates = bake ? getPickupDates(bake, hours, now) : [];
    if (!dates.includes(pickup.value)) pickup.value = "";
    updateCalendar(dates, now);

    const message = dates.length
      ? `Next pickup: ${formatPickupDate(dates[0])}.`
      : bake
        ? "No pickup dates are available for this bake."
        : "Choose a bake to see its pickup dates.";
    if (nextDate.textContent.trim() !== message) nextDate.textContent = message;

    const date = pickup.value;
    const times = getPickupTimes(date, hours, now);
    const timeKey = times.join();
    if (date !== displayedDate || timeKey !== displayedTimes) {
      const previousTime = date === displayedDate ? pickupTime.value : "";
      pickupTime.replaceChildren(
        new Option(date ? "Select a time" : "Choose a date first", ""),
        ...times.map((time) => new Option(formatPickupTime(time), time)),
      );
      pickupTime.value = times.includes(previousTime) ? previousTime : "";
      const timeHadFocus = document.activeElement === pickupTime;
      pickupTime.disabled = !times.length;
      if (timeHadFocus && pickupTime.disabled) {
        form.querySelector("#pickup-calendar").focus();
      }
      displayedDate = date;
      displayedTimes = timeKey;
    }
    return { dates, times };
  }

  function selectBake(bake) {
    const { input } = bake;
    if (input.matches(":disabled")) return;
    const changed = !input.checked;
    input.checked = true;
    update();
    if (changed) input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function moveBake(step) {
    const index =
      (visibleBake.index + step + bakeOrder.length) % bakeOrder.length;
    selectBake(bakeOrder[index]);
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

  update();
  document.addEventListener("visibilitychange", refreshAtMinuteBoundary);
  refreshAtMinuteBoundary();

  picker.addEventListener("change", update);
  thumbnails.addEventListener("click", ({ target }) => {
    const button = target.closest(".bake-thumbnail");
    if (button) selectBake(bakes.get(button.value));
  });
  for (const arrow of picker.querySelectorAll("[data-bake-step]")) {
    arrow.disabled = bakeOrder.length < 2;
    arrow.addEventListener("click", () =>
      moveBake(Number(arrow.dataset.bakeStep)),
    );
  }
  slides.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveBake(event.key === "ArrowLeft" ? -1 : 1);
    visibleBake.input.focus();
  });
  pickup.addEventListener("input", update);

  menu.addEventListener("click", ({ target }) => {
    const link = target.closest(".card-preorder");
    if (!link) return;
    const name = link
      .closest("[data-preorder-bake]")
      .querySelector("h3")
      .textContent.trim();
    selectBake(bakes.get(name));
  });
  return update;
}
