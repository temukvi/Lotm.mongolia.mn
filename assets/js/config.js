/*
 * Төслийн холбоосуудын тохиргоо.
 * Өөрийн GitHub repository болон Giscus мэдээллийг энд оруулна.
 * НУУЦ ҮГ, TOKEN зэрэг нууц мэдээллийг энд хэзээ ч бүү бич.
 */
export const CONFIG = {
  // Жишээ: "temuulen/Lotm.mongolia.mn-main"
  githubRepository: "",

  // GitHub Discussions дээрх фанартын хэлэлцүүлгийн ангиллын URL.
  // Жишээ: "https://github.com/USERNAME/REPOSITORY/discussions/categories/fanart"
  fanartDiscussionsUrl: "",

  // Ерөнхий хэлэлцүүлгийн URL.
  discussionsUrl: "",

  // Giscus тохируулах бол https://giscus.app дээрээс утгуудыг авна.
  giscus: {
    enabled: false,
    repo: "USERNAME/REPOSITORY",
    repoId: "",
    category: "General",
    categoryId: "",
    mapping: "pathname",
    language: "mn"
  }
};
