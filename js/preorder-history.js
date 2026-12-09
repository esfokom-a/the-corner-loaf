import {
  loadSessionPreorders,
  removeSessionPreorder,
} from "./preorder-storage.js";

export function setupPreorderHistory({
  history,
  requestList,
  isPending,
  onEdit,
  onRemove,
}) {
  function render() {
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

  requestList.addEventListener("click", ({ target }) => {
    if (isPending()) return;
    const button = target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "remove") {
      const row = button.closest("li");
      const rowIndex = Array.from(requestList.children).indexOf(row);
      const shouldRestoreFocus = document.activeElement === button;
      if (!removeSessionPreorder(id)) {
        onRemove(false, id);
        return;
      }
      onRemove(true, id);
      if (shouldRestoreFocus) {
        const nextRow =
          requestList.children[rowIndex] ?? requestList.lastElementChild;
        const nextControl = nextRow?.querySelector('[data-action="remove"]');
        (nextControl ?? document.querySelector('[type="submit"]'))?.focus();
      }
      return;
    }

    const saved = loadSessionPreorders().find((item) => item.id === id);
    if (saved?.order) onEdit(saved);
  });

  return render;
}
