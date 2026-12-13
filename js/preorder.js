import { formatCompactDate, formatPickupTime } from "./pickup-dates.js";
import {
  renderOrderItems,
  renderOrderTotals,
  setupPreorderBasket,
} from "./preorder-basket.js";
import { setupPreorderOptions } from "./preorder-options.js";
import {
  readContact,
  getContactIssue,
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

export function setupPreorder(form) {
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
  const confirm = form.querySelector('[type="submit"]');
  const saveLabel = confirm.querySelector("[data-save-label]");
  const saveFeedback = form.querySelector("[data-save-feedback]");
  const fieldErrors = setupPreorderFieldErrors();
  let originalPickup;

  const basket = setupPreorderBasket(form, () => {
    fieldErrors.clear();
    updatePickup();
    saveDraft();
  });
  const updatePickup = setupPreorderOptions(form);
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

  const details = savedCard.querySelector(".saved-contact");
  const contactRow = details.querySelector(".saved-contact-row");
  const contactEdit = contactRow.querySelector("[data-edit-contact]");
  const editor = details.querySelector("form");
  const storageError = editor.querySelector('[role="alert"]');

  function renderContact() {
    contactRow.querySelector("[data-saved-customer]").textContent =
      saved.customer;
    contactRow.querySelector("[data-saved-contact]").textContent =
      saved.contact;
  }
  function closeEditor() {
    fieldErrors.clear();
    storageError.hidden = true;
    editor.hidden = true;
    contactRow.hidden = false;
    editor.reset();
    if (details.open) contactEdit.focus();
  }
  details.addEventListener("toggle", () => {
    if (!details.open && !editor.hidden) closeEditor();
  });
  contactEdit.addEventListener("click", () => {
    editor.elements.customer.value = saved.customer;
    editor.elements.contact.value = saved.contact;
    contactRow.hidden = true;
    editor.hidden = false;
    editor.elements.customer.focus();
  });
  editor
    .querySelector(".preorder-cancel-edit")
    .addEventListener("click", closeEditor);
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeEditor();
  });
  editor.addEventListener("input", ({ target }) =>
    fieldErrors.clearIfMatching(target.name),
  );
  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    storageError.hidden = true;
    const contact = readContact(editor);
    const issue = getContactIssue(editor, contact);
    if (issue) {
      fieldErrors.show(...issue);
      return;
    }
    const updated = { ...saved, ...contact };
    if (!savePreorder(updated)) {
      storageError.textContent =
        "Couldn’t save contact details. Please try again.";
      storageError.hidden = false;
      return;
    }
    saved = updated;
    renderContact();
    closeEditor();
  });

  function showSavedState() {
    form.hidden = true;
    renderOrderPickup(savedCard.querySelector("[data-saved-pickup]"), saved);
    renderOrderItems(
      savedCard.querySelector(".preorder-review-items"),
      saved.items,
      basket.catalog,
    );
    renderOrderTotals(savedCard.querySelector(".order-totals"), saved.items);
    renderContact();
    details.open = false;
    savedCard.hidden = false;
    clearPreorderDraft();
  }

  function startEditing() {
    if (!editor.hidden) closeEditor();
    restore(saved);
    fieldErrors.clear();
    savedCard.hidden = true;
    form.hidden = false;
    cancel.hidden = false;
    saveLabel.textContent = "Save changes";
    setSaveFeedback("");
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
    cancel.hidden = !saved;
    saveLabel.textContent = saved ? "Save changes" : "Save preorder";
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
    if (!editor.hidden) closeEditor();
    saved = null;
    updateNavCount(saved);
    removal.close();
    form.reset();
    basket.restore([]);
    updatePickup();
    savedCard.hidden = true;
    form.hidden = false;
    cancel.hidden = true;
    saveLabel.textContent = "Save preorder";
    setSaveFeedback("");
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
