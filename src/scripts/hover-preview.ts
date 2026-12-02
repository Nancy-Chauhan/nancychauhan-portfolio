// Lists that swap a single preview image as you hover or focus each row.
// Markup: [data-preview-root] > [data-preview="i"] images + [data-preview-trigger="i"] links.
document.querySelectorAll<HTMLElement>("[data-preview-root]").forEach((root) => {
  const triggers = root.querySelectorAll<HTMLElement>("[data-preview-trigger]");
  const images = root.querySelectorAll<HTMLElement>("[data-preview]");
  const show = (index: string) => {
    if (!root.querySelector(`[data-preview="${index}"]`)) return;
    images.forEach((img) => img.classList.toggle("is-active", img.dataset.preview === index));
    triggers.forEach((t) => t.classList.toggle("is-active", t.dataset.previewTrigger === index));
  };
  triggers.forEach((t) => {
    const index = t.dataset.previewTrigger!;
    t.addEventListener("pointerenter", () => show(index));
    t.addEventListener("focus", () => show(index));
  });
});
