import { formatPickupDate } from "./pickup-dates.js";
import { setupPreorderOptions } from "./preorder-options.js";
import {
  clearPreorderDraft,
  loadSessionPreorders,
  removeSessionPreorder,
  restorePreorderDraft,
  savePreorderDraft,
  saveSessionPreorder,
  updateSessionPreorder,
} from "./preorder-storage.js";

function getValidationIssue(form, order, dates) {
  const fields = form.elements;
  if (!order.bake) {
    return [
      form.querySelector('[name="bake"]'),
      "Choose a bake to see its pickup dates.",
    ];
  }
  if (!order.quantity && !fields.quantity.validity.badInput) {
    return [fields.quantity, "Enter a quantity or use the + and − buttons."];
  }
  if (!fields.quantity.validity.valid) {
    return [fields.quantity, "Enter a whole quantity from 1 to 99."];
  }
  if (!dates.includes(order.pickup)) {
    return [fields.pickup, "Choose an available pickup date for this bake."];
  }
  if (!order.customer) {
    return [fields.customer, "Enter your name."];
  }
  if (!order.contact) {
    return [fields.contact, "Enter your phone number."];
  }
  const phonePattern = order.contact.startsWith("+233")
    ? /^\+233[1-9]\d{8}$/
    : /^\+[1-9]\d{7,14}$/;
  if (!phonePattern.test(order.contact)) {
    return [
      fields.contact,
      "Enter a 10-digit Ghanaian number or an international number with a country code.",
    ];
  }
  return null;
}

function submitDemoOrder() {
  // Mimic a pending request without transmitting customer information.
  return new Promise((resolve) => setTimeout(resolve, 350));
}

