import { getContactIssue, readContact } from "./preorder-validation.js";
export function setupContactEditor(details, fieldErrors, updateContact) {
  const contactRow = details.querySelector(".saved-contact-row");
  const contactEdit = contactRow.querySelector("[data-edit-contact]");
  const editor = details.querySelector("form");
  const storageError = editor.querySelector('[role="alert"]');

  function renderContact(saved) {
    editor.elements.customer.defaultValue = saved.customer;
    editor.elements.contact.defaultValue = saved.contact;
    contactRow.querySelector("[data-saved-customer]").textContent =
      saved.customer;
    contactRow.querySelector("[data-saved-contact]").textContent =
      saved.contact;
  }
  function closeEditor() {
    if (editor.hidden) return;
    fieldErrors.clear();
    storageError.hidden = true;
    editor.hidden = true;
    contactRow.hidden = false;
    editor.reset();
    if (details.open) contactEdit.focus();
  }
  details.addEventListener("toggle", () => {
    if (!details.open) closeEditor();
  });
  contactEdit.addEventListener("click", () => {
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
    if (!updateContact(contact)) {
      storageError.textContent =
        "Couldn’t save contact details. Please try again.";
      storageError.hidden = false;
      return;
    }
    renderContact(contact);
    closeEditor();
  });

  return {
    render(saved) {
      renderContact(saved);
      details.open = false;
    },
    close: closeEditor,
  };
}
