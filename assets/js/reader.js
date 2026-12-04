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


}