// Check on return so a customer can finish editing before refreshing.
export function watchMenuVersion() {
  const notice = document.querySelector<HTMLElement>("#menu-update");
  const current = document.querySelector<HTMLElement>("[data-menu-version]")
    ?.dataset.menuVersion;
  if (!notice || !current) return;
  notice
    .querySelector("button")
    ?.addEventListener("click", () => location.reload());
  let checking = false;
  async function check() {
    if (document.hidden || checking || !notice?.hidden) return;
    checking = true;
    try {
      const response = await fetch(location.pathname, { cache: "no-cache" });
      if (!response.ok) return;
      const version = (await response.text()).match(
        /data-menu-version="([a-f0-9]{64})"/,
      )?.[1];
      if (version && version !== current) notice.hidden = false;
    } catch {
      // Keep the loaded catalogue usable offline. Retry on the next return.
    } finally {
      checking = false;
    }
  }
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) void check();
  });
}
