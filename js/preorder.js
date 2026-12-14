import { setupContactEditor } from "./preorder-contact.js";
import { formatCompactDate, formatPickupTime } from "./pickup-dates.js";
import {
  renderOrderItems,
  renderOrderTotals,
  setupPreorderBasket,
} from "./preorder-basket.js";
import { setupPreorderOptions } from "./preorder-options.js";
import {
  readContact,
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

export function setupPreorder(form, hours) {
  const fields = form.elements;
  const catalogTrigger = form.querySelector("[data-open-bakes]");
  const catalogDialog = form.querySelector("#preorder-bake-dialog");
  const pickupTrigger = form.querySelector("[data-open-pickup]");
  const pickupDialog = form.querySelector("#preorder-pickup-dialog");
  const cancel = form.querySelector(".preorder-cancel-edit");
  const savedCard = document.querySelector(".preorder-saved");
  const edit = savedCard.querySelector("[data-saved-edit]");
  const remove = savedCard.querySelector("[data-saved-remove]");
  const removal = document.querySelector("#preorder-remove");
  const saveLabel = form.querySelector("[data-save-label]");
  const saveFeedback = form.querySelector("[data-save-feedback]");
  const fieldErrors = setupPreorderFieldErrors();
  let originalPickup;

  const basket = setupPreorderBasket(form, () => {
    fieldErrors.clear();
    updatePickup();
    saveDraft();
  });
  const updatePickup = setupPreorderOptions(form, hours, basket);
  let saved = loadSavedPreorder(basket.catalog);

  const badges = document.querySelectorAll(".nav-order-count");
  function updateNavCount(order) {
    const count =
      order?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
    for (const badge of badges) {
      badge.hidden = !count;
      badge.textContent = count;
      badge.parentElement.setAttribute(
        "aria-label",
        count
          ? `Preorder, ${count} saved ${count === 1 ? "item" : "items"}`
          : "Preorder",
      );
    }
  }
  updateNavCount(saved);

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
    const order = { ...readOrder(), ...readContact(form) };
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

  const contactEditor = setupContactEditor(
    savedCard.querySelector(".saved-contact"),
    fieldErrors,
    (contact) => {
      const updated = { ...saved, ...contact };
      if (!savePreorder(updated)) return false;
      saved = updated;
      return true;
    },
  );

  const unavailableNotice =
    "Some portions are no longer available. Review the remaining items and pickup date.";

  function showSavedState() {
    form.hidden = true;
    const notice = savedCard.querySelector("[data-saved-notice]");
    notice.hidden = !saved.missingItems;
    notice.textContent = saved.missingItems ? unavailableNotice : "";
    renderOrderPickup(savedCard.querySelector("[data-saved-pickup]"), saved);
    renderOrderItems(
      savedCard.querySelector(".preorder-review-items"),
      saved.items,
      basket.catalog,
    );
    renderOrderTotals(savedCard.querySelector(".order-totals"), saved.items);
    contactEditor.render(saved);
    savedCard.hidden = false;
    clearPreorderDraft();
  }

  function showForm() {
    savedCard.hidden = true;
    form.hidden = false;
    cancel.hidden = !saved;
    saveLabel.textContent = saved ? "Save changes" : "Save preorder";
    setSaveFeedback("");
    fieldErrors.clear();
  }

  function startEditing() {
    contactEditor.close();
    restore(saved);
    showForm();
    catalogTrigger.focus();
    saveDraft();
  }

  function setSaveFeedback(message, kind = "") {
    saveFeedback.dataset.kind = kind;
    saveFeedback.textContent = message;
  }

  const draft = loadPreorderDraft(basket.catalog);
  if (saved && !draft) {
    showSavedState();
  } else {
    if (draft) restore(draft);
    showForm();
    if (draft?.missingItems) setSaveFeedback(unavailableNotice);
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
    edit.focus();
  });
  edit.addEventListener("click", startEditing);
  const removalError = removal.querySelector('[role="alert"]');
  remove.addEventListener("click", () => {
    removalError.textContent = "";
    removal.showModal();
  });
  removal
    .querySelector("[data-keep]")
    .addEventListener("click", () => removal.close());
  removal.querySelector("[data-remove]").addEventListener("click", () => {
    if (!removePreorder()) {
      removalError.textContent =
        "We couldn’t remove the saved preorder. Try again.";
      return;
    }
    contactEditor.close();
    saved = null;
    updateNavCount(saved);
    removal.close();
    form.reset();
    basket.restore([]);
    updatePickup();
    showForm();
    catalogTrigger.focus();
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
    basket.add(link.dataset.offer);
  });

  form.addEventListener("input", ({ target }) => {
    if (!target.name) return;
    fieldErrors.clearIfMatching(target.name);
    saveDraft();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (catalogDialog.open || pickupDialog.open) return;
    fieldErrors.clear();
    setSaveFeedback("");
    const { order, issue } = checkOrder();
    if (issue) {
      showIssue(issue);
      return;
    }

    if (!savePreorder(order)) {
      setSaveFeedback(
        "We couldn’t save your preorder on this device. Your details are still here. Try again.",
        "error",
      );
      return;
    }
    saved = order;
    updateNavCount(saved);
    showSavedState();
    edit.focus();
  });
}
