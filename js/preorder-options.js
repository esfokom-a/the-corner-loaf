import { getBakeDays, readBakeryHours } from "./bakery-schedule.js";
import { setupPickupCalendar } from "./pickup-calendar.js";
import {
  formatPickupDate,
  formatPickupTime,
  getPickupDates,
  getPickupTimes,
} from "./pickup-dates.js";

export function setupPreorderOptions(form, onMenuSelect) {
  const hours = readBakeryHours(document.querySelector(".hours-list"));
  const menu = document.querySelector("#bakes");
  const picker = form.querySelector(".bake-picker");
  const slides = picker.querySelector(".bake-slides");
  const emptyBake = slides.querySelector(".bake-empty");
  const thumbnails = picker.querySelector(".bake-thumbnails");
  const carouselStatus = picker.querySelector(".bake-carousel-status");
  const template = form.querySelector("#bake-option-template");
  const { pickup, pickupTime } = form.elements;
  const timePicker = form.querySelector("#pickup-time");
  const timeEmpty = timePicker.querySelector(".pickup-time-empty");
  const timeSlots = timePicker.querySelector(".pickup-time-slots");
  const calendar = form.querySelector("#pickup-calendar");
  const updateCalendar = setupPickupCalendar(form);
  const nextDate = form.querySelector("#preorder-next");
  const bakes = new Map();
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

  if (bakeOrder.length) bakeOrder[0].input.checked = true;

  function showBake(bake) {
    if (bake === visibleBake) return;
    if (visibleBake) {
      visibleBake.option.hidden = true;
      visibleBake.thumbnail.setAttribute("aria-pressed", "false");
    }
    visibleBake = bake;
    emptyBake.hidden = Boolean(bake);
    if (bake) {
      bake.option.hidden = false;
      bake.thumbnail.setAttribute("aria-pressed", "true");
      const strip = thumbnails.getBoundingClientRect();
      const thumb = bake.thumbnail.getBoundingClientRect();
      if (thumb.right > strip.right - 4)
        thumbnails.scrollLeft += thumb.right - strip.right + 4;
      else if (thumb.left < strip.left + 4)
        thumbnails.scrollLeft -= strip.left + 4 - thumb.left;
    }
    const message = bake
      ? `${bake.input.value}, bake ${bake.index + 1} of ${bakeOrder.length}, selected.`
      : "";
    if (carouselStatus.textContent !== message)
      carouselStatus.textContent = message;
  }

  function update() {
    const bake =
      bakes.get(picker.querySelector("input:checked")?.value) ?? null;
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

    const times = getPickupTimes(pickup.value, hours, now);
    if (!times.includes(pickupTime.value)) pickupTime.value = "";
    const timeKey = times.join();
    if (timeKey !== displayedTimes) {
      const focused = timeSlots.contains(document.activeElement)
        ? document.activeElement.value
        : "";
      timeSlots.replaceChildren(
        ...times.map((time) => {
          const button = document.createElement("button");
          button.type = "button";
          button.value = time;
          button.textContent = formatPickupTime(time);
          button.setAttribute("aria-pressed", "false");
          return button;
        }),
      );
      if (focused) {
        const replacement = timeSlots.querySelector(
          '[value="' + focused + '"]',
        );
        (replacement ?? timeSlots.firstElementChild ?? calendar).focus();
      }
      displayedTimes = timeKey;
    }
    const pressedTime = timeSlots.querySelector('[aria-pressed="true"]');
    const selectedTime = timeSlots.querySelector(
      '[value="' + pickupTime.value + '"]',
    );
    if (pressedTime !== selectedTime) {
      pressedTime?.setAttribute("aria-pressed", "false");
      selectedTime?.setAttribute("aria-pressed", "true");
    }
    timePicker.setAttribute("aria-disabled", String(!times.length));
    timeEmpty.hidden = Boolean(times.length);
    if (!times.length) {
      const emptyMessage = pickup.value
        ? "No pickup times are available for this date."
        : "Choose a pickup date first.";
      if (timeEmpty.textContent !== emptyMessage)
        timeEmpty.textContent = emptyMessage;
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
    return true;
  }

  function moveBake(step) {
    const start = visibleBake?.index ?? (step > 0 ? -1 : 0);
    const index = (start + step + bakeOrder.length) % bakeOrder.length;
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
    arrow.disabled = !bakeOrder.length;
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
  timeSlots.addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button || button.matches(":disabled")) return;
    pickupTime.value = button.value;
    update();
    pickupTime.dispatchEvent(new Event("input", { bubbles: true }));
  });

  menu.addEventListener("click", ({ target }) => {
    const link = target.closest(".card-preorder");
    if (!link) return;
    const name = link
      .closest("[data-preorder-bake]")
      .querySelector("h3")
      .textContent.trim();
    if (selectBake(bakes.get(name))) onMenuSelect();
  });
  return update;
}
