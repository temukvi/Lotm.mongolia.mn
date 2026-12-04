import { renderMarkdown } from "./markdown.js";
import { storage } from "./storage.js";
import { mountComments } from "./community.js";

export function createReader(chapters, navigate) {
  let currentIndex = -1;
  let saveTimer = null;
  const $ = id => document.getElementById(id);
  const content = $("reader-content");

  async function open(id) {
    currentIndex = chapters.findIndex(chapter => chapter.id === id);
    const chapter = chapters[currentIndex];
    if (!chapter) return;

    $("reader-title").textContent = chapter.title;
    $("reader-volume").textContent = chapter.volume;
    $("reader-number").textContent = `${chapter.number}-р бүлэг`;
    $("reader-save-status").textContent = "Бүлгийг ачаалж байна…";
    content.innerHTML = '<p class="loading-message">Бүлгийг ачаалж байна…</p>';
    navigate("reader");
    storage.setLastChapter(chapter.id);
    updateNavigation();
    updateBookmarkButton(chapter.id);

    try {
      const response = await fetch(chapter.file);
      if (!response.ok) throw new Error(`Бүлгийн файл олдсонгүй (${response.status}).`);
      const markdown = await response.text();
      content.innerHTML = renderMarkdown(markdown);
      const progress = storage.getProgress(chapter.id) || 0;
      requestAnimationFrame(() => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: maxScroll > 0 ? maxScroll * progress / 100 : 0, behavior: "auto" });
        updateProgressBar();
      });
      $("reader-save-status").textContent = "Унших явц автоматаар хадгалагдана";
      mountComments(chapter.id);
    } catch (error) {
      content.textContent = `${error.message} Файлын зам chapters.json дотор зөв бичигдсэн эсэхийг шалгана уу.`;
      $("reader-save-status").textContent = "Бүлгийг уншиж чадсангүй";
    }
  }

  function updateNavigation() {
    $("previous-chapter").disabled = currentIndex <= 0;
    $("next-chapter").disabled = currentIndex < 0 || currentIndex >= chapters.length - 1;
  }

  function updateBookmarkButton(id) {
    const button = $("bookmark-toggle");
    const saved = storage.isBookmarked(id);
    button.classList.toggle("is-active", saved);
    button.textContent = saved ? "★" : "☆";
    button.setAttribute("aria-label", saved ? "Хадгалсан бүлгээс хасах" : "Хадгалсан бүлэгт нэмэх");
    button.title = saved ? "Хадгалсан бүлгээс хасах" : "Хадгалсан бүлэгт нэмэх";
  }

  function saveProgress() {
    if (currentIndex < 0 || !chapters[currentIndex] || !$("page-reader").classList.contains("is-active")) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / max * 100))) : 0;
    storage.setProgress(chapters[currentIndex].id, percent);
    $("reader-save-status").textContent = "Унших явц хадгалагдлаа";
    updateProgressBar(percent);
  }

  function updateProgressBar(value) {
    if (value === undefined) {
      const chapter = chapters[currentIndex];
      value = chapter ? storage.getProgress(chapter.id) || 0 : 0;
    }
    $("reading-progress-bar").style.width = `${value}%`;
  }

  window.addEventListener("scroll", () => {
    if (!$("page-reader").classList.contains("is-active")) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveProgress, 180);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const live = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    updateProgressBar(live);
  }, { passive: true });

  $("previous-chapter").addEventListener("click", () => {
    if (currentIndex > 0) open(chapters[currentIndex - 1].id);
  });
  $("next-chapter").addEventListener("click", () => {
    if (currentIndex < chapters.length - 1) open(chapters[currentIndex + 1].id);
  });
  $("bookmark-toggle").addEventListener("click", () => {
    const chapter = chapters[currentIndex];
    if (!chapter) return;
    const saved = storage.toggleBookmark(chapter.id);
    updateBookmarkButton(chapter.id);
    $("reader-save-status").textContent = saved ? "Хадгалсан бүлэгт нэмлээ" : "Хадгалсан бүлгээс хаслаа";
  });

  let fontSize = Number(storage.getFontSize()) || 19;
  function setFontSize(value) {
    fontSize = Math.max(15, Math.min(28, value));
    document.documentElement.style.setProperty("--reading-size", `${fontSize}px`);
    storage.setFontSize(fontSize);
  }
  $("font-smaller").addEventListener("click", () => setFontSize(fontSize - 1));
  $("font-larger").addEventListener("click", () => setFontSize(fontSize + 1));
  setFontSize(fontSize);

  let wide = storage.getWideReader() === true;
  function applyWidth() {
    document.documentElement.style.setProperty("--reading-width", wide ? "900px" : "720px");
    $("width-toggle").classList.toggle("is-active", wide);
    storage.setWideReader(wide);
  }
  $("width-toggle").addEventListener("click", () => { wide = !wide; applyWidth(); });
  applyWidth();

  return { open };
}
