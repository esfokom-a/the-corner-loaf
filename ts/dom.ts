export function required(root: ParentNode, selector: string): HTMLElement;
export function required<T extends HTMLElement>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): T;
export function required(
  root: ParentNode,
  selector: string,
  type = HTMLElement,
) {
  const element = root.querySelector(selector);
  if (!(element instanceof type))
    throw new Error("Missing or invalid " + selector);
  return element;
}

export function input(form: HTMLFormElement, name: string) {
  const control = form.elements.namedItem(name);
  if (!(control instanceof HTMLInputElement))
    throw new Error("Missing input: " + name);
  return control;
}
