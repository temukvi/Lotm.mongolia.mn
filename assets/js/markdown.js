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