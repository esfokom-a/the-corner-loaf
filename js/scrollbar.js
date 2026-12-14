export function setupScrollbar() {
  if (!window.ResizeObserver || !CSS.supports("scrollbar-width", "none"))
    return;

  const page = document.documentElement;
  const track = document.createElement("div");
  const thumb = document.createElement("div");
  track.className = "page-scrollbar";
  track.setAttribute("aria-hidden", "true");
  track.append(thumb);
  document.body.append(track);
  page.classList.add("overlay-scrollbar");

  let scrollRange = 0;
  let travel = 0;
  function positionThumb() {
    const progress = scrollRange
      ? Math.min(1, Math.max(0, window.scrollY / scrollRange))
      : 0;
    thumb.style.transform = `translateY(${progress * travel}px)`;
  }

  function measure() {
    scrollRange = Math.max(0, page.scrollHeight - page.clientHeight);
    travel = Math.max(0, track.clientHeight - thumb.offsetHeight);
    track.style.visibility = scrollRange && travel ? "visible" : "hidden";
    positionThumb();
  }

  // Expanding a menu section or changing the basket can resize the document.
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  observer.observe(track);
  window.addEventListener("scroll", positionThumb, { passive: true });
  measure();

  let grabOffset = 0;
  thumb.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    grabOffset = event.clientY - thumb.getBoundingClientRect().top;
    thumb.setPointerCapture(event.pointerId);
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!thumb.hasPointerCapture(event.pointerId) || !travel) return;
    const offset =
      event.clientY - track.getBoundingClientRect().top - grabOffset;
    window.scrollTo(0, scrollRange * (offset / travel));
  });
}
