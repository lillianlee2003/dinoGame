// Public configuration for WSJE Fossil Hall — Student Showcase (V06.3)
// IMPORTANT: Never store API keys, passwords, private sheet URLs, or personal contact data here.
window.STUDENT_SHOWCASE_CONFIG = {
  // Paste the published Google Form URL after completing V06.3_Google表單設定.md.
  // While empty (""), the site safely displays a "準備中" notice instead of a broken button.
  formUrl: "",

  // Public read-only allowlisted feed.
  // Default uses the static allowlisted file committed to GitHub Pages.
  // May be switched to a deployed Google Apps Script Web App URL (doGet JSON) after authorization.
  feedUrl: "./data/student_showcase.json",

  // Course catalog (extensible without redesigning the site).
  courses: [
    {
      id: "ntu-2026-12-31",
      date: "2026.12.31",
      zh: "2026.12.31｜國立臺灣大學地質科學系｜古沙錢海膽・動起來",
      en: "Dec 31, 2026 | NTU Dept. of Geosciences | Fossil Sand Dollars Alive — From Book to Animation"
    }
  ]
};
