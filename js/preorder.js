import { formatCompactDate, formatPickupTime } from "./pickup-dates.js";
import {
  renderOrderItems,
  renderOrderTotals,
  setupPreorderBasket,
} from "./preorder-basket.js";
import { setupPreorderOptions } from "./preorder-options.js";
import {
  getPickupIssue,
  getValidationIssue,
  setupPreorderFieldErrors,
} from "./preorder-validation.js";
import {
  clearPreorderDraft,
  loadPreorderDraft,
  loadSavedPreorder,
  removePreorder,
  savePreorder,
  savePreorderDraft,
} from "./preorder-storage.js";

function submitDemoOrder() {
  return new Promise((resolve) => setTimeout(resolve, 350));
}

function renderOrderPickup(container, order) {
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

export function setupPreorder(form, submitOrder = submitDemoOrder) {
  const fields = form.elements;
  const catalogTrigger = form.querySelector("[data-open-bakes]");
  const catalogDialog = form.querySelector("#preorder-bake-dialog");
  const pickupTrigger = form.querySelector("[data-open-pickup]");
  const pickupDialog = form.querySelector("#preorder-pickup-dialog");
  const cancel = form.querySelector(".preorder-cancel-edit");
  const savedCard = document.querySelector(".preorder-saved");
  const savedTrigger = savedCard.querySelector(".preorder-saved-trigger");
  const dialog = document.querySelector("#preorder-review");
  const heading = dialog.querySelector("h2");
  const close = dialog.querySelector(".preorder-dialog-close");
  const edit = dialog.querySelector("[data-review-edit]");
  const remove = dialog.querySelector("[data-review-remove]");
  const confirm = dialog.querySelector("[data-review-confirm]");
  const reviewItems = dialog.querySelector(".preorder-review-items");
  const reviewFeedback = dialog.querySelector(".preorder-review-feedback");
  const fieldErrors = setupPreorderFieldErrors();
  let originalPickup;
  let pending = false;
  let view = "review";

  const basket = setupPreorderBasket(form, () => {
    fieldErrors.clear();
    updatePickup();
    saveDraft();
  });
  const updatePickup = setupPreorderOptions(form);
  let saved = loadSavedPreorder(basket.catalog);

  function readOrder() {
    return {
      items: basket.getItems(),
      pickup: fields.pickup.value,
      pickupTime: fields.pickupTime.value,
      customer: fields.customer.value,
      contact: fields.contact.value,
    };
  }

  function saveDraft() {
    const order = readOrder();
    savePreorderDraft(originalPickup ? { ...order, ...originalPickup } : order);
  }

  function restore(order) {
    basket.restore(order.items);
    for (const name of ["pickup", "customer", "contact"]) {
      fields[name].value = order[name];
    }
    updatePickup(order.pickupTime);
  }

  function checkOrder() {
    const availability = updatePickup();
    const order = readOrder();
    order.customer = order.customer.trim();
    order.contact = order.contact
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1");
    const issue = getValidationIssue(form, order, availability);
    return { order, issue };
  }

  function openPickup() {
    originalPickup = {
      pickup: fields.pickup.value,
      pickupTime: fields.pickupTime.value,
    };
    pickupDialog.showModal();
  }

  function closePickup(useSelection) {
    let preferredTime;
    if (!useSelection) {
      fields.pickup.value = originalPickup.pickup;
      preferredTime = originalPickup.pickupTime;
    }
    originalPickup = null;
    fieldErrors.clear();
    updatePickup(preferredTime);
    saveDraft();
    pickupDialog.close();
    pickupTrigger.focus();
  }

  function showIssue(issue) {
    if (pickupDialog.contains(issue[0]) && !pickupDialog.open) openPickup();
    fieldErrors.show(...issue);
    saveDraft();
  }

  function showSavedState() {
    form.hidden = true;
    renderOrderPickup(savedCard.querySelector("[data-saved-pickup]"), saved);
    renderOrderItems(
      savedCard.querySelector(".preorder-review-items"),
      saved.items,
      basket.catalog,
    );
    renderOrderTotals(savedCard.querySelector(".order-totals"), saved.items);
    savedCard.hidden = false;
    clearPreorderDraft();
  }

  function startEditing() {
    restore(saved);
    fieldErrors.clear();
    savedCard.hidden = true;
    form.hidden = false;
    cancel.hidden = false;
    catalogTrigger.focus();
    saveDraft();
  }

  function setReviewFeedback(message, kind = "") {
    reviewFeedback.dataset.kind = kind;
    reviewFeedback.textContent = message;
  }

  function showSummary(order, mode) {
    view = mode;
    const isSaved = mode === "saved";
    heading.textContent = isSaved ? "Preorder saved" : "Review your preorder";
    renderOrderItems(reviewItems, order.items, basket.catalog);
    renderOrderTotals(
      dialog.querySelector(".preorder-review-totals"),
      order.items,
    );
    renderOrderPickup(dialog.querySelector("[data-review-pickup]"), order);
    dialog.querySelector("[data-review-customer]").textContent = order.customer;
    dialog.querySelector("[data-review-contact]").textContent = order.contact;
    edit.hidden = !isSaved;
    edit.textContent = "Edit preorder";
    confirm.querySelector("span").textContent = isSaved
      ? "Done"
      : "Save preorder";
    remove.hidden = !isSaved;
    setReviewFeedback("");
    if (!dialog.open) dialog.showModal();
    heading.focus();
  }

  function setPending(value) {
    pending = value;
    close.disabled = value;
    edit.disabled = value;
    confirm.disabled = value;
  }

  const draft = loadPreorderDraft(basket.catalog);
  if (saved && !draft) {
    showSavedState();
  } else {
    if (draft) restore(draft);
    cancel.hidden = !saved;
    form.hidden = false;
  }
  form.noValidate = true;

  catalogTrigger.addEventListener("click", () => catalogDialog.showModal());
  catalogDialog
    .querySelector("[data-close-bakes]")
    .addEventListener("click", () => catalogDialog.close());

  pickupTrigger.addEventListener("click", () => {
    updatePickup();
    openPickup();
  });
  pickupDialog
    .querySelector("[data-close-pickup]")
    .addEventListener("click", () => closePickup(false));
  pickupDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closePickup(false);
  });
  pickupDialog
    .querySelector("[data-apply-pickup]")
    .addEventListener("click", () => {
      const availability = updatePickup();
      const issue = getPickupIssue(form, readOrder(), availability);
      if (issue) showIssue(issue);
      else closePickup(true);
    });
  cancel.addEventListener("click", () => {
    showSavedState();
    savedTrigger.focus();
  });
  savedTrigger.addEventListener("click", () => showSummary(saved, "saved"));
  savedCard
    .querySelector("[data-saved-edit]")
    .addEventListener("click", startEditing);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", (event) => {
    if (pending) event.preventDefault();
  });
  dialog.addEventListener("close", () => {
    if (form.hidden) savedTrigger.focus();
  });
  edit.addEventListener("click", () => {
    if (view === "remove") {
      showSummary(saved, "saved");
      return;
    }
    dialog.close();
    if (view === "saved") startEditing();
  });
  remove.addEventListener("click", () => {
    view = "remove";
    heading.textContent = "Remove saved preorder?";
    edit.textContent = "Keep preorder";
    confirm.querySelector("span").textContent = "Remove preorder";
    remove.hidden = true;
    setReviewFeedback("");
    heading.focus();
  });

  document.querySelector("#bakes").addEventListener("click", (event) => {
    const link = event.target.closest(".card-preorder");
    if (
      !link ||
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (form.hidden && saved) startEditing();
    const name = link
      .closest("[data-preorder-bake]")
      .querySelector("h3")
      .textContent.trim();
    basket.add(name);
  });

  form.addEventListener("input", ({ target }) => {
    if (!target.name) return;
    fieldErrors.clearIfMatching(target.name);
    saveDraft();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (pending || catalogDialog.open || pickupDialog.open) return;
    const { order, issue } = checkOrder();
    fieldErrors.clear();
    if (issue) showIssue(issue);
    else showSummary(order, "review");
  });

  confirm.addEventListener("click", async () => {
    if (pending) return;
    if (view === "saved") {
      dialog.close();
      return;
    }
    if (view === "remove") {
      if (!removePreorder()) {
        setReviewFeedback(
          "We couldn’t remove the saved preorder. Try again.",
          "error",
        );
        return;
      }
      saved = null;
      dialog.close();
      form.reset();
      basket.restore([]);
      updatePickup();
      savedCard.hidden = true;
      form.hidden = false;
      cancel.hidden = true;
      catalogTrigger.focus();
      return;
    }
    const { order, issue } = checkOrder();
    if (issue) {
      dialog.close();
      showIssue(issue);
      return;
    }

    setPending(true);
    setReviewFeedback("Saving your preorder…", "pending");
    try {
      await submitOrder(order);
      const latest = checkOrder();
      if (latest.issue) {
        dialog.close();
        showIssue(latest.issue);
        return;
      }
      if (!savePreorder(order)) {
        setReviewFeedback(
          "We couldn’t save your preorder on this device. Your details are still here. Try again.",
          "error",
        );
        return;
      }
      saved = order;
      showSavedState();
      showSummary(saved, "saved");
    } catch {
      setReviewFeedback(
        "We couldn’t prepare your preorder. Your details are still here. Try again.",
        "error",
      );
    } finally {
      setPending(false);
      if (dialog.open && view === "review") confirm.focus();
    }
  });
}
