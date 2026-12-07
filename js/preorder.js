import { formatPickupDate } from "./pickup-dates.js";
import { setupPreorderOptions } from "./preorder-options.js";
import {
  clearPreorderDraft,
  loadSessionPreorders,
  restorePreorderDraft,
  savePreorderDraft,
  saveSessionPreorder,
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
  if (!/^\+[1-9]\d{7,14}$/.test(order.contact)) {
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
  const feedback = form.querySelector("#preorder-feedback");
  const history = document.querySelector(".preorder-history");
  const requestList = history.querySelector("ul");
  let pending = false;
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

  for (const savedSummary of loadSessionPreorders()) {
    const entry = document.createElement("li");
    entry.textContent = savedSummary;
    requestList.append(entry);
  }
  if (requestList.children.length > 0) history.hidden = false;
  restorePreorderDraft(form, updatePickupOptions);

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
    savePreorderDraft(form);
  });

  form.addEventListener("change", () => savePreorderDraft(form));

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
    showFeedback("Preparing your preorder…", "pending");

    try {
      await submitOrder(order);
      const summary = `${order.quantity} × ${order.bake} · ${formatPickupDate(order.pickup)}`;
      saveSessionPreorder(summary);
      clearPreorderDraft();
      const entry = document.createElement("li");
      entry.textContent = summary;
      requestList.append(entry);
      history.hidden = false;
      form.reset();
      updatePickupOptions();
      showFeedback(
        `Preorder summary: ${summary}. Pickup is subject to Marcus’s confirmation.`,
        "success",
      );
    } catch {
      showFeedback(
        "We couldn’t prepare your preorder. Your details are still here. Try again.",
        "error",
      );
    } finally {
      pending = false;
      group.disabled = false;
      submitButton.disabled = false;
    }
  });

  form.noValidate = true;
  form.hidden = false;
}
