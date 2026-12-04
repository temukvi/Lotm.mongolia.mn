const PREFIX = "lotm-mn:";

function read(key, fallback = null) {
  try {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getFontSize() { return read("font-size", 19); },
  setFontSize(value) { return write("font-size", value); },
  getWideReader() { return read("wide-reader", false); },
  setWideReader(value) { return write("wide-reader", value); },
  getLastChapter() { return read("last-chapter", ""); },
  setLastChapter(id) { return write("last-chapter", id); },
  getProgress(id) { return read(`progress:${id}`, 0); },
  setProgress(id, percent) { return write(`progress:${id}`, percent); },
  getBookmarks() { return read("bookmarks", []); },
  toggleBookmark(id) {
    const items = this.getBookmarks();
    const next = items.includes(id) ? items.filter(item => item !== id) : [...items, id];
    write("bookmarks", next);
    return next.includes(id);
  },
  isBookmarked(id) { return this.getBookmarks().includes(id); }
};