export function setupPreorder(form, submitOrder = submitDemoOrder) {
  const fields = form.elements;
  const updatePickupOptions = setupPreorderOptions(form);
  const group = form.querySelector("fieldset");
  const submitButton = form.querySelector('[type="submit"]');
  const preorderActions = document.createElement("div");
  preorderActions.className = "preorder-actions";
  submitButton.before(preorderActions);
  preorderActions.append(submitButton);
  const cancelEditButton = document.createElement("button");
  cancelEditButton.type = "button";
  cancelEditButton.className = "preorder-cancel-edit";
  cancelEditButton.setAttribute("aria-label", "Cancel editing preorder");
  cancelEditButton.title = "Cancel editing preorder";
  cancelEditButton.textContent = "×";
  cancelEditButton.hidden = true;
  preorderActions.append(cancelEditButton);
  const feedback = form.querySelector("#preorder-feedback");
  const history = document.querySelector(".preorder-history");
  const requestList = history.querySelector("ul");
  let pending = false;
  let editingId = null;
  let invalidField;
  let previousDescription;
  const fieldError = document.createElement("p");
  fieldError.id = "preorder-field-error";
  fieldError.className = "field-error";

  function clearFieldError() {
    if (!invalidField) return;
    invalidField.removeAttribute("aria-invalid");
    if (previousDescription) {
      invalidField.setAttribute("aria-describedby", previousDescription);
    } else {
      invalidField.removeAttribute("aria-describedby");
    }
    invalidField = null;
    fieldError.remove();
  }

  function showFeedback(message, kind) {
    feedback.dataset.kind = kind;
    feedback.textContent = message;
  }

  function resetPreorderForm() {
    editingId = null;
    form.reset();
    updatePickupOptions();
    clearPreorderDraft();
    clearFieldError();
    submitButton.textContent = "Request preorder";
    cancelEditButton.hidden = true;
  }

  function renderHistory() {
    requestList.replaceChildren();
    for (const preorder of loadSessionPreorders()) {
      const entry = document.createElement("li");
      const summary = document.createElement("span");
      summary.textContent = preorder.summary;
      entry.append(summary);
      if (preorder.order) {
        const edit = document.createElement("button");
        edit.type = "button";
        edit.dataset.action = "edit";
        edit.dataset.id = preorder.id;
        edit.textContent = "Edit";
        entry.append(edit);
      }
      const remove = document.createElement("button");
      remove.type = "button";
      remove.dataset.action = "remove";
      remove.dataset.id = preorder.id;
      remove.textContent = "Remove";
      entry.append(remove);
      requestList.append(entry);
    }
    history.hidden = requestList.children.length === 0;
  }

  renderHistory();
  editingId = restorePreorderDraft(form, updatePickupOptions);
  if (
    editingId &&
    loadSessionPreorders().some((item) => item.id === editingId)
  ) {
    submitButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
    showFeedback(
      "Editing saved preorder. Save changes when you are ready.",
      "pending",
    );
  } else {
    editingId = null;
  }

  requestList.addEventListener("click", ({ target }) => {
    if (pending) return;
    const button = target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "remove") {
      if (!removeSessionPreorder(id)) {
        showFeedback(
          "We couldn’t remove this preorder. Please try again.",
          "error",
        );
        return;
      }
      const row = button.closest("li");
      const rowIndex = Array.from(requestList.children).indexOf(row);
      const shouldRestoreFocus = document.activeElement === button;
      if (editingId === id) resetPreorderForm();
      renderHistory();
      if (shouldRestoreFocus) {
        const nextRow =
          requestList.children[rowIndex] ?? requestList.lastElementChild;
        const nextControl = nextRow?.querySelector('[data-action="remove"]');
        (nextControl ?? submitButton).focus();
      }
      if (editingId !== null) savePreorderDraft(form, editingId);
      showFeedback("Preorder selection removed.", "success");
      return;
    }

    const saved = loadSessionPreorders().find((item) => item.id === id);
    if (!saved?.order) return;
    editingId = id;
    clearFieldError();
    for (const radio of form.querySelectorAll('[name="bake"]')) {
      radio.checked = radio.value === saved.order.bake;
    }
    updatePickupOptions();
    fields.quantity.value = saved.order.quantity;
    fields.pickup.value = saved.order.pickup;
    fields.customer.value = saved.order.customer;
    fields.contact.value = saved.order.contact;
    fields.pickup.dispatchEvent(new Event("input", { bubbles: true }));
    submitButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
    showFeedback(`Editing: ${saved.summary}`, "pending");
  });

  cancelEditButton.addEventListener("click", () => {
    resetPreorderForm();
    showFeedback("", "");
  });

  for (const button of form.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const start = Math.trunc(fields.quantity.valueAsNumber) || 1;
      const minimum = Number(fields.quantity.min);
      const maximum = Number(fields.quantity.max);
      fields.quantity.value = Math.min(
        maximum,
        Math.max(minimum, start + Number(button.dataset.step)),
      );
      fields.quantity.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  form.addEventListener("input", ({ target }) => {
    if (invalidField && target.name === invalidField.name) clearFieldError();
    savePreorderDraft(form, editingId);
  });

  form.addEventListener("change", () => savePreorderDraft(form, editingId));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) return;

    const order = Object.fromEntries(
      Array.from(new FormData(form), ([field, value]) => [field, value.trim()]),
    );
    order.contact = order.contact
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1");
    const dates = updatePickupOptions();
    const issue = getValidationIssue(form, order, dates);
    clearFieldError();
    if (issue) {
      const [field, message] = issue;
      invalidField = field;
      previousDescription = field.getAttribute("aria-describedby");
      field.setAttribute("aria-invalid", "true");
      field.setAttribute(
        "aria-describedby",
        [fieldError.id, previousDescription].filter(Boolean).join(" "),
      );
      fieldError.textContent = message;
      field.closest(".preorder-field").append(fieldError);
      showFeedback("", "");
      field.focus();
      return;
    }

    pending = true;
    group.disabled = true;
    submitButton.disabled = true;
    cancelEditButton.disabled = true;
    showFeedback("Preparing your preorder…", "pending");

    try {
      await submitOrder(order);
      const summary = `${order.quantity} × ${order.bake} · ${formatPickupDate(order.pickup)}`;
      const saved =
        editingId === null
          ? saveSessionPreorder(order, summary)
          : updateSessionPreorder(editingId, order, summary);
      if (!saved) {
        showFeedback(
          "We couldn’t save your preorder on this device. Your details are still here. Try again.",
          "error",
        );
        return;
      }
      editingId = null;
      renderHistory();
      clearPreorderDraft();
      form.reset();
      updatePickupOptions();
      showFeedback(
        `Preorder selection saved for this tab: ${summary}.`,
        "success",
      );
      submitButton.textContent = "Request preorder";
      cancelEditButton.hidden = true;
    } catch {
      showFeedback(
        "We couldn’t prepare your preorder. Your details are still here. Try again.",
        "error",
      );
    } finally {
      pending = false;
      group.disabled = false;
      submitButton.disabled = false;
      cancelEditButton.disabled = false;
    }
  });

  form.noValidate = true;
  form.hidden = false;
}
