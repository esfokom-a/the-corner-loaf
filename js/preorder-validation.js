function getBasketIssue(form, order) {
  if (!order.items.length) {
    return [
      form.querySelector("[data-open-bakes]"),
      "Add at least one bake to continue.",
    ];
  }
  return null;
}

export function getPickupIssue(form, order, { times, noDates }) {
  if (noDates)
    return [
      form.querySelector(".preorder-cart-item:not([hidden]) input"),
      "These bakes have no shared pickup day. Remove a bake or order separately.",
    ];
  if (!order.pickup) {
    return [
      form.querySelector("#pickup-calendar"),
      "Choose an available pickup date for your order.",
    ];
  }
  if (!times.includes(order.pickupTime)) {
    return [
      form.querySelector("#pickup-time"),
      "Choose an available pickup time for this date.",
    ];
  }
  return null;
}

export function getValidationIssue(form, order, availability) {
  const issue =
    getBasketIssue(form, order) ?? getPickupIssue(form, order, availability);
  if (issue) return issue;
  return getContactIssue(form, order);
}
export function readContact(form) {
  const { customer, contact } = form.elements;
  return {
    customer: customer.value.trim(),
    contact: contact.value
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1"),
  };
}
export function getContactIssue(form, order) {
  const fields = form.elements;
  if (!order.customer) return [fields.customer, "Enter your name."];
  if (!order.contact) return [fields.contact, "Enter your phone number."];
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

export function setupPreorderFieldErrors() {
  let invalidField;
  let previousDescription;
  const fieldError = document.createElement("p");
  fieldError.id = "preorder-field-error";
  fieldError.className = "field-error";

  function clear() {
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

  function show(field, message) {
    clear();
    invalidField = field;
    previousDescription = field.getAttribute("aria-describedby");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute(
      "aria-describedby",
      [fieldError.id, previousDescription].filter(Boolean).join(" "),
    );
    fieldError.textContent = message;
    field.closest(".preorder-field").append(fieldError);
    field.focus();
  }

  function clearIfMatching(fieldName) {
    if (!invalidField) return;
    if (
      fieldName === invalidField.name ||
      (fieldName === "pickup" && invalidField.id === "pickup-calendar") ||
      (["pickupTime", "pickup"].includes(fieldName) &&
        invalidField.id === "pickup-time")
    )
      clear();
  }

  return { clear, clearIfMatching, show };
}
