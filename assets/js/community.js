import { CONFIG } from "./config.js";

export function initCommunity() {
  const fanart = document.getElementById("fanart-link");
  const discussions = document.getElementById("discussion-link");

  configureLink(fanart, CONFIG.fanartDiscussionsUrl, "Фанартын хэлэлцүүлгийн хаягийг assets/js/config.js файлд оруулна уу.");
  configureLink(discussions, CONFIG.discussionsUrl, "GitHub Discussions-ийн хаягийг assets/js/config.js файлд оруулна уу.");
}

function configureLink(anchor, url, message) {
  if (!anchor) return;
  if (url && isSafeExternalURL(url)) {
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  } else {
    anchor.href = "#community-setup";
    anchor.addEventListener("click", event => {
      event.preventDefault();
      document.getElementById("community-setup")?.scrollIntoView({ behavior: "smooth" });
      const note = document.querySelector("#community-setup .muted");
      if (note) note.textContent = message;
    });
  }
}

function isSafeExternalURL(value) {
  try { return new URL(value).protocol === "https:"; }
  catch { return false; }
}

export function mountComments(chapterId) {
  const container = document.getElementById("comments-content");
  const settings = CONFIG.giscus;
  if (!container) return;

  if (!settings.enabled || !settings.repoId || !settings.categoryId || !/^[\w.-]+\/[\w.-]+$/.test(settings.repo)) {
    container.textContent = "Сэтгэгдэл хараахан холбогдоогүй байна. Giscus тохиргоог assets/js/config.js файлд бөглөнө үү.";
    return;
  }

  // Нэг хуудсанд Giscus-ийг дахин ачаалахдаа өмнөх iframe-г арилгана.
  container.replaceChildren();
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.setAttribute("data-repo", settings.repo);
  script.setAttribute("data-repo-id", settings.repoId);
  script.setAttribute("data-category", settings.category);
  script.setAttribute("data-category-id", settings.categoryId);
  script.setAttribute("data-mapping", "specific");
  script.setAttribute("data-term", `chapter-${chapterId}`);
  script.setAttribute("data-strict", "1");
  script.setAttribute("data-reactions-enabled", "1");
  script.setAttribute("data-emit-metadata", "0");
  script.setAttribute("data-input-position", "top");
  script.setAttribute("data-theme", "dark");
  script.setAttribute("data-lang", settings.language || "mn");
  container.append(script);
}
