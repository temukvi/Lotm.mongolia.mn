import { storage } from "./storage.js";

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

// HALF

export async function loadCatalog() {
  const response = await fetch("data/chapters.json");
  if (!response.ok) throw new Error("Бүлгийн жагсаалтыг ачаалж чадсангүй. data/chapters.json файлыг шалгана уу.");
  const catalog = await response.json();
  if (!Array.isArray(catalog)) throw new Error("chapters.json дотор бүлгүүдийн жагсаалт массив хэлбэртэй байх ёстой.");
  return catalog.filter(chapter => chapter.published === true);
}

export function renderLibrary(chapters, elements, onOpen) {
  const query = elements.search.value.trim().toLocaleLowerCase("mn-MN");
  const selectedVolume = elements.volume.value;
  const filtered = chapters.filter(chapter => {
    const text = `${chapter.number} ${chapter.title} ${chapter.volume}`.toLocaleLowerCase("mn-MN");
    const savedOnly = elements.savedOnly?.checked === true;
    const isSaved = storage.isBookmarked(chapter.id);
    return text.includes(query) &&
      (selectedVolume === "all" || chapter.volume === selectedVolume) &&
      (!savedOnly || isSaved);
  });

  elements.count.textContent = `${filtered.length} / ${chapters.length} бүлэг`;
  if (!filtered.length) {
    elements.list.innerHTML = `<div class="empty-state"><strong>Бүлэг олдсонгүй.</strong>Хайлтын үгээ өөрчлөөд дахин оролдоно уу.</div>`;
    return;
  }

  elements.list.innerHTML = filtered.map(chapter => `
    <button class="chapter-row" type="button" data-chapter-id="${escapeHTML(chapter.id)}">
      <span class="chapter-number">${escapeHTML(chapter.number)}</span>
      <span><span class="chapter-name">${escapeHTML(chapter.title)}</span>
      <span class="chapter-meta">${escapeHTML(chapter.volume)} · ${escapeHTML(chapter.date || "")}</span></span>
      <span class="chapter-state">${storage.isBookmarked(chapter.id) ? "ХАДГАЛСАН" : "УНШИХ"}</span><span class="row-arrow" aria-hidden="true">→</span>
    </button>`).join("");

  elements.list.querySelectorAll("[data-chapter-id]").forEach(button => {
    button.addEventListener("click", () => onOpen(button.dataset.chapterId));
  });
}

export function fillVolumeFilter(chapters, select) {
  const current = select.value;
  const volumes = [...new Set(chapters.map(chapter => chapter.volume))];
  select.innerHTML = '<option value="all">Бүх боть</option>' + volumes.map(volume =>
    `<option value="${escapeHTML(volume)}">${escapeHTML(volume)}</option>`
  ).join("");
  if (volumes.includes(current)) select.value = current;
}
