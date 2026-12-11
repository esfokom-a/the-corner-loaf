export function getValidationIssue(form, order, { dates, times }) {
  const fields = form.elements;
  if (!order.bake) {
    return [
      form.querySelector(".bake-picker"),
      "Choose a bake to see its pickup dates.",
    ];
  }
  if (!order.quantity && !fields.quantity.validity.badInput) {
    return [fields.quantity, "Enter a quantity or use the arrow buttons."];
  }
  if (!fields.quantity.validity.valid) {
    return [fields.quantity, "Enter a whole quantity from 1 to 99."];
  }
  if (!dates.includes(order.pickup)) {
    return [
      form.querySelector("#pickup-calendar"),
      "Choose an available pickup date for this bake.",
    ];
  }
  if (!times.includes(order.pickupTime)) {
    return [
      form.querySelector("#pickup-time"),
      "Choose an available pickup time for this date.",
    ];
  }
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
      (fieldName === "bake" &&
        invalidField.classList.contains("bake-picker")) ||
      (["pickup", "bake"].includes(fieldName) &&
        invalidField.id === "pickup-calendar") ||
      (["pickupTime", "pickup", "bake"].includes(fieldName) &&
        invalidField.id === "pickup-time")
    )
      clear();
  }

  return { clear, clearIfMatching, show };
}
