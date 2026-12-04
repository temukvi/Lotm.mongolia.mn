import { loadCatalog, renderLibrary, fillVolumeFilter } from "./library.js";
import { createReader } from "./reader.js";
import { initCommunity } from "./community.js";
import { storage } from "./storage.js";

const $ = id => document.getElementById(id);
let chapters = [];
let reader = null;

function navigate(pageName) {
  const target = $(`page-${pageName}`);
  if (!target) return;
  document.querySelectorAll(".page").forEach(page => {
    const active = page === target;
    page.classList.toggle("is-active", active);
    page.hidden = !active;
  });
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("is-active", link.dataset.page === pageName);
  });
  $("primary-nav").classList.remove("is-open");
  $("mobile-menu-button").setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (pageName === "reader") requestAnimationFrame(() => window.dispatchEvent(new Event("scroll")));
}

function bindNavigation() {
  document.addEventListener("click", event => {
    const control = event.target.closest("[data-page]");
    if (!control) return;
    event.preventDefault();
    navigate(control.dataset.page);
  });
  $("mobile-menu-button").addEventListener("click", () => {
    const open = $("primary-nav").classList.toggle("is-open");
    $("mobile-menu-button").setAttribute("aria-expanded", String(open));
  });
}

function setupHome() {
  const latest = chapters[chapters.length - 1];
  if (!latest) {
    $("latest-title").textContent = "Одоогоор нийтэлсэн бүлэг алга.";
    $("latest-description").textContent = "Шинэ бүлэг нэмэгдмэгц энд харагдана.";
    $("latest-open").disabled = true;
    return;
  }
  $("latest-title").textContent = `${latest.number}-р бүлэг · ${latest.title}`;
  $("latest-description").textContent = `${latest.volume} · ${latest.date || ""}`;
  $("latest-open").disabled = false;
  $("latest-open").addEventListener("click", () => reader.open(latest.id));

  const lastId = storage.getLastChapter();
  const lastChapter = chapters.find(chapter => chapter.id === lastId);
  if (lastChapter) {
    const continueButton = $("continue-reading");
    continueButton.hidden = false;
    continueButton.addEventListener("click", () => reader.open(lastChapter.id));
  }
}

function setupLibrary() {
  const elements = { search: $("chapter-search"), volume: $("volume-filter"), savedOnly: $("saved-only"), count: $("chapter-count"), list: $("chapter-list") };
  fillVolumeFilter(chapters, elements.volume);
  const render = () => renderLibrary(chapters, elements, id => reader.open(id));
  elements.search.addEventListener("input", render);
  elements.volume.addEventListener("change", render);
  elements.savedOnly.addEventListener("change", render);
  render();
}

async function start() {
  bindNavigation();
  initCommunity();
  $("current-year").textContent = new Date().getFullYear();

  try {
    chapters = await loadCatalog();
    reader = createReader(chapters, navigate);
    setupLibrary();
    setupHome();

  } catch (error) {
    $("chapter-list").textContent = error.message;
    $("latest-title").textContent = "Бүлгийн жагсаалт ачаалсангүй.";
    $("latest-description").textContent = error.message;
  }
}

start();
