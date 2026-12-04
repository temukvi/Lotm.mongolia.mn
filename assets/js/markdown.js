// Эзэмшигчийн бичсэн Markdown файлыг аюулгүй HTML болгон харуулна.
// HTML tag-уудыг шууд ажиллуулахгүй; зөвхөн доорх Markdown хэлбэрүүдийг дэмжинэ.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function inline(text) {
  return escapeHTML(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

export function renderMarkdown(markdown) {
  const blocks = markdown.replace(/\r/g, "").trim().split(/\n\s*\n/);
  return blocks.map(block => {
    const text = block.trim();
    if (!text) return "";
    if (/^---+$/.test(text)) return "<hr>";

    const heading = text.match(/^(#{1,2})\s+(.+)$/);
    if (heading) return `<h2>${inline(heading[2])}</h2>`;

    if (text.startsWith(">")) {
      const quote = text.split("\n").map(line => line.replace(/^>\s?/, "")).join("<br>");
      return `<blockquote>${inline(quote)}</blockquote>`;
    }

    return `<p>${inline(text).replace(/\n/g, "<br>")}</p>`;
  }).join("\n");
}
