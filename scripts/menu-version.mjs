import { createHash } from "node:crypto";
export function stampMenu(html, items) {
  const hours = html.match(/<dl class="hours-list">[\s\S]*?<\/dl>/)?.[0];
  if (!hours || !html.includes('data-menu-version="'))
    throw new Error("Missing hours or menu version");
  const version = createHash("sha256")
    .update(JSON.stringify([items, hours.replaceAll("\r\n", "\n")]))
    .digest("hex");
  return html.replace(
    /data-menu-version="[^"]*"/,
    'data-menu-version="' + version + '"',
  );
}
