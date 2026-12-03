// Lists that swap a single preview image as you hover or focus each row,
// and play as a slow slideshow on their own when nobody is interacting.
// Markup: [data-preview-root] > [data-preview="i"] images + [data-preview-trigger="i"] links.
// Optional: data-autoplay="4000" (ms per slide) on the root.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll<HTMLElement>("[data-preview-root]").forEach((root) => {
  const triggers = root.querySelectorAll<HTMLElement>("[data-preview-trigger]");
  const images = [...root.querySelectorAll<HTMLElement>("[data-preview]")];
  const order = images.map((img) => img.dataset.preview!);
  let current = order[0];

  const show = (index: string) => {
    if (!order.includes(index)) return;
    current = index;
    images.forEach((img) => img.classList.toggle("is-active", img.dataset.preview === index));
    triggers.forEach((t) => t.classList.toggle("is-active", t.dataset.previewTrigger === index));
    // Restart the progress bar animation.
    root.classList.remove("is-ticking");
    void root.offsetWidth;
    if (timer) root.classList.add("is-ticking");
  };

  const delay = Number(root.dataset.autoplay || 0);
  let timer: number | undefined;
  let hovering = false;
  let visible = false;

  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
    root.classList.remove("is-ticking");
  };
  const start = () => {
    if (!delay || reduceMotion || timer || hovering || !visible || document.hidden) return;
    timer = window.setInterval(() => show(order[(order.indexOf(current) + 1) % order.length]), delay);
    root.style.setProperty("--slide-ms", `${delay}ms`);
    root.classList.remove("is-ticking");
    void root.offsetWidth;
    root.classList.add("is-ticking");
  };

  triggers.forEach((t) => {
    const index = t.dataset.previewTrigger!;
    t.addEventListener("pointerenter", () => show(index));
    t.addEventListener("focus", () => show(index));
  });

  if (delay) {
    root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; stop(); } });
    root.addEventListener("pointerleave", () => { hovering = false; start(); });
    root.addEventListener("focusin", () => { hovering = true; stop(); });
    root.addEventListener("focusout", () => { hovering = false; start(); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }, { threshold: 0.35 }).observe(root);
  }
});
