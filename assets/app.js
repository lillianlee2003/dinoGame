(function () {
  "use strict";

  const ASSET_VERSION = "v06.2";
  function versionedAssetUrl(src) {
    const raw = String(src || "").trim();
    if (!raw || /^(?:data:|blob:|https?:\/\/)/i.test(raw)) return raw;
    const hashAt = raw.indexOf("#");
    const path = hashAt >= 0 ? raw.slice(0, hashAt) : raw;
    const hash = hashAt >= 0 ? raw.slice(hashAt) : "";
    if (path.includes(`v=${ASSET_VERSION}`)) return raw;
    const joiner = path.includes("?") ? "&" : "?";
    return `${path}${joiner}v=${ASSET_VERSION}${hash}`;
  }

  const DATA_ZH = window.BOOK_DATA;
  const DATA_EN = window.BOOK_DATA_EN || null;
  if (!DATA_ZH || !Array.isArray(DATA_ZH.pages) || DATA_ZH.pages.length === 0) {
    document.body.innerHTML = "<h2 style='color:#fff;padding:24px'>錯誤：無法載入圖冊資料 data/book_data.js。</h2>";
    return;
  }
  let DATA = DATA_ZH;
  const TOTAL = DATA.pages.length;
  function isEn() { return state && state.lang === "en" && Boolean(DATA_EN); }
  const ENHANCED_SET = new Set(DATA.enhanced_pages || []);

  // These searchable/readable indexes describe labels embedded in the original
  // figure images. The artwork itself is never redrawn or altered.
  const FIGURE_LABELS = {
    9: {
      zh: "反口面的棘刺。反口面：生殖孔、圍肛板、篩板、肛門、輻板、生殖板、殼疣、輻板孔、間步帶、步帶。殼體分區：頂系、肛系、冠系。側面：步帶板、間步帶板、體殼。口面：步帶孔、鰓裂、口緣板、口系、冠系、咀嚼器（口器）。頂系定向圖：篩板、輻板 I 至 V，間步帶 1 至 5。",
      en: "Spines on the aboral surface. Aboral view: genital pore, periproctal plates, madreporite, anus, ocular plate, genital plate, tubercle, ocular pore, interambulacrum and ambulacrum. Regions of the test: apical system, periproct and corona. Lateral view: ambulacral plates, interambulacral plates and test. Oral view: ambulacral pores, gill slits, buccal plates, peristome, corona and Aristotle’s lantern. Apical orientation: madreporite, ocular plates I to V and interambulacra 1 to 5."
    },
    10: {
      zh: "反口面：瓣狀步帶（瓣帶）、頂系、環邊縫合線、側步帶縫合線、軸步帶縫合線、軸間步帶縫合線。口面：葉狀步帶（葉帶）、口緣板孔、不連續間步帶、冠肩、口圍、基冠板、後基冠板、肛圍。左側面：頂系、殼緣。",
      en: "Aboral view: petaloid ambulacrum (petal), apical system, circumferential suture, adradial suture, perradial suture and interradial suture. Oral view: phyllode, buccal pores, discontinuous interambulacrum, bourrelet, peristome, basicoronal plate, post-basicoronal plate and periproct. Left side: apical system and test margin."
    },
    11: {
      zh: "反口面放大圖：結合溝、孔間帶、外步帶孔、內步帶孔、軸步帶縫合線、半板。頂系局部：生殖孔、水孔、輻板孔。口面：放射溝、月孔、圍口膜、口、食物溝、肛門、圍肛膜、殼緣。體殼內視圖：間步帶區拱壁、咀嚼器（口器）、固顎環、步帶區拱壁（拱柱）。",
      en: "Aboral plate detail: conjugation groove, interporiferous zone, outer and inner ambulacral pores, perradial suture and demi-plate. Apical detail: gonopore, hydropore and ocular pore. Oral view: radial groove, lunule, peristomal membrane, mouth, food groove, anus, periproctal membrane and test margin. Inside the test: interambulacral buttress, Aristotle’s lantern, perignathic girdle and ambulacral buttress (pillar)."
    },
    12: {
      zh: "環瓣帶線（周花瓣帶線）圍繞花瓣區。側帶線沿體側延伸。肛帶線沿肛圍兩側向上，肛下帶線位於肛圍下方。反口面可見內帶線。緣帶線沿殼緣延伸。",
      en: "The peripetalous fasciole encircles the petals. The lateral fasciole runs along the side. The anal fasciole extends up either side of the periproct. The subanal fasciole lies below it. The internal fasciole is visible in the aboral view. The marginal fasciole follows the edge of the test."
    },
    13: {
      zh: "海膽化石記錄圖。時間單位 Ma 代表百萬年前。由下往上依序為寒武紀、奧陶紀、志留紀、泥盆紀、石炭紀、二疊紀、三疊紀、侏羅紀、白堊紀與古近紀。圖中沿用原圖冊的歷史分類，由左到右為頭帕總目、柔海膽總目、冠海膽總目、古頜口總目、新頜口總目、不全口總目及海膽總目。",
      en: "Sea urchin fossil record. Ma means million years ago. From bottom to top: Cambrian, Ordovician, Silurian, Devonian, Carboniferous, Permian, Triassic, Jurassic, Cretaceous and Paleogene. The seven columns follow the historical classification in the atlas. The lines show the time ranges of the groups illustrated below, labelled a through p."
    },
    14: {
      zh: "原圖內嵌英文標籤依圖中由上而下整理：Luminacea、Cassidulidae、Echinolampadidae、Clypeasteridae、Fibulariidae、Laganidae、Astriclypeidae、Taiwanasteridae、Dendrasteridae、Echinarachniidae、Scutellidae、Mellitidae；屬名包括 Rhyncholampas、Echinolampas、Conolampas、Arachnoides、Clypeaster、Echinocyamus、Laganum、Peronella、Astriclypeus、Sculpsitechinus、Echinodiscus、Sinaechinocyamus、Dendraster、Echinarachnius、Scaphechinus、Mellitella、Leodia、Encope、Lanthonia、Mellita。",
      en: "The original figure's embedded English labels, listed from top to bottom: Luminacea, Cassidulidae, Echinolampadidae, Clypeasteridae, Fibulariidae, Laganidae, Astriclypeidae, Taiwanasteridae, Dendrasteridae, Echinarachniidae, Scutellidae, and Mellitidae. Genera shown include Rhyncholampas, Echinolampas, Conolampas, Arachnoides, Clypeaster, Echinocyamus, Laganum, Peronella, Astriclypeus, Sculpsitechinus, Echinodiscus, Sinaechinocyamus, Dendraster, Echinarachnius, Scaphechinus, Mellitella, Leodia, Encope, Lanthonia, and Mellita."
    }
  };

  function getFigureLabelText(pno) {
    const labels = FIGURE_LABELS[pno];
    return labels ? (isEn() ? labels.en : labels.zh) : "";
  }

  // State
  const state = {
    lang: "zh",
    page: 1,
    lastTocPage: 2,
    mode: (function () {
      const portraitPhone = window.matchMedia && window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
      if (portraitPhone) return "single";
      try {
        const saved = window.localStorage.getItem("urchinAtlasMode");
        if (saved === "single" || saved === "double") return saved;
      } catch {}
      return "double";
    })(), // "single" | "double"
    viewMode: "magazine", // "magazine" | "scan"
    zoomMode: "fitPage", // "fitPage" | "fitWidth" | "custom"
    zoom: 1.0,
    expandFullText: false,
    panMode: false,
    useEnhanced: false,
    flipSfxEnabled: true,
    flipSfxCount: 0,
    lastFlipSfxAt: 0,
    searchQuery: "",
    sidebarTab: "toc",
    sidebarOpen: false,
    settingsOpen: false,
    textPanelOpen: false,
    bedtimeTheme: false,
    magFontSize: 12.5,
    textFontSize: 12.5,
    isFlipping: false,
    lastRenderPage: -1,
    toastTimerId: null,
    tts: {
      voices: [],
      selectedVoiceURI: "",
      userSelectedVoice: false,
      rate: 1.04,
      pitch: 0.96,
      volume: 0.94,
      pauseBetweenMs: 600,
      usePronunciation: true,
      useAuthorVoice: typeof window.EBOOK_DEFAULT_AUTHOR_VOICE === "boolean" ? window.EBOOK_DEFAULT_AUTHOR_VOICE : true,
      useNeuralVoice: true,
      audioPlayer: null,
      ttsMode: "idle",
      authorAudioSrc: "",
      customPageAudio: {},
      sleepMinutes: 0,
      sleepDeadline: 0,
      sleepExpired: false,
      sleepIntervalId: null,
      pauseTimeoutId: null,
      speaking: false,
      paused: false,
      paragraphs: [],
      spreadParagraphs: [],
      activePage: null,
      paraIndex: 0,
      subChunks: [],
      subIndex: 0,
      hasZhTw: false,
      fastReadHeld: false,
      currentUtterance: null,
      currentChunkText: "",
      currentChunkOffset: 0,
    },
  };

  const EBOOK_STATE_KEY = "urchinAtlasSessionV062";
  let ebookStateReady = false;
  function loadEbookSession() {
    try {
      const raw = window.sessionStorage.getItem(EBOOK_STATE_KEY) || window.localStorage.getItem(EBOOK_STATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  function saveEbookSession(patch = {}) {
    if (!ebookStateReady && !Object.keys(patch).length) return;
    try {
      const dockEl = document.querySelector(".bottom-dock");
      const portraitPhone = window.matchMedia && window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
      const prev = loadEbookSession() || {};
      const next = Object.assign({}, prev, {
        page: state.page,
        lang: state.lang,
        viewMode: state.viewMode,
        mode: portraitPhone ? (prev.mode || "double") : state.mode,
        dockExpanded: !!(dockEl && dockEl.classList.contains("dock-expanded")),
      }, patch);
      const raw = JSON.stringify(next);
      window.sessionStorage.setItem(EBOOK_STATE_KEY, raw);
      window.localStorage.setItem(EBOOK_STATE_KEY, raw);
    } catch {}
  }

  try {
    const savedSession = loadEbookSession();
    const savedTocPage = Number(window.sessionStorage.getItem("urchinAtlasLastTocPage"));
    if (savedTocPage >= 2 && savedTocPage <= 4) state.lastTocPage = savedTocPage;
    const savedLang = window.sessionStorage.getItem("urchinAtlasLang") || window.localStorage.getItem("urchinAtlasLang") || savedSession?.lang;
    if (savedLang === "en" && DATA_EN) {
      state.lang = "en";
      DATA = DATA_EN;
    }
    if (savedSession) {
      const p = Number(savedSession.page);
      if (Number.isInteger(p) && p >= 1 && p <= TOTAL) state.page = p;
      if (savedSession.viewMode === "magazine" || savedSession.viewMode === "scan") state.viewMode = savedSession.viewMode;
      const portraitPhone = window.matchMedia && window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
      if (!portraitPhone && (savedSession.mode === "single" || savedSession.mode === "double")) state.mode = savedSession.mode;
    }
  } catch {}

  // DOM Elements
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBody: document.getElementById("sidebarBody"),
    btnToggleSidebar: document.getElementById("btnToggleSidebar"),
    btnToggleLang: document.getElementById("btnToggleLang"),
    btnCloseSidebar: document.getElementById("btnCloseSidebar"),
    btnViewMagazine: document.getElementById("btnViewMagazine"),
    btnViewScan: document.getElementById("btnViewScan"),
    btnExpandText: document.getElementById("btnExpandText"),
    btnToggleSettings: document.getElementById("btnToggleSettings"),
    settingsDrawer: document.getElementById("settingsDrawer"),
    btnToggleTextPanel: document.getElementById("btnToggleTextPanel"),
    btnCloseTextPanel: document.getElementById("btnCloseTextPanel"),
    btnBedtimePreset: document.getElementById("btnBedtimePreset"),
    textPanel: document.getElementById("textPanel"),
    textPanelBody: document.getElementById("textPanelBody"),
    btnTextSmaller: document.getElementById("btnTextSmaller"),
    btnTextLarger: document.getElementById("btnTextLarger"),
    btnFontSmaller: document.getElementById("btnFontSmaller"),
    btnFontLarger: document.getElementById("btnFontLarger"),
    fontSizeLabel: document.getElementById("fontSizeLabel"),
    tabToc: document.getElementById("tabToc"),
    tabThumbs: document.getElementById("tabThumbs"),
    tabSearch: document.getElementById("tabSearch"),
    btnFirst: document.getElementById("btnFirst"),
    btnReturnToc: document.getElementById("btnReturnToc"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    btnLast: document.getElementById("btnLast"),
    btnSideFirst: document.getElementById("btnSideFirst"),
    btnSideLast: document.getElementById("btnSideLast"),
    inputPage: document.getElementById("inputPage"),
    btnGoPage: document.getElementById("btnGoPage"),
    pageLabel: document.getElementById("pageLabel"),
    btnModeSingle: document.getElementById("btnModeSingle"),
    btnModeDouble: document.getElementById("btnModeDouble"),
    btnZoomOut: document.getElementById("btnZoomOut"),
    btnZoomIn: document.getElementById("btnZoomIn"),
    btnZoom100: document.getElementById("btnZoom100"),
    btnFitWidth: document.getElementById("btnFitWidth"),
    btnFitPage: document.getElementById("btnFitPage"),
    zoomLabel: document.getElementById("zoomLabel"),
    btnPanMode: document.getElementById("btnPanMode"),
    btnSelectMode: document.getElementById("btnSelectMode"),
    chkEnhanced: document.getElementById("chkEnhanced"),
    inputSearch: document.getElementById("inputSearch"),
    btnSearch: document.getElementById("btnSearch"),
    voiceSelect: document.getElementById("voiceSelect"),
    btnSpeak: document.getElementById("btnSpeak"),
    btnFastForward: document.getElementById("btnFastForward"),
    btnPrevPara: document.getElementById("btnPrevPara"),
    btnNextPara: document.getElementById("btnNextPara"),
    btnPause: document.getElementById("btnPause"),
    btnStop: document.getElementById("btnStop"),
    rateSlider: document.getElementById("rateSlider"),
    rateLabel: document.getElementById("rateLabel"),
    pitchSlider: document.getElementById("pitchSlider"),
    pitchLabel: document.getElementById("pitchLabel"),
    pauseBetweenSelect: document.getElementById("pauseBetweenSelect"),
    sleepTimerSelect: document.getElementById("sleepTimerSelect"),
    chkPronounce: document.getElementById("chkPronounce"),
    chkAuthorVoice: document.getElementById("chkAuthorVoice"),
    chkNeuralVoice: document.getElementById("chkNeuralVoice"),
    chkFlipSfx: document.getElementById("chkFlipSfx"),
    btnLoadCustomAudio: document.getElementById("btnLoadCustomAudio"),
    inputCustomAudio: document.getElementById("inputCustomAudio"),
    statusBanner: document.getElementById("statusBanner"),
    statusBannerText: document.getElementById("statusBannerText"),
    btnCloseBanner: document.getElementById("btnCloseBanner"),
    tapToast: document.getElementById("tapToast"),
    viewport: document.getElementById("readerViewport"),
    stage: document.getElementById("bookStage"),
    spread: document.getElementById("bookSpread"),
    footerMsg: document.getElementById("footerMsg"),
    footerTts: document.getElementById("footerTts"),
    lightbox: document.getElementById("imgLightbox"),
    lightboxBody: document.getElementById("lightboxBody"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    btnLbZoomOut: document.getElementById("btnLbZoomOut"),
    lbZoomLabel: document.getElementById("lbZoomLabel"),
    btnLbZoomIn: document.getElementById("btnLbZoomIn"),
    btnLbFit: document.getElementById("btnLbFit"),
    btnCloseLightbox: document.getElementById("btnCloseLightbox"),
    btnLbFullscreen: document.getElementById("btnLbFullscreen"),
  };

  function showBanner(msg, isError) {
    el.statusBannerText.textContent = msg;
    el.statusBanner.classList.toggle("error", !!isError);
    el.statusBanner.classList.add("visible");
  }

  function hideBanner() {
    el.banner.classList.remove("show", "error");
  }

  function applyLanguageUI() {
    const en = isEn();
    document.documentElement.lang = en ? "en" : "zh-Hant-TW";
    document.body.classList.toggle("lang-en", en);
    document.title = en
      ? "Atlas of Fossil Sea Urchins Donated by Dr. Huang Dayi — Bilingual Interactive E-Book"
      : "黃大一博士捐贈海膽化石圖冊 — 雜誌書本版與自然語音電子書";
    if (el.btnToggleLang) {
      el.btnToggleLang.textContent = en ? "🌐 中文" : "🌐 EN";
      el.btnToggleLang.classList.toggle("is-en", en);
      el.btnToggleLang.title = en ? "Switch back to Traditional Chinese" : "一鍵切換繁體中文／English 雙語介面與語音";
    }
    const setTxt = (sel, zh, enT) => {
      const node = document.querySelector(sel);
      if (node) node.textContent = en ? enT : zh;
    };
    const setTitle = (sel, zh, enT) => {
      const node = document.querySelector(sel);
      if (node) node.title = en ? enT : zh;
    };
    const setAttr = (sel, attr, zh, enT) => {
      const node = document.querySelector(sel);
      if (node) node.setAttribute(attr, en ? enT : zh);
    };
    setTxt("#btnCloseBanner", "關閉", "Close");
    setTxt(".sidebar-header > span", "目錄 · 縮圖 · 全文搜尋", "Contents · Thumbs · Search");
    setTitle("#btnCloseSidebar", "關閉目錄抽屜", "Close sidebar");
    setTxt("#tabToc", "目錄", "Contents");
    setTxt("#tabThumbs", "縮圖 (100)", "Pages (100)");
    setTxt("#tabSearch", "搜尋結果", "Search");
    setTitle("#btnPrev", "上一頁（方向鍵 ←）", "Previous page (←)");
    setAttr("#btnPrev", "aria-label", "上一頁", "Previous page");
    setTitle("#btnSideFirst", "回到封面（首頁）", "Go to Cover");
    setTitle("#btnNext", "下一頁（方向鍵 →）", "Next page (→)");
    setAttr("#btnNext", "aria-label", "下一頁", "Next page");
    setTitle("#btnSideLast", "跳至封底（末頁）", "Go to Back Cover");
    setTxt(".text-panel-header > span", "純文字段落索引", "Plain-Text Index");
    setTxt("#btnViewMagazine", "📖 雜誌版", "📖 Magazine");
    setTxt("#btnViewScan", "🖼️ 原稿", "🖼️ Scan");
    setTxt("#btnExpandText", "📄 展開全文", "📄 Full Text");
    setTxt("#btnBedtimePreset", "🌙 夜間", "🌙 Night");
    setTxt("#btnFitWidth", "符合頁寬", "Fit Width");
    setTxt("#btnToggleTextPanel", "📖 側欄文字", "📖 Text Panel");
    setTxt("#btnSelectMode", "選取文字", "Select");
    setTxt("#btnPanMode", "拖曳平移", "Pan");
    setTxt("#btnLoadCustomAudio", "📂 載入個人錄音", "📂 Load Audio");
    setTxt("#btnToggleSidebar", "📑 目錄", "📑 Contents");
    setTxt("#btnBackHome", "🏠 回首頁", "🏠 Home");
    setTitle("#btnBackHome", "返回《台灣古海膽》網站首頁", "Back to Atlas home");
    setTxt("#btnModeSingle", "單頁", "Single");
    setTxt("#btnModeDouble", "雙頁", "Spread");
    setTxt("#btnFirst", "⏮ 首頁", "⏮ First");
    updateBookmark();
    setTxt("#btnReturnToc", "回到目錄", "Contents");
    setTxt("#btnGoPage", "跳頁", "Go");
    setTxt("#btnLast", "末頁 ⏭", "Last ⏭");
    setTxt("#btnFitPage", "整頁", "Fit Page");
    setAttr("#inputSearch", "placeholder", "搜尋學名 / WSJE / 中文...", "Search / WSJE...");
    setTxt("#btnSearch", "搜尋", "Search");
    setTitle("#btnPrevPara", "上一段", "Previous paragraph");
    setTitle("#btnNextPara", "下一段", "Next paragraph");
    setTitle("#btnPause", "暫停／繼續", "Pause / Resume");
    setTitle("#btnStop", "停止", "Stop");
    setTitle("#btnToggleSettings", "展開閱讀模式、夜間護眼、字級與更多設定", "Reader settings");
    setTxt("#btnLbFit", "符合視窗", "Fit");
    setTxt("#btnCloseLightbox", "✕ 關閉", "✕ Close");
    const chkMap = [
      ["#chkNeuralVoice", " 🗣️ 廣播女聲", " 🗣️ Voiceover"],
      ["#chkFlipSfx", " 🔊 翻頁音效", " 🔊 Page Flip"],
      ["#chkPronounce", " 術語校正", " Term Fix"],
      ["#chkEnhanced", " 掃描強化", " Enhance"],
    ];
    for (const [sel, zh, enT] of chkMap) {
      const inp = document.querySelector(sel);
      if (inp && inp.nextSibling && inp.nextSibling.nodeType === 3) {
        inp.nextSibling.nodeValue = en ? enT : zh;
      }
    }
    const labelMap = [
      ["#btnFontSmaller", "字級", "Size"],
      ["#rateSlider", "語速", "Speed"],
      ["#pauseBetweenSelect", "段間停頓", "Pause"],
      ["#sleepTimerSelect", "睡眠定時", "Sleep"],
      ["#pitchSlider", "音調", "Pitch"],
    ];
    for (const [sel, zh, enT] of labelMap) {
      const node = document.querySelector(sel);
      const lbl = node && node.closest("label");
      if (lbl && lbl.firstChild && lbl.firstChild.nodeType === 3) {
        lbl.firstChild.nodeValue = en ? `
          ${enT}
          ` : `
          ${zh}
          `;
      }
    }
    if (el.pauseBetweenSelect) {
      const opts = en ? ["0.6 s (Smooth)", "1.0 s (Natural)", "1.5 s (Relaxed)", "2.2 s (Slow)"] : ["0.6 秒（流暢）", "1.0 秒（自然）", "1.5 秒（舒緩）", "2.2 秒（慢讀）"];
      Array.from(el.pauseBetweenSelect.options).forEach((o, i) => { if (opts[i]) o.textContent = opts[i]; });
    }
    if (el.sleepTimerSelect) {
      const opts = en ? ["Off", "15 min", "30 min", "45 min", "60 min"] : ["關閉", "15 分鐘", "30 分鐘", "45 分鐘", "60 分鐘"];
      Array.from(el.sleepTimerSelect.options).forEach((o, i) => { if (opts[i]) o.textContent = opts[i]; });
    }
    if (el.footerTts && !state.tts.speaking) {
      el.footerTts.textContent = en ? "Audio ready" : "語音就緒";
    }
  }

  function setLanguage(nextLang) {
    if (nextLang === "en" && !DATA_EN) {
      showBanner("英文資料未載入，請重新整理網頁。", true);
      return;
    }
    const target = nextLang === "en" ? "en" : "zh";
    if (state.lang === target && DATA === (target === "en" ? DATA_EN : DATA_ZH)) return;
    stopSpeech();
    state.lang = target;
    if (target === "en") {
      state.viewMode = "magazine";
      setTextPanelOpen(false);
    }
    state.tts.userSelectedVoice = false;
    DATA = target === "en" ? DATA_EN : DATA_ZH;
    try {
      window.sessionStorage.setItem("urchinAtlasLang", target);
      window.localStorage.setItem("urchinAtlasLang", target);
    } catch {}
    saveEbookSession({ lang: target });
    applyLanguageUI();
    updateDockToggle();
    renderSidebar();
    renderSpread();
    try {
      populateVoices();
    } catch (err) {
      console.warn("Voice selection unavailable", err);
    }
    requestAnimationFrame(() => { renderSpread(); });
    showTapToast(target === "en" ? "🌐 Switched to English" : "🌐 已切換為繁體中文");
  }

  function showTapToast(msg) {
    if (!el.tapToast) return;
    el.tapToast.textContent = msg;
    el.tapToast.hidden = false;
    if (state.toastTimerId) clearTimeout(state.toastTimerId);
    state.toastTimerId = setTimeout(() => {
      el.tapToast.hidden = true;
    }, 1800);
  }

  function setFooterMsg(msg) {
    el.footerMsg.textContent = msg;
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightQueryHtml(text) {
    const q = state.searchQuery.trim();
    const safe = escapeHtml(text);
    if (!q) return safe;
    return safe.replace(new RegExp(escapeRegExp(escapeHtml(q)), "gi"), (m) => `<mark>${m}</mark>`);
  }

  let lbZoom = 0; // 0 = fit-to-window; 0.6..4.0 = custom zoom relative to natural/base width
  let lbBaseW = 0;
  let lbPanActive = false;
  let lbPanStart = null;

  function applyLightboxZoom(nextZoom) {
    if (!el.lightboxImg || !el.lightboxBody) return;
    if (!nextZoom || nextZoom <= 0) {
      lbZoom = 0;
      el.lightboxBody.classList.remove("lb-zoomed", "lb-panning");
      el.lightboxImg.style.width = "";
      el.lightboxImg.style.height = "";
      if (el.lbZoomLabel) el.lbZoomLabel.textContent = "100%";
      requestAnimationFrame(() => {
        if (!el.lightbox.hidden && el.lightboxImg.clientWidth > 40) {
          lbBaseW = el.lightboxImg.clientWidth;
        }
      });
      return;
    }
    if (!lbBaseW || lbBaseW < 40) {
      lbBaseW = el.lightboxImg.clientWidth || Math.round(window.innerWidth * 0.72);
    }
    lbZoom = Math.max(0.6, Math.min(4.0, nextZoom));
    el.lightboxBody.classList.add("lb-zoomed");
    el.lightboxImg.style.width = `${Math.round(lbBaseW * lbZoom)}px`;
    el.lightboxImg.style.height = "auto";
    if (el.lbZoomLabel) el.lbZoomLabel.textContent = `${Math.round(lbZoom * 100)}%`;
  }

  function openLightbox(src, caption) {
    if (!src) return;
    lbZoom = 0;
    lbBaseW = 0;
    el.lightboxBody.classList.remove("lb-zoomed", "lb-panning");
    el.lightboxImg.style.width = "";
    el.lightboxImg.style.height = "";
    el.lightboxImg.onload = () => {
      if (lbZoom === 0 && el.lightboxImg.clientWidth > 40) {
        lbBaseW = el.lightboxImg.clientWidth;
      }
    };
    el.lightboxImg.src = versionedAssetUrl(src);
    el.lightboxCaption.textContent = caption || (isEn() ? "Plate Zoom View" : "圖版放大檢視");
    if (el.lbZoomLabel) el.lbZoomLabel.textContent = "100%";
    el.lightbox.hidden = false;
  }

  function closeLightbox() {
    lbZoom = 0;
    lbBaseW = 0;
    lbPanActive = false;
    el.lightbox.hidden = true;
    el.lightboxBody.classList.remove("lb-zoomed", "lb-panning");
    el.lightboxImg.style.width = "";
    el.lightboxImg.removeAttribute("src");
  }

  // Offline Realistic Page-Flip Sound Effect
  let flipAudioBase = null;
  function getFlipAudio() {
    if (!flipAudioBase) {
      flipAudioBase = new Audio("audio/page_flip.mp3");
      flipAudioBase.preload = "auto";
    }
    return flipAudioBase;
  }
  getFlipAudio();

  function formatCleanBookPage(pno) {
    const pg = Math.max(1, Math.min(TOTAL, Math.round(Number(pno) || 1)));
    const bp = (DATA.pages[pg - 1]?.edited?.book_page_label) || String(pg);
    if (isEn()) {
      if (pg === 1) return "Cover";
      if (pg >= 2 && pg <= 15) return String(bp);
      if (pg >= 16 && pg <= 99) return `p. ${bp}`;
      if (pg === 100) return "Back Cover";
      return `p. ${pg}`;
    }
    if (pg === 1) return "封面";
    if (pg >= 2 && pg <= 15) return String(bp);
    if (pg >= 16 && pg <= 99) return `第 ${bp} 頁`;
    if (pg === 100) return "封底";
    return `第 ${pg} 頁`;
  }

  function playPageFlipSound() {
    if (!state.flipSfxEnabled) return;
    state.flipSfxCount += 1;
    state.lastFlipSfxAt = Date.now();
    try {
      const base = getFlipAudio();
      const sfx = base.cloneNode(true);
      sfx.volume = 0.56;
      const p = sfx.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }

  function getActiveSpeakingPage() {
    if (!state.tts.speaking) return null;
    const cur = state.tts.paragraphs[state.tts.paraIndex];
    return state.tts.activePage || (cur && cur.page) || null;
  }

  function syncPlayButtonsUI() {
    const isPlayingNow = state.tts.speaking && !state.tts.paused;
    const activePg = getActiveSpeakingPage();
    if (el.btnSpeak) {
      el.btnSpeak.textContent = isPlayingNow ? "⏸" : "▶";
      el.btnSpeak.classList.toggle("active", isPlayingNow);
      el.btnSpeak.title = isEn()
        ? (state.tts.speaking ? (state.tts.paused ? "Resume narration" : "Pause narration") : "Play page narration")
        : (state.tts.speaking ? (state.tts.paused ? "繼續朗讀" : "暫停朗讀") : "播放本頁朗讀");
    }
    if (el.btnFastForward) {
      el.btnFastForward.classList.toggle("active", state.tts.fastReadHeld);
      el.btnFastForward.setAttribute("aria-pressed", state.tts.fastReadHeld ? "true" : "false");
    }
    if (el.btnPause) {
      el.btnPause.textContent = state.tts.paused ? "▶" : "⏸";
    }
    document.querySelectorAll(".mag-banner-btn").forEach((btn) => {
      const bPg = Number(btn.dataset.page || 0);
      const thisActive = isPlayingNow && activePg === bPg;
      btn.textContent = thisActive ? "⏸" : "▶";
      btn.classList.toggle("playing", thisActive);
      btn.title = isEn()
        ? (state.tts.speaking && activePg === bPg ? "Click to pause / resume" : `Play page ${bPg}`)
        : (state.tts.speaking && activePg === bPg ? "按一下暫停／繼續" : `播放第 ${bPg} 頁`);
    });
    document.querySelectorAll(".mag-cover-play-btn").forEach((btn) => {
      const thisActive = isPlayingNow && activePg === 1;
      btn.textContent = isEn() ? (thisActive ? "⏸ Pause" : "▶ Listen") : (thisActive ? "⏸ 暫停" : "▶ 播放");
      btn.classList.toggle("active", thisActive);
    });
    syncAbToggleUI();
  }

  function syncAbToggleUI() {
    if (el.chkAuthorVoice) el.chkAuthorVoice.checked = state.tts.useAuthorVoice;
    const btnA = document.getElementById("btnP05ModeA");
    const btnB = document.getElementById("btnP05ModeB");
    const isA = state.tts.useAuthorVoice;
    if (btnA) {
      btnA.classList.toggle("active", isA);
      btnA.textContent = isA ? "✓ A版：自然口語" : "A版：自然口語";
    }
    if (btnB) {
      btnB.classList.toggle("active", !isA);
      btnB.textContent = !isA ? "✓ B版：全書女聲" : "B版：全書女聲";
    }
  }

  function setAuthorVoiceMode(enabled) {
    const next = Boolean(enabled);
    if (state.tts.useAuthorVoice === next) {
      syncAbToggleUI();
      return;
    }
    state.tts.useAuthorVoice = next;
    syncAbToggleUI();
    showTapToast(next ? "已切換為 A 版：自然口語推薦序" : "已切換為 B 版：全書成熟女聲推薦序");
    if (state.tts.speaking && getActiveSpeakingPage() === 5) {
      speakFromParagraph(state.tts.paraIndex || 0);
    }
  }

  function formatLocalityNoWrapHtml(text) {
    const compact = String(text || "").replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1–$2");
    const tokens = compact.split(/(?<=[、，,])/).filter(Boolean);
    if (tokens.length === 0) return highlightQueryHtml(compact);
    return tokens.map((tok, i) => {
      const prefix = i === 0 ? (isEn() ? "<b>Locality: </b>" : "<b>化石產地：</b>") : "";
      return `<span class="meta-chunk-nowrap">${prefix}${highlightQueryHtml(tok)}</span>`;
    }).join("");
  }

  function formatScientificIndexNameHtml(raw) {
    const s = String(raw || "").trim();
    const mEn = s.match(/^([A-Z][a-z]+(?:\s+(?!sp\.)[a-z]+)?)(.*)$/);
    if (mEn) {
      const [, taxon, rest] = mEn;
      if (taxon === "Irregularia" || taxon.endsWith("idae")) {
        return highlightQueryHtml(s);
      }
      return `<i>${highlightQueryHtml(taxon)}</i>${highlightQueryHtml(rest)}`;
    }
    const m = s.match(/^([\u4e00-\u9fff()（）\s]+?)\s+([A-Z][a-z]+(?:\s+(?!sp\.)[a-z]+)?)(.*)$/);
    if (!m) return highlightQueryHtml(s);
    const [, cn, taxon, rest] = m;
    if (taxon === "Irregularia" || taxon.endsWith("idae")) {
      return highlightQueryHtml(s);
    }
    return `${highlightQueryHtml(cn)} <i>${highlightQueryHtml(taxon)}</i>${highlightQueryHtml(rest)}`;
  }

  // Spread helpers: [1], [2,3], [4,5], ..., [98,99], [100] (back cover standalone)
  function getSpreadPages(pno, mode) {
    if (mode === "single") return [pno];
    if (pno <= 1) return [1];
    const hasBackCover = Boolean(DATA.pages[TOTAL - 1]?.edited?.is_back_cover);
    if (hasBackCover && pno >= TOTAL) return [TOTAL];
    const maxInterior = hasBackCover ? TOTAL - 1 : TOTAL;
    const left = pno % 2 === 0 ? pno : pno - 1;
    const right = left + 1 <= maxInterior ? left + 1 : null;
    return right ? [left, right] : [left];
  }

  function getImageSrc(pno) {
    const pad = String(pno).padStart(3, "0");
    if (state.useEnhanced && ENHANCED_SET.has(pno)) {
      return versionedAssetUrl(`pages_enhanced/page_${pad}.jpg`);
    }
    return versionedAssetUrl(`pages/page_${pad}.jpg`);
  }

  function computeFitPageZoom(pagesInSpread) {
    // Viewport reserves 128px horizontally for outer < > page arrows (64px each side) & 24px vertically
    const vw = Math.max(260, el.viewport.clientWidth - (window.innerWidth <= 700 ? 12 : 134));
    const vh = Math.max(180, el.viewport.clientHeight - (window.innerWidth <= 700 ? 66 : 24));
    const ptToPx = 96 / 72;
    let totalW = 0;
    let maxH = 0;
    for (const pno of pagesInSpread) {
      const p = DATA.pages[pno - 1];
      totalW += p.width_pt * ptToPx;
      maxH = Math.max(maxH, p.height_pt * ptToPx);
    }
    return Math.max(0.30, Math.min(3.2, Math.min(vw / totalW, vh / maxH)));
  }

  function computeZoomForMode(pagesInSpread) {
    const vw = Math.max(260, el.viewport.clientWidth - (window.innerWidth <= 700 ? 12 : 134));
    const ptToPx = 96 / 72;
    let totalW = 0;
    for (const pno of pagesInSpread) {
      const p = DATA.pages[pno - 1];
      totalW += p.width_pt * ptToPx;
    }
    if (state.zoomMode === "fitWidth") {
      return Math.max(0.30, Math.min(3.2, vw / totalW));
    }
    if (state.zoomMode === "fitPage") {
      return computeFitPageZoom(pagesInSpread);
    }
    return state.zoom;
  }

  // Distinct Horizontal Rectangular Topic Banners per section
  function getTopicBannerInfo(pno, ed) {
    if (isEn()) {
      if (pno === 1) return { cls: "banner-toc", label: "Cover · Atlas of Fossil Sea Urchins" };
      if (pno >= 2 && pno <= 4) return { cls: "banner-toc", label: "Table of Contents" };
      if (pno === 5) return { cls: "banner-preface", label: "" };
      if (pno >= 6 && pno <= 15) return { cls: "banner-intro", label: `Introduction · ${ed.section || "Research & Evolution"}` };
      if (pno >= 16 && pno <= 25) return { cls: "banner-regular", label: "Regular Echinoids · Regularia" };
      if (pno >= 26 && pno <= 60) return { cls: "banner-irregular", label: "Irregular Echinoids · Irregularia" };
      if (pno >= 61 && pno <= 90) return { cls: "banner-sanddollar", label: "Sand Dollars · Clypeasteroida" };
      if (pno === 91) return { cls: "banner-appendix", label: "Other Echinoid Fossils · Fragments & Spines" };
      if (ed && ed.is_back_cover) return { cls: "banner-toc", label: "Back Cover · Atlas of Fossil Sea Urchins" };
      if (pno >= 92 && pno <= 96) return { cls: "banner-appendix", label: "Appendix · Echinoid Glossary" };
      if (pno === 97 || pno === 98) return { cls: "banner-appendix", label: "Appendix · Scientific Name Index" };
      return { cls: "banner-appendix", label: "Appendix · Further Reading" };
    }
    if (pno === 1) return { cls: "banner-toc", label: "典藏封面 · 黃大一博士捐贈海膽化石圖冊" };
    if (pno >= 2 && pno <= 4) return { cls: "banner-toc", label: "全書目錄總覽" };
    if (pno === 5) return { cls: "banner-preface", label: "" };
    if (pno >= 6 && pno <= 15) return { cls: "banner-intro", label: `導論專題 · ${ed.section || "海膽研究與演化"}` };
    if (pno >= 16 && pno <= 25) return { cls: "banner-regular", label: "正形海膽標本誌 · Regularia" };
    if (pno >= 26 && pno <= 60) return { cls: "banner-irregular", label: "歪形海膽標本誌 · Irregularia" };
    if (pno >= 61 && pno <= 90) return { cls: "banner-sanddollar", label: "沙錢海膽標本誌 · Clypeasteroida" };
    if (pno === 91) return { cls: "banner-appendix", label: "其它海膽化石標本 · 碎片與棘刺" };
    if (ed && ed.is_back_cover) return { cls: "banner-toc", label: "圖冊封底 · 黃大一博士捐贈海膽化石圖冊" };
    if (pno >= 92 && pno <= 96) return { cls: "banner-appendix", label: "附錄 · 海膽專有名詞辭典" };
    if (pno === 97 || pno === 98) return { cls: "banner-appendix", label: "附錄 · 學名" };
    return { cls: "banner-appendix", label: "附錄 · 延伸閱讀" };
  }

  // Build paragraph list for current spread
  function collectSpreadParagraphs(pages) {
    const list = [];
    for (const pno of pages) {
      const pdata = DATA.pages[pno - 1];
      const ed = pdata.edited;
      const vKind = (ed && ed.voice_kind) || "neural";
      if (ed && Array.isArray(ed.paragraphs)) {
        if (ed.heading && pno !== 5) {
          const introText = ed.subheading ? `${ed.heading}。${ed.subheading}` : ed.heading;
          list.push({
            uid: `p${pno}_head`,
            page: pno,
            label: isEn() ? `Page ${pno} Title` : `第 ${pno} 頁標題`,
            displayText: introText,
            speakText: introText,
            audio: ed.heading_audio || "",
            revised: isEn() && pno === 7,
            voiceKind: vKind,
            isHeaderCard: true,
          });
        }
        ed.paragraphs.forEach((pr, idx) => {
          const body = (pr.text || "").trim();
          if (!body || pr.is_signoff) return;
          const lbl = (pr.label || "").trim();
          const speakStr = lbl && !body.startsWith(lbl) ? `${lbl}：${body}` : body;
          list.push({
            uid: `p${pno}_para_${idx}`,
            page: pno,
            label: lbl,
            displayText: body,
            speakText: speakStr,
            audio: pr.audio || "",
            revised: !!pr.revised,
            audioFemale: pr.audio_female || "",
            voiceKind: vKind,
            isHeaderCard: false,
            indent: Boolean(pr.indent),
            isSignoff: Boolean(pr.is_signoff),
          });
        });
        if (Array.isArray(ed.figures)) {
          ed.figures.forEach((fig, fIdx) => {
            const figureItems = makeFigureNarrationItems(pno, fig, fIdx, vKind);
            figureItems.forEach((item) => {
              // A *_head.mp3 is already used by this page's heading. Keep it
              // out of whole-page playback, but include its text in figure-only playback.
              if (item.isFigureCaption && fig.caption_audio && fig.caption_audio.endsWith("_head.mp3")) return;
              list.push(item);
            });
          });
        }
      } else if (pdata.reading_text && pdata.reading_text.trim()) {
        list.push({
          uid: `p${pno}_raw`,
          page: pno,
          label: isEn() ? `Page ${pno}` : `第 ${pno} 頁`,
          displayText: pdata.reading_text.trim(),
          speakText: pdata.reading_text.trim(),
          audio: "",
          voiceKind: "web",
          isHeaderCard: false,
        });
      }
    }
    return list;
  }

  function makeFigureNarrationItems(pno, fig, fIdx, voiceKind = "neural") {
    if (!fig) return [];
    const items = [];
    const caption = String(fig.caption || (isEn() ? `Figure p. ${pno}` : `第 ${pno} 頁圖解`)).trim();
    if (caption) {
      items.push({
        uid: `p${pno}_cap_${fIdx}`,
        page: pno,
        label: isEn() ? "Figure caption" : "圖說",
        displayText: caption,
        speakText: caption,
        audio: fig.caption_audio && !fig.caption_audio.endsWith("_head.mp3") ? fig.caption_audio : "",
        voiceKind,
        isHeaderCard: false,
        indent: false,
        isCaptionItem: true,
        isFigureCaption: true,
      });
    }
    const labelText = getFigureLabelText(pno);
    if (labelText) {
      items.push({
        uid: `p${pno}_labels_${fIdx}`,
        page: pno,
        label: isEn() ? "Diagram labels" : "圖解構造標籤",
        displayText: labelText,
        speakText: labelText,
        audio: "",
        voiceKind: "web",
        isHeaderCard: false,
        indent: false,
        isCaptionItem: true,
        isFigureLabels: true,
      });
    }
    return items;
  }

  // Tap specific paragraph/row -> ALWAYS jump and speak right from THAT paragraph
  // (tapping the active paragraph or blank whitespace toggles Pause/Resume)
  function startSpeechQueue(pno, sourceItems, startUid = null) {
    const pageItems = (sourceItems || []).filter((item) => item.page === pno);
    stopSpeech();
    if (!pageItems.length) {
      el.footerTts.textContent = isEn() ? "No readable text on this page" : "本頁無可朗讀文字";
      return;
    }
    state.tts.paragraphs = pageItems.slice();
    state.tts.activePage = pno;
    const startIndex = startUid ? pageItems.findIndex((item) => item.uid === startUid) : 0;
    speakFromParagraph(startIndex >= 0 ? startIndex : 0);
  }

  function handleFigureNarration(pno, fig, fIdx) {
    const figureItems = makeFigureNarrationItems(pno, fig, fIdx);
    startSpeechQueue(pno, figureItems, figureItems[0]?.uid || null);
  }

  function handlePageCenterInteraction(pno, specificParaRef) {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) return;

    const sourceItems = state.tts.spreadParagraphs || state.tts.paragraphs || [];
    const sourceItem = typeof specificParaRef === "string"
      ? sourceItems.find((item) => item.uid === specificParaRef)
      : (typeof specificParaRef === "number" && specificParaRef >= 0 ? sourceItems[specificParaRef] : null);
    if (sourceItem) {
      const sameItemIsActive = state.tts.speaking
        && state.tts.activePage === pno
        && state.tts.paragraphs[state.tts.paraIndex]?.uid === sourceItem.uid;
      if (sameItemIsActive) {
        togglePauseSpeech();
        showTapToast(isEn() ? (state.tts.paused ? "⏸ Paused (click again to resume)" : "▶ Resuming narration") : (state.tts.paused ? "⏸ 已暫停朗讀（再點一下即可繼續）" : "▶ 繼續朗讀"));
      } else {
        startSpeechQueue(pno, sourceItems, sourceItem.uid);
      }
      return;
    }

    if (state.tts.speaking) {
      const activePg = getActiveSpeakingPage();
      const pageHasText = sourceItems.some((item) => item.page === pno);
      if (activePg !== pno && pageHasText) {
        startSpeechQueue(pno, sourceItems);
        return;
      }
      togglePauseSpeech();
      showTapToast(isEn() ? (state.tts.paused ? "⏸ Paused (click blank area to resume)" : "▶ Resuming narration") : (state.tts.paused ? "⏸ 已暫停朗讀（再點頁面空白處即可繼續）" : "▶ 繼續朗讀"));
      return;
    }
    speakPage(pno);
  }

  // =========================================================
  // View Mode 1: Clean Editorial Magazine Book Page
  // =========================================================
  function renderParagraphCards(container, pno, pageParas, spreadParas) {
    let recommendationLinkAdded = false;
    for (const item of pageParas) {
      if (item.isSignoff || item.isCaptionItem) continue;
      const card = document.createElement("article");
      card.className = "mag-para-block";
      card.dataset.uid = item.uid;
      card.title = isEn() ? "Click to read from this paragraph; click again to pause/resume" : "點一下從此段開始朗讀；再點同一段即暫停／繼續";

      if (item.label) {
        const h4 = document.createElement("h4");
        h4.className = "mag-para-heading";
        h4.innerHTML = `<span>◆</span><span>${escapeHtml(item.label)}</span>`;
        card.appendChild(h4);
      }
      const pEl = document.createElement("p");
      pEl.className = "mag-para-body" + (item.indent ? " indent-2em" : "");
      const rendered = highlightQueryHtml(item.displayText);
      pEl.innerHTML = pno === 99 ? rendered.replace(/\n/g, "<br />") : rendered;

      // Recommendation page (p.5): link only the first visible "黃大一".
      // Stop propagation so the paragraph's narration click handler is not triggered.
      if (pno === 5 && !recommendationLinkAdded) {
        const walker = document.createTreeWalker(pEl, NodeFilter.SHOW_TEXT);
        let textNode;
        while ((textNode = walker.nextNode())) {
          const person = isEn() ? "Huang Dayi" : "黃大一";
          const at = textNode.nodeValue.indexOf(person);
          if (at < 0) continue;
          const before = textNode.nodeValue.slice(0, at);
          const after = textNode.nodeValue.slice(at + person.length);
          const link = document.createElement("a");
          link.className = "recommendation-wiki-link";
          link.href = "https://zh.wikipedia.org/zh-tw/%E9%BB%83%E5%A4%A7%E4%B8%80";
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = person;
          link.title = isEn() ? "Huang Dayi on Wikipedia (in Chinese)" : "在新分頁開啟維基百科：黃大一";
          link.addEventListener("click", (ev) => { ev.stopPropagation(); saveEbookSession(); });
          const fragment = document.createDocumentFragment();
          if (before) fragment.appendChild(document.createTextNode(before));
          fragment.appendChild(link);
          if (after) fragment.appendChild(document.createTextNode(after));
          textNode.parentNode.replaceChild(fragment, textNode);
          recommendationLinkAdded = true;
          break;
        }
      }
      card.appendChild(pEl);

      card.addEventListener("click", (ev) => {
        ev.stopPropagation();
        handlePageCenterInteraction(pno, item.uid);
      });
      container.appendChild(card);
    }
  }

  function autoFitMagazinePages() {
    if (state.viewMode !== "magazine") return;
    document.querySelectorAll(".mag-scroll").forEach((body) => {
      const inner = body.querySelector(".mag-fit-inner");
      if (!inner) return;
      inner.style.transform = "";
      inner.style.width = "100%";
      inner.style.minHeight = "";
      const figs = inner.querySelectorAll(".mag-figure-frame img, .mag-cover-art, .mag-back-cover-wrap img");
      figs.forEach((im) => {
        im.style.maxHeight = "";
      });
      if (state.viewMode === "magazine" && (window.innerWidth <= 1000 || inner.querySelector(".diagram-labels[open]"))) {
        inner.style.transform = "none";
        inner.style.width = "100%";
        inner.style.minHeight = "0";
        body.style.overflowY = "auto";
        inner.querySelectorAll(".mag-figure-frame img").forEach(img => img.style.maxHeight="none");
        return;
      }
      if (state.expandFullText || state.zoomMode !== "fitPage") {
        body.style.overflowY = state.expandFullText ? "visible" : "auto";
        return;
      }
      const cs = getComputedStyle(body);
      const padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const availH = body.clientHeight - padV;
      if (availH <= 40) return;

      const pno = Number(body.closest(".page-slot")?.dataset.page || 0);

      // Case A: Front essays & core diagrams (P05, P07, P08, P09, P13, P14)
      // Maintain exact unified 12.5px font size (never CSS scale shrink) + enlarged figures + vertical scroll when tall
      if (pno >= 5 && pno <= 14) {
        if (pno === 9) {
          figs.forEach((im) => {
            im.style.maxHeight = `${Math.max(410, Math.round(availH * 0.68))}px`;
          });
        } else if (pno === 13 || pno === 14) {
          figs.forEach((im) => {
            im.style.maxHeight = `${Math.max(360, Math.round(availH * 0.58))}px`;
          });
        }
        inner.style.minHeight = "0px";
        if (inner.scrollHeight > availH - 2) {
          inner.style.minHeight = "";
          body.style.overflowY = "auto";
        } else {
          inner.style.minHeight = `${Math.floor(availH - 2)}px`;
          body.style.overflowY = "auto";
        }
        return;
      }

      // Case B: Specimen catalog & remaining pages
      const covImg = inner.querySelector(".mag-cover-art");
      if (covImg) {
        covImg.style.maxHeight = `${Math.max(280, Math.round(availH - 48))}px`;
      }
      const backImg = inner.querySelector(".mag-back-cover-wrap img");
      if (backImg) {
        backImg.style.maxHeight = `${Math.max(260, Math.round(availH - 42))}px`;
      }
      const fullPlateImg = inner.querySelector(".mag-figure-frame.plate-full img");
      if (fullPlateImg) {
        const frame = fullPlateImg.closest(".mag-figure-frame");
        let siblingsH = 0;
        Array.from(inner.children).forEach((ch) => {
          if (ch !== frame) siblingsH += ch.getBoundingClientRect().height + 10;
        });
        fullPlateImg.style.maxHeight = `${Math.max(220, Math.round(availH - siblingsH - 14))}px`;
      }

      // Measure natural unstretched content height
      inner.style.minHeight = "0px";
      const stdFigs = inner.querySelectorAll(".mag-figure-frame:not(.plate-full) img");
      if (pno >= 16 && pno <= 91 && stdFigs.length === 1 && inner.scrollHeight < availH - 20) {
        const spare = availH - 12 - inner.scrollHeight;
        const curH = stdFigs[0].getBoundingClientRect().height || 260;
        stdFigs[0].style.maxHeight = `${Math.min(540, Math.round(curH + spare))}px`;
      }
      if (inner.scrollHeight > availH - 2 && stdFigs.length > 0) {
        const excess = inner.scrollHeight - (availH - 4);
        const perFigCut = Math.ceil(excess / stdFigs.length);
        stdFigs.forEach((im) => {
          const curH = im.getBoundingClientRect().height || 240;
          const nextMax = Math.max(195, Math.round(curH - perFigCut));
          im.style.maxHeight = `${nextMax}px`;
        });
      }

      if (inner.scrollHeight <= availH - 2) {
        inner.style.minHeight = `${Math.floor(availH - 2)}px`;
        body.style.overflowY = "auto";
        return;
      }

      // Specimen pages (P16-P91) preserve exact unified 12.5px & legible photos; scroll cleanly on compact screens
      if (pno >= 16 && pno <= 91) {
        stdFigs.forEach((im) => {
          im.style.maxHeight = `${Math.max(220, Math.round(availH * 0.52))}px`;
        });
        inner.style.minHeight = "";
        body.style.overflowY = "auto";
        return;
      }

      // Dense TOC / glossary / index tables (P02-P04, P92-P99) auto-fit 1-page tables down to 0.48x
      let lo = 0.48;
      let hi = 1.0;
      let best = lo;
      for (let k = 0; k < 8; k++) {
        const mid = (lo + hi) * 0.5;
        inner.style.width = `${(100 / mid).toFixed(2)}%`;
        const hNow = inner.scrollHeight;
        if (hNow * mid <= availH - 6) {
          best = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      inner.style.width = `${(100 / best).toFixed(2)}%`;
      inner.style.minHeight = `${Math.floor((availH - 6) / best)}px`;
      inner.style.transform = `scale(${best.toFixed(4)})`;
      const actualH = inner.getBoundingClientRect().height;
      if (actualH > availH - 2) {
        best = Math.max(0.46, best * ((availH - 6) / actualH));
        inner.style.width = `${(100 / best).toFixed(2)}%`;
        inner.style.minHeight = `${Math.floor((availH - 6) / best)}px`;
        inner.style.transform = `scale(${best.toFixed(4)})`;
      }
      body.style.overflowY = "auto";
    });
  }

  function renderSpecimenHeaderBox(container, cnTitle, latinText, metaItems, onClickFn) {
    const box = document.createElement("div");
    box.className = "mag-specimen-box";
    if (onClickFn) {
      box.title = isEn() ? "Click to start narration from top of page" : "點一下從本頁開頭開始朗讀";
      box.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onClickFn();
      });
    }

    const titleRow = document.createElement("div");
    titleRow.className = "mag-specimen-title-row";
    const cnSpan = document.createElement("span");
    cnSpan.className = "mag-specimen-cn";
    cnSpan.innerHTML = highlightQueryHtml(cnTitle || "");
    titleRow.appendChild(cnSpan);
    if (latinText) {
      const latSpan = document.createElement("span");
      latSpan.className = "mag-specimen-latin";
      latSpan.innerHTML = highlightQueryHtml(latinText);
      titleRow.appendChild(latSpan);
    }
    box.appendChild(titleRow);

    if (metaItems && metaItems.length > 0) {
      const rule = document.createElement("div");
      rule.className = "mag-specimen-rule";
      box.appendChild(rule);

      const mRow = document.createElement("div");
      mRow.className = "mag-specimen-meta-line";
      mRow.innerHTML = metaItems.join("");
      box.appendChild(mRow);
    }
    container.appendChild(box);
  }

  function renderSideRibbon(magEl, ed, ribSide) {
    const rib = ed && ed.side_ribbon;
    if (!rib || !rib.top_label) return;
    const div = document.createElement("div");
    div.className = `mag-side-ribbon ${ribSide === "left" ? "pos-left" : "pos-right"}`;

    const topPart = document.createElement("div");
    topPart.className = "rib-top";
    topPart.style.background = rib.top_color || "#8aa";
    topPart.textContent = rib.top_label;
    div.appendChild(topPart);

    if (rib.sub_label) {
      const botPart = document.createElement("div");
      botPart.className = "rib-bot";
      botPart.style.background = rib.sub_color || "#cde";
      botPart.textContent = rib.sub_label;
      div.appendChild(botPart);
    }
    magEl.classList.add(ribSide === "left" ? "has-rib-left" : "has-rib-right");
    magEl.appendChild(div);
  }

  // Printed labels on the original 12th plate. Coordinates use a 555 × 850 reference.
  const fascioleKey = [
    ["環瓣帶線（周花瓣帶線），圍繞花瓣區。","Peripetalous fasciole. This band surrounds the petals.",[[34,32,64],[404,11,64],[98,322,64]]],
    ["側帶線，沿體側延伸。","Lateral fasciole. This band runs along the side of the test.",[[116,166,50],[353,144,50],[92,357,50]]],
    ["肛帶線，沿肛圍兩側向上延伸。","Anal fasciole. This band extends up either side of the periproct.",[[187,170,50],[525,147,50],[61,686,50]]],
    ["肛下帶線，位於肛圍下方。","Subanal fasciole. This band lies below the periproct.",[[261,172,64],[483,170,64],[116,839,64]]],
    ["內帶線，位於反口面的花瓣區內。","Internal fasciole. This band lies within the petal field on the aboral surface.",[[137,287,50]]],
    ["肛圍，包圍肛門的區域。","Periproct. The area around the anus.",[[101,664,34]]],
    ["緣帶線，沿殼緣延伸。","Marginal fasciole. This band runs along the edge of the test.",[[527,830,50]]]
  ];
  function mountFascioles(img) {
    const layer = document.createElement("div");
    layer.className = "fasciole-plate";
    img.replaceWith(layer);
    layer.append(img);
    const status = document.createElement("div");
    status.className = "part-description";
    layer.after(status);
    status.textContent = isEn() ? "Select a label to hear its description." : "點選圖中標籤，聆聽構造說明。";
    fascioleKey.forEach(([zh,en,boxes],i) => {
      const text = isEn() ? en : zh;
      boxes.forEach(([x,y,w],j) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "part-hit";
        btn.dataset.uid = "p12_part_"+i+"_"+j;
        btn.title = text;
        btn.setAttribute("aria-label",text);
        btn.style.left = (x-w/2)*100/555+"%";
        btn.style.top = (y-10)*100/850+"%";
        btn.style.width = w*100/555+"%";
        btn.style.height = 20*100/850+"%";
        btn.onclick = event => {
          event.stopPropagation();
          status.textContent = text;
          autoFitMagazinePages();
          startSpeechQueue(12,[{page:12,uid:btn.dataset.uid,voiceKind:"web",speakText:text,displayText:text}]);
        };
        layer.append(btn);
      });
    });
  }

  function renderFigureBlock(container, fig, modeTag, pno, spreadParas, fIdx = 0) {
    if (!fig || !fig.src) return;
    const figBox = document.createElement("figure");
    let extra = "";
    if (modeTag === "full") extra = " plate-full";
    else if (modeTag === "medium") extra = " plate-medium";
    else if (modeTag) extra = " plate-large";
    figBox.className = "mag-figure-frame" + extra;
    figBox.title = isEn() ? "Click image to zoom" : "點擊圖片可放大檢視";
    figBox.innerHTML = `<img src="${escapeHtml(versionedAssetUrl(fig.src))}" alt="${escapeHtml(fig.caption || (isEn() ? "Plate" : "圖版"))}" loading="eager" decoding="async" fetchpriority="high" />`;
    const imgEl = figBox.querySelector("img");
    if (pno === 12 && fIdx === 0) mountFascioles(imgEl);
    if (imgEl) {
      imgEl.addEventListener("load", () => {
        autoFitMagazinePages();
      });
    }
    figBox.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openLightbox(versionedAssetUrl(fig.src), fig.caption);
    });
    if (fig.show_caption && fig.caption) {
      const capEl = document.createElement("figcaption");
      capEl.className = "mag-fig-caption";
      const targetUid = fig.caption_audio && !fig.caption_audio.endsWith("_head.mp3")
        ? `p${pno}_cap_0`
        : `p${pno}_head`;
      capEl.dataset.uid = targetUid;
      capEl.title = isEn() ? "Click caption to listen" : "點擊圖說可朗讀此圖導覽";
      capEl.innerHTML = `<div class="mag-fig-caption-main">${escapeHtml(fig.caption)}</div>`
        + (fig.subnote ? `<div class="mag-fig-subnote">${escapeHtml(fig.subnote).replace(/\n/g, "<br />")}</div>` : "");
      capEl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        handleFigureNarration(pno, fig, fIdx);
      });
      figBox.appendChild(capEl);
    }
    const labelText = getFigureLabelText(pno);
    if (labelText) {
      const details = document.createElement("details");
      details.className = "diagram-labels";
      details.addEventListener("click", (ev) => ev.stopPropagation());
      const summary = document.createElement("summary");
      summary.textContent = isEn() ? "Read diagram labels" : "朗讀圖解構造標籤";
      const label = document.createElement("p");
      label.textContent = labelText;
      details.append(summary, label);
      details.addEventListener("toggle", () => {
        autoFitMagazinePages();
        if (details.open) handleFigureNarration(pno, fig, fIdx);
      });
      figBox.appendChild(details);
    }
    container.appendChild(figBox);
  }

  function buildMagazinePageSlot(pno, slotW, slotH, spreadParas, ribSide) {
    const pdata = DATA.pages[pno - 1];
    const ed = pdata.edited || {
      section: isEn() ? "Atlas Page" : "圖冊內頁",
      heading: isEn() ? `Page ${pno}` : `第 ${pno} 頁`,
      subheading: "",
      meta_line: "",
      paragraphs: [{ label: isEn() ? "Text" : "內文", text: pdata.reading_text || "" }],
    };
    const bookPgLabel = ed.book_page_label || String(pno);

    const slot = document.createElement("div");
    slot.className = "page-slot";
    slot.style.width = `${Math.round(slotW)}px`;
    if (!state.expandFullText) {
      slot.style.height = `${Math.round(slotH)}px`;
    }
    slot.dataset.page = String(pno);

    const mag = document.createElement("div");
    const isProseFull = pno === 5 || pno === 7 || pno === 8;
    mag.className = "mag-page" + (isProseFull ? " page-prose-full" : "");
    mag.style.setProperty("--mag-font-size", `${state.magFontSize}px`);

    const pageParas = spreadParas.filter((x) => x.page === pno && !x.isHeaderCard);
    const pageHeadIdx = spreadParas.findIndex((x) => x.page === pno);

    // 1. Horizontal Translucent Color-Coded Topic Bar with Play/Pause Toggle Button (+ P05 AB Switcher)
    const bannerInfo = getTopicBannerInfo(pno, ed);
    const banner = document.createElement("div");
    banner.className = `mag-section-banner ${bannerInfo.cls}`;
    const bTitle = document.createElement("span");
    bTitle.textContent = bannerInfo.label;
    banner.appendChild(bTitle);

    const bannerControls = document.createElement("div");
    bannerControls.className = "mag-banner-controls";

    const speakPageBtn = document.createElement("button");
    speakPageBtn.type = "button";
    speakPageBtn.className = "mag-banner-btn";
    speakPageBtn.dataset.page = String(pno);
    speakPageBtn.textContent = "▶";
    speakPageBtn.title = isEn() ? `Play / pause page ${pno}` : `播放／暫停第 ${pno} 頁`;
    speakPageBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const activePg = getActiveSpeakingPage();
      if (state.tts.speaking && activePg === pno) {
        togglePauseSpeech();
      } else {
        speakPage(pno);
      }
    });
    bannerControls.appendChild(speakPageBtn);
    banner.appendChild(bannerControls);
    mag.appendChild(banner);

    // Optional Vertical Two-Tone Side Taxonomy Ribbon ("側眉" on outer page margin P16-P91)
    renderSideRibbon(mag, ed, ribSide);

    // 2. Book Content Area (click anywhere blank or center -> Pause/Resume when playing, else Play!)
    const body = document.createElement("div");
    body.className = "mag-scroll";
    body.addEventListener("click", (ev) => {
      if (ev.target.closest("button, a, .mag-toc-row, .mag-index-row, .mag-figure-frame, .mag-cover-art, .mag-back-cover-wrap, .mag-qr-card, .mag-chapter-link, .mag-toc-art, .mag-sig-img")) return;
      handlePageCenterInteraction(pno, null);
    });
    const inner = document.createElement("div");
    inner.className = "mag-fit-inner";
    body.appendChild(inner);

    if (ed.is_back_cover) {
      // P100 Full-Page Back Cover + Verified Institutional Colophon below artwork
      const fig = (ed.figures && ed.figures[0]) || { src: getImageSrc(pno), caption: isEn() ? "Back Cover" : "封底" };
      const bcWrap = document.createElement("div");
      bcWrap.className = "mag-back-cover-wrap";
      const bcImg = document.createElement("img");
      bcImg.src = versionedAssetUrl(fig.src);
      bcImg.alt = fig.caption || (isEn() ? "Back Cover" : "封底");
      bcImg.title = isEn() ? "Click to zoom back cover" : "點擊放大檢視封底";
      bcImg.addEventListener("load", () => autoFitMagazinePages());
      bcImg.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openLightbox(versionedAssetUrl(fig.src), fig.caption || (isEn() ? "Back Cover — Atlas of Fossil Sea Urchins" : "《黃大一博士捐贈海膽化石圖冊》原書封底"));
      });
      bcWrap.appendChild(bcImg);
      const colophonTxt = ed.colophon || (isEn() ? "R111 Laboratory, Department of Geosciences, National Taiwan University" : "國立臺灣大學地質科學系 R111 研究室");
      const colBar = document.createElement("div");
      colBar.className = "mag-back-colophon";
      colBar.textContent = colophonTxt;
      bcWrap.appendChild(colBar);
      inner.appendChild(bcWrap);
    } else if (pno === 1) {
      // P01 Formal Enlarged Cover (Zero redundant text cards underneath)
      const wrap = document.createElement("div");
      wrap.className = "mag-cover-wrap";
      const fig = (ed.figures && ed.figures[0]) || { src: "figures/fig_p001.jpg", caption: ed.heading };
      const img = document.createElement("img");
      img.className = "mag-cover-art";
      img.src = versionedAssetUrl(fig.src);
      img.alt = ed.heading || (isEn() ? "Atlas of Fossil Sea Urchins Donated by Dr. Huang Dayi" : "黃大一博士捐贈海膽化石圖冊");
      img.title = isEn() ? "Click to zoom cover artwork" : "點擊放大封面原畫";
      img.addEventListener("load", () => autoFitMagazinePages());
      img.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openLightbox(versionedAssetUrl(fig.src), ed.heading);
      });
      wrap.appendChild(img);
      if (isEn()) {
        const title = document.createElement("h2");
        title.className = "mag-cover-title en-cover-title";
        title.textContent = ed.heading || "Atlas of Fossil Sea Urchins Donated by Dr. Huang Dayi";
        wrap.appendChild(title);
      }

      const actions = document.createElement("div");
      actions.className = "mag-cover-actions";
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "mag-btn-accent mag-cover-play-btn";
      playBtn.textContent = isEn() ? "▶ Listen" : "▶ 播放";
      playBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (state.tts.speaking && getActiveSpeakingPage() === 1) {
          togglePauseSpeech();
        } else {
          speakPage(1);
        }
      });
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "mag-btn-secondary";
      openBtn.textContent = isEn() ? "📑 Open Contents →" : "📑 翻開全書目錄 →";
      openBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        stepToPage(2, "next");
      });
      actions.appendChild(playBtn);
      actions.appendChild(openBtn);
      wrap.appendChild(actions);
      inner.appendChild(wrap);
    } else if (pno >= 2 && pno <= 4 && Array.isArray(ed.toc_rows)) {
      // P02-P04 Authentic Printed Book 2-Column TOC (Left col === 1, Right col === 2)
      if (!ed.hide_title) {
        const h2 = document.createElement("h2");
        h2.className = pno === 5 ? "mag-preface-title" : "mag-article-title";
        h2.textContent = ed.heading || (isEn() ? "Contents" : "目錄");
        inner.appendChild(h2);
        if (ed.subheading) {
          const sub = document.createElement("div");
          sub.className = "mag-article-sub";
          sub.textContent = ed.subheading;
          inner.appendChild(sub);
        }
      }

      const introRows = [];
      const colLeft = [];
      const colRight = [];
      for (const r of ed.toc_rows) {
        if (pno === 2 && r.col === 0) {
          introRows.push(r);
        } else if (r.col === 2) {
          colRight.push(r);
        } else {
          colLeft.push(r);
        }
      }

      function makeTocRowEl(r) {
        const rowEl = document.createElement("div");
        rowEl.className = `mag-toc-row lvl-${r.level || "species"}`;
        const pgTxt = r.book_pg ? String(r.book_pg) : "";
        rowEl.innerHTML = `<span>${highlightQueryHtml(r.label)}</span><span class="mag-toc-pg">${escapeHtml(pgTxt)}</span>`;
        if (r.pdf_page) {
          rowEl.title = isEn() ? `Jump to PDF page ${r.pdf_page}` : `跳往第 ${r.pdf_page} 頁`;
          rowEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            returnPoint = { page:pno, top:rowEl.closest(".mag-scroll")?.scrollTop || 0,
              index:[...rowEl.closest(".page-slot").querySelectorAll(".mag-toc-row")].indexOf(rowEl) };
            goToPage(r.pdf_page, undefined, pno);
          });
        }
        return rowEl;
      }

      if (introRows.length > 0) {
        const introBox = document.createElement("div");
        introBox.className = "mag-toc-intro";
        introRows.forEach((r) => introBox.appendChild(makeTocRowEl(r)));
        inner.appendChild(introBox);
      }

      const colsWrap = document.createElement("div");
      colsWrap.className = "mag-toc-columns";
      const leftBox = document.createElement("div");
      leftBox.className = "mag-toc-col";
      colLeft.forEach((r) => leftBox.appendChild(makeTocRowEl(r)));
      const rightBox = document.createElement("div");
      rightBox.className = "mag-toc-col";
      colRight.forEach((r) => rightBox.appendChild(makeTocRowEl(r)));
      colsWrap.appendChild(leftBox);
      colsWrap.appendChild(rightBox);
      inner.appendChild(colsWrap);

      if (pno === 4 && Array.isArray(ed.figures) && ed.figures[0]) {
        const artWrap = document.createElement("div");
        artWrap.className = "mag-toc-art";
        const artImg = document.createElement("img");
        artImg.src = versionedAssetUrl(ed.figures[0].src);
        artImg.alt = isEn() ? "Watercolor illustration of fossil sea urchin" : "古海膽水彩插圖";
        artImg.title = isEn() ? "Click to zoom (up to 400%)" : "點擊放大（滾輪可縮放至 400%）";
        artImg.addEventListener("load", () => autoFitMagazinePages());
        artImg.addEventListener("click", (ev) => {
          ev.stopPropagation();
          openLightbox(ed.figures[0].src, isEn() ? "Taiwan Fossil Sea Urchin Illustration" : "臺灣古海膽彩繪插圖");
        });
        artWrap.appendChild(artImg);
        inner.appendChild(artWrap);
      }
    } else if (Array.isArray(ed.split_specimens) && ed.split_specimens.length > 0) {
      // P91 Split Two-Group Layout matching original book (碎片 box+img, then 棘刺 box+desc+img)
      for (const sp of ed.split_specimens) {
        const wrap = document.createElement("div");
        wrap.className = "mag-split-specimen";
        const metas = sp.meta ? [`<span>${highlightQueryHtml(sp.meta)}</span>`] : [];
        const spParaIdx = pageParas.length > 0 && sp.paragraphs && sp.paragraphs.length > 0
          ? spreadParas.indexOf(pageParas[0])
          : pageHeadIdx;
        renderSpecimenHeaderBox(wrap, sp.heading, "", metas, () =>
          handlePageCenterInteraction(pno, spParaIdx >= 0 ? spParaIdx : null)
        );
        if (sp.paragraphs && sp.paragraphs.length > 0) {
          renderParagraphCards(wrap, pno, pageParas, spreadParas);
        }
        if (sp.figure && sp.figure.src) {
          renderFigureBlock(wrap, sp.figure, false, pno, spreadParas, sp.figureIndex || 0);
        }
        inner.appendChild(wrap);
      }
    } else if (ed.card_meta) {
      // P16-P90 Specimen Catalog Article (Framed Header Box without duplicate WSJE + Prose + Large Plate)
      const cm = ed.card_meta;
      if (!ed.hide_title) {
        const metaParts = [];
        if (cm.era) metaParts.push(`<span class="mag-meta-item"><b>${isEn() ? "Age: " : "年代："}</b>${highlightQueryHtml(cm.era)}</span>`);
        if (cm.locality) metaParts.push(`<span class="mag-meta-item">${formatLocalityNoWrapHtml(cm.locality)}</span>`);
        if (cm.size) metaParts.push(`<span class="mag-meta-item nowrap"><b>${isEn() ? "Test length: " : "殼長："}</b>${highlightQueryHtml(cm.size)}</span>`);
        renderSpecimenHeaderBox(inner, ed.heading, cm.latin, metaParts, () =>
          handlePageCenterInteraction(pno, pageHeadIdx >= 0 ? pageHeadIdx : null)
        );
      }

      if (pageParas.length > 0) {
        renderParagraphCards(inner, pno, pageParas, spreadParas);
      }

      const figs = ed.figures || [];
      const isPurePlate = pageParas.length === 0 || (pageParas.length <= 1 && cm.is_continuation);
      if (figs.length > 0) {
        renderFigureBlock(inner, figs[0], isPurePlate, pno, spreadParas, 0);
      }
    } else if (pno >= 92 && pno <= 96 && Array.isArray(ed.glossary_rows)) {
      if (!ed.hide_title) {
        inner.innerHTML += `
          <h2 class="mag-article-title">${escapeHtml(ed.heading)}</h2>
          ${ed.subheading ? `<div class="mag-article-sub">${escapeHtml(ed.subheading)}</div>` : ""}
        `;
      }
      const tbl = document.createElement("table");
      tbl.className = "mag-glossary-table";
      tbl.innerHTML = isEn() ? "<thead><tr><th>Term</th><th>Chinese</th><th>Definition</th></tr></thead>" : "<thead><tr><th>英文</th><th>中文</th><th>定義</th></tr></thead>";
      const tbody = document.createElement("tbody");
      ed.glossary_rows.forEach((row, idx) => {
        const item = pageParas[idx];
        const globalIdx = item ? spreadParas.indexOf(item) : -1;
        const tr = document.createElement("tr");
        if (item) tr.dataset.uid = item.uid;
        tr.innerHTML = `
          <td class="mag-glossary-en">${highlightQueryHtml(row.en)}</td>
          <td class="mag-glossary-cn">${highlightQueryHtml(row.cn)}</td>
          <td>${highlightQueryHtml(row.defn)}</td>
        `;
        tr.addEventListener("click", (ev) => {
          ev.stopPropagation();
          handlePageCenterInteraction(pno, globalIdx >= 0 ? globalIdx : null);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      inner.appendChild(tbl);
      if (ed.glossary_watermark && ed.glossary_watermark.src) {
        const uWrap = document.createElement("div");
        uWrap.className = "mag-glossary-urchin-wrap";
        uWrap.innerHTML = `<img class="mag-glossary-urchin-bg" src="${escapeHtml(versionedAssetUrl(ed.glossary_watermark.src))}" alt="${escapeHtml(ed.glossary_watermark.alt || "海膽化石插圖")}" loading="eager" />`;
        const uImg = uWrap.querySelector("img");
        if (uImg) uImg.addEventListener("load", () => autoFitMagazinePages());
        inner.appendChild(uWrap);
      }
    } else if ((pno === 97 || pno === 98) && Array.isArray(ed.index_rows)) {
      if (!ed.hide_title) {
        inner.innerHTML += `
          <h2 class="mag-article-title">${escapeHtml(ed.heading)}</h2>
          ${ed.subheading ? `<div class="mag-article-sub">${escapeHtml(ed.subheading)}</div>` : ""}
        `;
      }
      const wrap = document.createElement("div");
      wrap.className = "mag-index-list " + (pno === 97 ? "side-left" : "side-right");
      for (const row of ed.index_rows) {
        const rEl = document.createElement("div");
        rEl.className = "mag-index-row";
        const pgLabel = row.book_pages ? String(row.book_pages) : formatCleanBookPage(row.pdf_page).replace(/^第\s*|\s*頁$|^p\.\s*/g, "");
        rEl.innerHTML = `<span class="mag-index-name">${formatScientificIndexNameHtml(row.latin)}</span><span class="mag-index-dots"></span><span class="mag-toc-pg">${escapeHtml(pgLabel)}</span>`;
        if (row.pdf_page) {
          rEl.title = isEn() ? `Jump to page ${pgLabel}` : `點擊跳往第 ${pgLabel} 頁`;
          rEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            goToPage(row.pdf_page);
          });
        }
        wrap.appendChild(rEl);
      }
      inner.appendChild(wrap);
      if (ed.index_note && (ed.index_note.prefix || ed.index_note.body)) {
        const noteBox = document.createElement("div");
        noteBox.className = "mag-index-iczn-box";
        noteBox.innerHTML = `
          <div class="mag-index-iczn-prefix">${escapeHtml(ed.index_note.prefix || "")}</div>
          <div class="mag-index-iczn-body">${escapeHtml(ed.index_note.body || "")}</div>
        `;
        inner.appendChild(noteBox);
      }
    } else {
      // P05-P15 Essays, Diagrams, Dividers & P99 Further Reading
      if (!ed.hide_title) {
        const pillMap = { 7: "theme-history", 8: "theme-taxonomy", 12: "theme-evolution" };
        if (pillMap[pno]) {
          const pill = document.createElement("h2");
          pill.className = `mag-essay-pill ${pillMap[pno]}`;
          pill.innerHTML = highlightQueryHtml(ed.heading || (isEn() ? `Page ${pno}` : `第 ${pno} 頁`));
          pill.title = isEn() ? "Click to read from the beginning" : "點一下從開頭開始朗讀";
          pill.addEventListener("click", (ev) => {
            ev.stopPropagation();
            const firstIdx = pageParas.length > 0 ? spreadParas.indexOf(pageParas[0]) : pageHeadIdx;
            handlePageCenterInteraction(pno, firstIdx >= 0 ? firstIdx : null);
          });
          inner.appendChild(pill);
        } else {
          const h2 = document.createElement("h2");
          h2.className = "mag-article-title";
          h2.innerHTML = highlightQueryHtml(ed.heading || (isEn() ? `Page ${pno}` : `第 ${pno} 頁`));
          h2.addEventListener("click", (ev) => {
            ev.stopPropagation();
            handlePageCenterInteraction(pno, pageHeadIdx >= 0 ? pageHeadIdx : null);
          });
          inner.appendChild(h2);
        }
      }

      if (ed.subheading) {
        const sub = document.createElement("div");
        sub.className = "mag-article-sub";
        sub.textContent = ed.subheading;
        inner.appendChild(sub);
      }

      if (ed.qr_card && ed.qr_card.image) {
        const qrCard = document.createElement("div");
        qrCard.className = "mag-qr-card";
        qrCard.innerHTML = `
          <div class="mag-qr-text">
            <div class="mag-qr-kicker">${escapeHtml(ed.qr_card.kicker || "")}</div>
            <div class="mag-qr-title">${escapeHtml(ed.qr_card.title || "")}</div>
            <a class="mag-qr-link" href="${escapeHtml(ed.qr_card.url || "#")}" target="_blank" rel="noopener noreferrer">${escapeHtml(ed.qr_card.hint || (isEn() ? "Click to listen" : "點擊收聽"))}</a>
          </div>
          <img class="mag-qr-img" src="${escapeHtml(versionedAssetUrl(ed.qr_card.image))}" alt="${isEn() ? "Audio guide QR code" : "語音解說二維碼"}" title="${isEn() ? "Click to enlarge QR code" : "點擊放大掃描二維碼"}" />
        `;
        const qrLinkEl = qrCard.querySelector(".mag-qr-link");
        if (qrLinkEl) {
          qrLinkEl.addEventListener("click", (ev) => { ev.stopPropagation(); saveEbookSession(); });
        }
        const qrImgEl = qrCard.querySelector(".mag-qr-img");
        if (qrImgEl) {
          qrImgEl.addEventListener("load", () => autoFitMagazinePages());
          qrImgEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            openLightbox(versionedAssetUrl(ed.qr_card.image), `${ed.qr_card.kicker || ""}${ed.qr_card.title || ""}`);
          });
        }
        inner.appendChild(qrCard);
      }

      const figs = ed.figures || [];
      const belowText = ed.fig_position === "below_text";
      if (!belowText && figs.length > 0 && (pno === 6 || (pno >= 9 && pno <= 15))) {
        const figMode = pno === 15 ? "medium" : (pno === 6 || pno === 10 || pno === 11 || pno === 12) ? "full" : true;
        renderFigureBlock(inner, figs[0], figMode, pno, spreadParas);
      }

      if (Array.isArray(ed.chapter_links) && ed.chapter_links.length > 0) {
        const chWrap = document.createElement("div");
        chWrap.className = "mag-chapter-links";
        for (const ch of ed.chapter_links) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "mag-chapter-link";
          const chPg = ch.book_pg || formatCleanBookPage(ch.pdf_page);
          btn.innerHTML = `<span>${escapeHtml(ch.label)}</span><span class="mag-toc-pg">${escapeHtml(chPg)}</span>`;
          btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            goToPage(ch.pdf_page, undefined, pno);
          });
          chWrap.appendChild(btn);
        }
        inner.appendChild(chWrap);
      }

      if (pno === 99) inner.classList.add("mag-bib-list");
      renderParagraphCards(inner, pno, pageParas, spreadParas);

      if (pno === 99 && ed.bib_corner_fig && ed.bib_corner_fig.src) {
        const bibWrap = document.createElement("div");
        bibWrap.className = "mag-bib-urchin-wrap";
        bibWrap.innerHTML = `<img class="mag-bib-corner-urchin" src="${escapeHtml(versionedAssetUrl(ed.bib_corner_fig.src))}" alt="${escapeHtml(ed.bib_corner_fig.alt || "五孔沙錢海膽化石插圖")}" loading="eager" />`;
        const bImg = bibWrap.querySelector("img");
        if (bImg) bImg.addEventListener("load", () => autoFitMagazinePages());
        inner.appendChild(bibWrap);
      }

      // Page 5 Transparent Signature + Date on the exact bottom row opposite Page Mark "I" (NO parentheses!)
      if (ed.signature && ed.signature.image) {
        const sigRow = document.createElement("div");
        sigRow.className = "mag-p05-signoff-row";
        sigRow.innerHTML = `
          <span class="mag-p05-page-mark">${escapeHtml(bookPgLabel)}</span>
          <div class="mag-p05-sig-right">
            <img class="mag-sig-img" src="${escapeHtml(versionedAssetUrl(ed.signature.image))}" alt="${escapeHtml(ed.signature.alt || "李蓮英")}" />
            <span class="mag-p05-sig-date">${escapeHtml(ed.signature.date || "")}</span>
          </div>
        `;
        const sigImgEl = sigRow.querySelector(".mag-sig-img");
        if (sigImgEl) sigImgEl.addEventListener("load", () => autoFitMagazinePages());
        inner.appendChild(sigRow);
      }

      if (belowText && figs.length > 0) {
        renderFigureBlock(inner, figs[0], (pno === 9 || pno === 13 || pno === 14) ? false : true, pno, spreadParas);
      }
    }

    mag.appendChild(body);

    // 3. Single-Line Folio Footer (Clean Original Book Page Numbering — No brackets or fractions)
    const folio = document.createElement("div");
    folio.className = "mag-folio";
    const leftFolio = (ed.meta_line || ed.section || (isEn() ? "Atlas of Fossil Sea Urchins" : "黃大一博士捐贈海膽化石圖冊")).slice(0, isEn() ? 56 : 42);
    const bpText = formatCleanBookPage(pno);
    folio.innerHTML = `<span>${escapeHtml(leftFolio)}</span><span>${escapeHtml(bpText)}</span>`;
    mag.appendChild(folio);

    slot.appendChild(mag);
    return slot;
  }

  // =========================================================
  // View Mode 2: Original 99-page Scan + Transparent OCR Layer
  // =========================================================
  function buildScanPageSlot(pno, slotW, slotH) {
    const pdata = DATA.pages[pno - 1];
    const slot = document.createElement("div");
    slot.className = "page-slot";
    slot.style.width = `${Math.round(slotW)}px`;
    slot.style.height = `${Math.round(slotH)}px`;
    slot.dataset.page = String(pno);

    const frame = document.createElement("div");
    frame.className = "page-frame";
    frame.addEventListener("click", () => {
      if (state.panMode) return;
      handlePageCenterInteraction(pno, null);
    });

    const img = document.createElement("img");
    img.className = "page-img";
    img.src = getImageSrc(pno);
    img.alt = isEn() ? `Page ${pno}` : `第 ${pno} 頁`;
    img.draggable = false;
    frame.appendChild(img);

    const textLayer = document.createElement("div");
    textLayer.className = "text-layer";
    const query = state.searchQuery.trim().toLowerCase();

    for (const blk of pdata.blocks || []) {
      const txt = blk.text || "";
      if (!txt) continue;
      const [x0, y0, x1, y1] = blk.bbox_norm;
      const bwPct = Math.max(0.4, (x1 - x0) * 100);
      const bhPct = Math.max(0.4, (y1 - y0) * 100);
      const bwPx = (x1 - x0) * slotW;
      const bhPx = (y1 - y0) * slotH;

      const span = document.createElement("span");
      span.className = "text-span";
      span.style.left = `${(x0 * 100).toFixed(4)}%`;
      span.style.top = `${(y0 * 100).toFixed(4)}%`;
      span.style.width = `${bwPct.toFixed(4)}%`;
      span.style.height = `${bhPct.toFixed(4)}%`;

      if (bhPx > bwPx * 1.6 && txt.length >= 2) {
        const fs = Math.max(6, Math.min(bwPx * 0.85, (bhPx / txt.length) * 0.85));
        span.style.fontSize = `${fs.toFixed(1)}px`;
        span.style.writingMode = "vertical-rl";
        span.style.textOrientation = "upright";
        span.style.lineHeight = "1.0";
      } else {
        const fs = Math.max(6, Math.min(48, bhPx * 0.80));
        span.style.fontSize = `${fs.toFixed(1)}px`;
      }
      span.textContent = txt;

      if (query && txt.toLowerCase().includes(query)) {
        span.classList.add("search-hit");
      }
      textLayer.appendChild(span);
    }

    frame.appendChild(textLayer);

    const badge = document.createElement("div");
    badge.className = "page-badge";
    const srcTag = "";
    badge.textContent = `P.${pno}${srcTag}`;
    frame.appendChild(badge);

    slot.appendChild(frame);
    return slot;
  }

  function renderTextPanel(pages, spreadParas) {
    el.textPanelBody.style.fontSize = `${state.textFontSize}px`;
    el.textPanelBody.innerHTML = "";
    if (!state.textPanelOpen) return;

    for (const pno of pages) {
      const pdata = DATA.pages[pno - 1];
      const ed = pdata.edited || {
        section: "圖冊內頁",
        heading: `第 ${pno} 頁`,
        subheading: "",
        meta_line: "",
        paragraphs: [{ label: "", text: pdata.reading_text || "" }],
      };

      const blk = document.createElement("section");
      blk.className = "edited-page-block";

      const tag = document.createElement("span");
      tag.className = "edited-section-tag";
      tag.textContent = `P.${pno} · ${ed.section || (isEn() ? "Atlas" : "圖冊")}`;
      blk.appendChild(tag);

      const h3 = document.createElement("h3");
      h3.className = "edited-heading";
      h3.textContent = ed.heading || `第 ${pno} 頁`;
      blk.appendChild(h3);

      if (ed.subheading) {
        const sub = document.createElement("div");
        sub.className = "edited-subheading";
        sub.textContent = ed.subheading;
        blk.appendChild(sub);
      }

      if (ed.meta_line) {
        const meta = document.createElement("div");
        meta.className = "edited-meta";
        meta.textContent = ed.meta_line;
        blk.appendChild(meta);
      }

      const pageParas = spreadParas.filter((x) => x.page === pno && !x.isHeaderCard);
      for (const item of pageParas) {
        const globalIdx = spreadParas.indexOf(item);
        const card = document.createElement("div");
        card.className = "para-card";
        card.dataset.uid = item.uid;
        card.title = isEn() ? "Click to read from this paragraph" : "點擊從此段落開始朗讀";

        if (item.label) {
          const lbl = document.createElement("div");
          lbl.className = "para-label";
          lbl.textContent = item.label;
          card.appendChild(lbl);
        }

        const pEl = document.createElement("p");
        pEl.className = "para-text";
        pEl.textContent = item.displayText;
        card.appendChild(pEl);

        card.addEventListener("click", () => {
          handlePageCenterInteraction(pno, globalIdx);
        });
        blk.appendChild(card);
      }

      el.textPanelBody.appendChild(blk);
    }

    highlightSpeakingParagraph();
  }

  function highlightSpeakingParagraph() {
    document.querySelectorAll(".part-hit.speaking, .para-card.speaking, .mag-para-block.speaking, .mag-glossary-table tr.speaking, .mag-fig-caption.speaking").forEach((c) =>
      c.classList.remove("speaking")
    );
    if (!state.tts.speaking) return;
    const cur = state.tts.paragraphs[state.tts.paraIndex];
    if (!cur) return;
    document.querySelectorAll(`[data-uid="${cur.uid}"]`).forEach((node) => {
      node.classList.add("speaking");
      node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function renderSpread() {
    const pages = getSpreadPages(state.page, state.mode);
    updateBookmark();
    const pageChanged = state.lastRenderPage !== state.page;
    state.lastRenderPage = state.page;

    state.zoom = computeZoomForMode(pages);
    const ptToPx = 96 / 72;

    const spreadParas = collectSpreadParagraphs(pages);
    state.tts.paragraphs = spreadParas;
    state.tts.spreadParagraphs = spreadParas;

    el.spread.classList.toggle("from-toc", !!returnPoint);
    el.spread.innerHTML = "";
    el.spread.classList.toggle("double-mode", state.mode === "double" && pages.length === 2);
    el.spread.classList.toggle("expanded-scroll", state.viewMode === "magazine" && state.expandFullText);

    let spreadW = 0;
    let spreadH = 0;
    const isDouble = state.mode === "double" && pages.length === 2;
    pages.forEach((pno, idx) => {
      const p = DATA.pages[pno - 1];
      // Reflow the paper, not the images, into the space above mobile navigation.
      const mobilePaper = !isDouble && state.viewMode === "magazine" &&
        state.zoomMode === "fitPage" && window.innerWidth <= 1000 && pno !== 1 && pno !== TOTAL;
      const w = mobilePaper ? Math.max(260, el.viewport.clientWidth - (window.innerWidth <= 700 ? 12 : 134)) : p.width_pt * ptToPx * state.zoom;
      const h = mobilePaper ? Math.max(180, el.viewport.clientHeight - (window.innerWidth <= 700 ? 66 : 24)) : p.height_pt * ptToPx * state.zoom;
      spreadW += w;
      spreadH = Math.max(spreadH, h);
      const ribSide = isDouble && idx === 0 ? "left" : "right";
      if (state.viewMode === "magazine") {
        el.spread.appendChild(buildMagazinePageSlot(pno, w, h, spreadParas, ribSide));
      } else {
        el.spread.appendChild(buildScanPageSlot(pno, w, h));
      }
    });

    el.spread.style.width = `${Math.round(spreadW)}px`;
    if (state.viewMode === "magazine" && state.expandFullText) {
      el.spread.style.height = "auto";
    } else {
      el.spread.style.height = `${Math.round(spreadH)}px`;
    }

    if (pageChanged) {
      el.viewport.scrollLeft = 0;
      el.viewport.scrollTop = 0;
    }

    const canPrev = getPrevPageTarget() !== null;
    const canNext = getNextPageTarget() !== null;

    if (pages.length === 2) {
      if (pages[0] >= 16 && pages[1] <= 99) {
        const b0 = DATA.pages[pages[0] - 1]?.edited?.book_page_label || String(pages[0] - 15);
        const b1 = DATA.pages[pages[1] - 1]?.edited?.book_page_label || String(pages[1] - 15);
        el.pageLabel.textContent = isEn() ? `pp. ${b0}–${b1}` : `第 ${b0}–${b1} 頁`;
      } else {
        el.pageLabel.textContent = `${formatCleanBookPage(pages[0])} · ${formatCleanBookPage(pages[1])}`;
      }
    } else {
      el.pageLabel.textContent = formatCleanBookPage(pages[0]);
    }
    el.inputPage.value = String(state.page);
    el.zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;

    el.btnFirst.disabled = !canPrev;
    if (el.btnReturnToc) {
      el.btnReturnToc.disabled = state.page >= 2 && state.page <= 4;
      el.btnReturnToc.title = isEn() ? `Return to Contents p. ${state.lastTocPage - 1}` : `回到目錄總覽第 ${state.lastTocPage - 1} 頁`;
    }
    el.btnPrev.disabled = !canPrev;
    el.btnNext.disabled = !canNext;
    el.btnLast.disabled = !canNext;
    if (el.btnSideFirst) el.btnSideFirst.disabled = !canPrev;
    if (el.btnSideLast) el.btnSideLast.disabled = !canNext;

    el.btnViewMagazine.classList.toggle("active", state.viewMode === "magazine");
    el.btnViewScan.classList.toggle("active", state.viewMode === "scan");
    el.btnExpandText.classList.toggle("active", state.expandFullText);
    el.btnModeSingle.classList.toggle("active", state.mode === "single");
    el.btnModeDouble.classList.toggle("active", state.mode === "double");
    el.btnFitWidth.classList.toggle("active", state.zoomMode === "fitWidth");
    el.btnFitPage.classList.toggle("active", state.zoomMode === "fitPage");
    el.btnZoom100.classList.toggle("active", state.zoomMode === "custom" && Math.abs(state.zoom - 1.0) < 0.02);

    updatePanSelectUI();
    highlightActiveNav();
    renderTextPanel(pages, spreadParas);
    highlightSpeakingParagraph();
    syncPlayButtonsUI();
    autoFitMagazinePages();
    requestAnimationFrame(() => autoFitMagazinePages());

    const pinfo = pages.map((n) => `P.${n}`).join(" + ");
    const viewName = isEn()
      ? (state.viewMode === "magazine" ? (state.expandFullText ? "Magazine Full Text" : "Magazine Fit Page") : state.useEnhanced ? "Enhanced Scan" : "Original Scan")
      : (state.viewMode === "magazine" ? (state.expandFullText ? "雜誌展開全文" : "雜誌書本整頁") : state.useEnhanced ? "原稿掃描強化" : "原稿高清掃描");
    setFooterMsg(isEn()
      ? `Showing: ${pinfo} | ${viewName}${state.bedtimeTheme ? " · Night" : ""}`
      : `目前顯示：${pinfo}｜${viewName}${state.bedtimeTheme ? " · 夜間" : ""}｜滾輪／中鍵縮放 · 兩側 ‹ › 逐頁翻 · 點頁面中間暫停／繼續`);
  }

  function getPrevPageTarget() {
    if (state.mode === "single") {
      return state.page > 1 ? state.page - 1 : null;
    }
    const cur = getSpreadPages(state.page, "double");
    if (cur[0] <= 1) return null;
    if (cur[0] === 2) return 1;
    if (cur[0] === 100 && DATA.pages[99]?.edited?.is_back_cover) return 98;
    return cur[0] - 2;
  }

  function getNextPageTarget() {
    if (state.mode === "single") {
      return state.page < TOTAL ? state.page + 1 : null;
    }
    const cur = getSpreadPages(state.page, "double");
    const lastVisible = cur[cur.length - 1];
    return lastVisible < TOTAL ? lastVisible + 1 : null;
  }

  // Strict 1-step turning
  function stepPage(direction) {
    if (state.isFlipping) return;
    const target = direction === "next" ? getNextPageTarget() : getPrevPageTarget();
    if (target === null) return;
    stepToPage(target, direction);
  }

  function stepToPage(targetPage, direction) {
    animateFlipTo(targetPage, direction, false);
  }

  function buildFlipFaceContent(pno) {
    if (state.viewMode === "scan") {
      const img = document.createElement("img");
      img.src = getImageSrc(pno);
      return img;
    }
    const pdata = DATA.pages[pno - 1];
    const ed = pdata.edited || {};
    const div = document.createElement("div");
    div.className = "flip-paper-dummy";
    div.innerHTML = `<h3>${escapeHtml(ed.heading || (isEn() ? `Page ${pno}` : `第 ${pno} 頁`))}</h3><p style="font-size:13px;color:var(--paper-muted)">${isEn() ? `Page ${pno} / ${TOTAL}` : `第 ${pno} / ${TOTAL} 頁`}</p>`;
    return div;
  }

  function buildFlipFaceFromSlot(slotClone, fallbackPno) {
    if (slotClone) {
      slotClone.style.pointerEvents = "none";
      slotClone.style.width = "100%";
      slotClone.style.height = "100%";
      return slotClone;
    }
    return buildFlipFaceContent(fallbackPno);
  }

  function createFlipLeaf(direction, targetPage, preClonedOldSlots, preClonedNewSlots) {
    const curPages = getSpreadPages(state.page, state.mode);
    const nextPages = getSpreadPages(targetPage, state.mode);
    const spreadW = el.spread.clientWidth;
    const isDoubleCur = state.mode === "double" && curPages.length === 2;
    const leafW = isDoubleCur ? spreadW / 2 : spreadW;

    const leaf = document.createElement("div");
    leaf.className = "flip-leaf active";
    leaf.style.width = `${Math.round(leafW)}px`;

    const frontPno = direction === "next" ? curPages[curPages.length - 1] : curPages[0];
    const backPno = direction === "next" ? nextPages[0] : nextPages[nextPages.length - 1];

    if (direction === "next") {
      leaf.style.left = isDoubleCur ? `${Math.round(spreadW / 2)}px` : "0px";
      leaf.style.transformOrigin = "left center";
    } else {
      leaf.style.left = "0px";
      leaf.style.transformOrigin = "right center";
    }

    const oldFrontSlot = preClonedOldSlots
      ? preClonedOldSlots[direction === "next" ? preClonedOldSlots.length - 1 : 0]
      : null;
    const newBackSlot = preClonedNewSlots && preClonedNewSlots.length >= 2
      ? preClonedNewSlots[direction === "next" ? 0 : preClonedNewSlots.length - 1]
      : null;

    const front = document.createElement("div");
    front.className = "flip-face flip-face-front";
    front.appendChild(buildFlipFaceFromSlot(oldFrontSlot, frontPno));
    const fShade = document.createElement("div");
    fShade.className = "flip-shade";
    front.appendChild(fShade);

    const back = document.createElement("div");
    back.className = "flip-face flip-face-back";
    back.appendChild(buildFlipFaceFromSlot(newBackSlot, backPno));
    const bShade = document.createElement("div");
    bShade.className = "flip-shade";
    back.appendChild(bShade);

    leaf.appendChild(front);
    leaf.appendChild(back);
    el.spread.appendChild(leaf);

    const maxAngle = state.mode === "double" && nextPages.length === 2 && curPages.length === 2 ? 180 : 145;

    function setProgress(p) {
      const clamped = Math.max(0, Math.min(1, p));
      const deg = direction === "next" ? -maxAngle * clamped : maxAngle * clamped;
      leaf.style.transform = `rotateY(${deg.toFixed(1)}deg)`;
      const shadowAlpha = Math.sin(clamped * Math.PI) * 0.38;
      fShade.style.background = `linear-gradient(${direction === "next" ? "to left" : "to right"}, rgba(0,0,0,${shadowAlpha.toFixed(3)}), transparent 62%)`;
      bShade.style.background = `linear-gradient(${direction === "next" ? "to right" : "to left"}, rgba(0,0,0,${shadowAlpha.toFixed(3)}), transparent 62%)`;
    }

    return { leaf, setProgress };
  }

  function animateFlipTo(targetPage, direction, keepSpeaking, tocSourcePage = null) {
    if (state.isFlipping || targetPage === null || targetPage === state.page) return;
    rememberTocPage(targetPage, tocSourcePage);
    stopSpeech();
    playPageFlipSound();
    state.isFlipping = true;

    const oldPages = getSpreadPages(state.page, state.mode);
    const nextPages = getSpreadPages(targetPage, state.mode);
    const isDoubleBoth = state.mode === "double" && oldPages.length === 2 && nextPages.length === 2;
    const oldSlots = Array.from(el.spread.querySelectorAll(".page-slot")).map((s) => s.cloneNode(true));
    const spreadW = el.spread.clientWidth;

    if (isDoubleBoth && oldSlots.length === 2) {
      const origOldPage = state.page;
      state.page = targetPage;
      renderSpread();
      const liveNewSlots = Array.from(el.spread.querySelectorAll(".page-slot")).map((s) => s.cloneNode(true));
      const halfW = Math.round(el.spread.clientWidth / 2);

      const frozenUnder = document.createElement("div");
      frozenUnder.className = "flip-frozen-under";
      frozenUnder.style.width = `${halfW}px`;
      frozenUnder.style.left = direction === "next" ? "0px" : `${halfW}px`;
      const frozenSlot = oldSlots[direction === "next" ? 0 : 1].cloneNode(true);
      frozenSlot.style.width = "100%";
      frozenSlot.style.height = "100%";
      frozenUnder.appendChild(frozenSlot);
      el.spread.appendChild(frozenUnder);

      const underShadow = document.createElement("div");
      underShadow.className = "flip-under-shadow";
      underShadow.style.width = `${halfW}px`;
      underShadow.style.left = direction === "next" ? `${halfW}px` : "0px";
      underShadow.style.background = `linear-gradient(${direction === "next" ? "to right" : "to left"}, rgba(18,12,6,0.44), rgba(18,12,6,0.08) 70%, transparent)`;
      underShadow.style.opacity = "1";
      el.spread.appendChild(underShadow);

      state.page = origOldPage;
      const ctrl = createFlipLeaf(direction, targetPage, oldSlots, liveNewSlots);
      state.page = targetPage;
      ctrl.setProgress(0);
      void ctrl.leaf.offsetWidth;
      ctrl.leaf.classList.add("animating");
      underShadow.style.opacity = "0";
      ctrl.setProgress(1);

      setTimeout(() => {
        if (frozenUnder.parentNode) frozenUnder.remove();
        if (underShadow.parentNode) underShadow.remove();
        if (ctrl.leaf.parentNode) ctrl.leaf.remove();
        state.isFlipping = false;
        saveEbookSession({ page: state.page });
      }, 1280);
      return;
    }

    state.page = targetPage;
    saveEbookSession({ page: state.page });
    renderSpread();
    if (oldSlots.length > 0 && spreadW > 0) {
      const sweep = document.createElement("div");
      sweep.className = "flip-single-sweep";
      sweep.style.transformOrigin = direction === "next" ? "left center" : "right center";
      oldSlots.forEach((sc) => sweep.appendChild(sc));
      el.spread.appendChild(sweep);
      void sweep.offsetWidth;
      sweep.style.transform = direction === "next" ? "rotateY(-86deg)" : "rotateY(86deg)";
      sweep.style.opacity = "0";
      setTimeout(() => {
        if (sweep.parentNode) sweep.remove();
        state.isFlipping = false;
      }, 1180);
      return;
    }

    state.isFlipping = false;
  }

  function rememberTocPage(targetPage, tocSourcePage = null) {
    const source = Number(tocSourcePage);
    const target = Number(targetPage);
    if (source >= 2 && source <= 4) state.lastTocPage = source;
    else if (target >= 2 && target <= 4) state.lastTocPage = target;
    else if (state.page >= 2 && state.page <= 4) state.lastTocPage = state.page;
    try {
      window.sessionStorage.setItem("urchinAtlasLastTocPage", String(state.lastTocPage));
    } catch {}
  }

  let returnPoint = null;
  const markHere = document.getElementById("markHere");
  const readMark = document.getElementById("readMark");
  let bookmark = 0;
  try { bookmark = Number(localStorage.getItem("urchinAtlasLastPage")); } catch {}
  function updateBookmark() {
    markHere.textContent = isEn() ? "Bookmark page" : "加入書籤";
    readMark.disabled = !(Number.isInteger(bookmark) && bookmark >= 1 && bookmark <= TOTAL);
    readMark.textContent = (isEn() ? "Go to bookmark" : "前往書籤") + (readMark.disabled ? "" : " · " + bookmark);
  }
  markHere.onclick = () => {
    bookmark = state.page;
    try { localStorage.setItem("urchinAtlasLastPage", String(bookmark)); } catch {}
    updateBookmark();
  };
  readMark.onclick = () => {
    returnPoint = null;
    goToPage(bookmark);
    setSidebarOpen(false);
  };
  function returnToContents() {
    const target = returnPoint;
    returnPoint = null;
    if (target?.sidebar) {
      stopSpeech();
      state.sidebarTab = "toc";
      renderSidebar();
      setSidebarOpen(true);
      el.sidebarBody.scrollTop = target.top;
      return;
    }
    goToPage(target?.page || state.lastTocPage);
    if (!target) return;
    const slot = el.spread.querySelector('.page-slot[data-page="' + target.page + '"]');
    const body = slot?.querySelector(".mag-scroll");
    const row = slot?.querySelectorAll(".mag-toc-row")[target.index];
    row?.classList.add("toc-returned");
    if (body) {
      body.scrollTop = target.top;
      requestAnimationFrame(() => { if (body.isConnected) body.scrollTop = target.top; });
    }
  }

  function goToPage(pno, animateDir, tocSourcePage = null) {
    const clamped = Math.max(1, Math.min(TOTAL, Math.round(Number(pno) || 1)));
    rememberTocPage(clamped, tocSourcePage);
    if (animateDir) {
      animateFlipTo(clamped, animateDir, false, tocSourcePage);
      return;
    }
    if (clamped !== state.page) playPageFlipSound();
    stopSpeech();
    state.page = clamped;
    saveEbookSession({ page: clamped });
    renderSpread();
  }

  function setSidebarOpen(open) {
    state.sidebarOpen = !!open;
    el.sidebar.classList.toggle("collapsed", !state.sidebarOpen);
    el.btnToggleSidebar.classList.toggle("active", state.sidebarOpen);
  }

  function setTextPanelOpen(open) {
    state.textPanelOpen = !!open;
    el.textPanel.classList.toggle("collapsed", !state.textPanelOpen);
    el.btnToggleTextPanel.classList.toggle("active", state.textPanelOpen);
  }

  function setViewMode(mode) {
    state.viewMode = mode === "scan" ? "scan" : "magazine";
    if (state.viewMode === "magazine") {
      setTextPanelOpen(false);
    } else {
      state.expandFullText = false;
      setTextPanelOpen(true);
    }
    saveEbookSession({ viewMode: state.viewMode });
    renderSpread();
  }

  // Panning + Mouse Middle-Button Click/Drag & Mouse Wheel Zoom
  function updatePanSelectUI() {
    el.viewport.classList.toggle("pan-mode", state.panMode);
    el.btnPanMode.classList.toggle("active", state.panMode);
    el.btnSelectMode.classList.toggle("active", !state.panMode);
  }

  function isTargetScrollableText(target) {
    if (!target || state.expandFullText || state.viewMode === "scan") return false;
    const sc = target.closest(".mag-scroll");
    if (!sc) return false;
    return sc.scrollHeight > sc.clientHeight + 4;
  }

  (function setupMouseZoomAndPan() {
    let panning = false;
    let middlePending = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origSL = 0;
    let origST = 0;

    el.viewport.addEventListener("pointerdown", function (ev) {
      const isMiddle = ev.button === 1;
      const shouldPan = state.panMode || isMiddle;
      if (!shouldPan) return;
      if (isMiddle) middlePending = true;
      panning = true;
      moved = false;
      startX = ev.clientX;
      startY = ev.clientY;
      origSL = el.viewport.scrollLeft;
      origST = el.viewport.scrollTop;
      ev.preventDefault();
    });

    window.addEventListener("pointermove", function (ev) {
      if (!panning) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        moved = true;
        el.viewport.classList.add("panning");
      }
      el.viewport.scrollLeft = origSL - dx;
      el.viewport.scrollTop = origST - dy;
    });

    window.addEventListener("pointerup", function () {
      if (!panning) return;
      el.viewport.classList.remove("panning");
      if (middlePending && !moved) {
        // Middle mouse button click toggles comfortable 135% zoom <-> Whole-Page fit!
        const pages = getSpreadPages(state.page, state.mode);
        const fitZ = computeFitPageZoom(pages);
        if (state.zoomMode === "fitPage" || state.zoom <= fitZ * 1.08) {
          state.zoomMode = "custom";
          state.zoom = Math.max(1.0, Math.min(2.0, fitZ * 1.65));
        } else {
          state.zoomMode = "fitPage";
        }
        renderSpread();
      }
      panning = false;
      middlePending = false;
    });

    // Mouse wheel zoom (always with Ctrl, or when outside overflowing internal text)
    el.viewport.addEventListener(
      "wheel",
      function (ev) {
        if (!ev.ctrlKey && isTargetScrollableText(ev.target)) {
          return; // allow scrolling long essay cleanly
        }
        ev.preventDefault();
        const pages = getSpreadPages(state.page, state.mode);
        const fitZ = computeFitPageZoom(pages);
        const factor = ev.deltaY < 0 ? 1.12 : 0.89;
        const nextZ = Math.max(0.30, Math.min(3.2, state.zoom * factor));
        if (ev.deltaY > 0 && nextZ <= fitZ * 1.03) {
          state.zoomMode = "fitPage";
        } else {
          state.zoomMode = "custom";
          state.zoom = nextZ;
        }
        renderSpread();
      },
      { passive: false }
    );
  })();

  // Interactive Half-Turn Drag-to-Flip (drag edge >=28% turns page; pull back <28% springs back cleanly)
  (function setupInteractiveEdgeDragFlip() {
    let activeDrag = null;
    let press = null, lastTap = null, suppressUntil = 0;
    const controls = ".mag-qr-card,.mag-chapter-link,.mag-toc-art,.part-description,button,a,input,select,textarea,[role=button],summary,details,.mag-toc-row,.mag-index-row,.mag-figure-frame,.mag-cover-art,.mag-back-cover-wrap,.mag-qr-img,.mag-sig-img,.mag-fig-caption,.mag-glossary-table tr";
    const onPaper = node => node.closest(".page-slot") && !node.closest(controls);
    function cancelPress(block) {
      if (!press) return;
      clearTimeout(press.timer);
      if (block || press.held) suppressUntil = performance.now()+750;
      if (press.held) setFastReadHeld(false);
      press = null;
    }
    function cancelDrag() {
      if (activeDrag?.ctrl) {
        activeDrag.ctrl.leaf.remove();
        state.isFlipping = false;
      }
      activeDrag = null;
    }
    window.addEventListener("pointerdown", ev => {
      if (!ev.isPrimary || press) {
        cancelPress(true);
        cancelDrag();
        return;
      }
      suppressUntil = 0;
      lastTap = null;
      if (ev.button || !el.spread.contains(ev.target) || !onPaper(ev.target) || state.panMode || state.isFlipping) return;
      const origin = {id:ev.pointerId, x:ev.clientX, y:ev.clientY, page:state.page};
      press = origin;
      if (!state.tts.speaking || state.tts.paused) return;
      origin.timer = setTimeout(() => {
        if (press !== origin || origin.page !== state.page || !state.tts.speaking || state.tts.paused || state.isFlipping) return;
        cancelDrag();
        origin.held = true;
        setFastReadHeld(true);
      }, 385);
    }, true);
    window.addEventListener("pointermove", ev => {
      if (ev.pointerId !== press?.id) return;
      if (Math.hypot(ev.clientX-press.x,ev.clientY-press.y)>9) cancelPress(true);
    }, true);
    window.addEventListener("pointerup", ev => {
      if (press?.id === ev.pointerId) {
        if (!press.held) lastTap = {x:press.x,y:press.y,when:performance.now()};
        cancelPress(false);
      }
    }, true);
    const abort = () => { cancelPress(true); cancelDrag(); setFastReadHeld(false); };
    window.addEventListener("pointercancel", abort, true);
    window.addEventListener("blur", abort);
    window.addEventListener("pagehide", abort);
    document.addEventListener("visibilitychange", () => { if (document.hidden) abort(); });
    el.spread.addEventListener("contextmenu", ev => {
      if (press?.held || performance.now()<suppressUntil) ev.preventDefault();
    });
    el.spread.addEventListener("click", ev => {
      if (performance.now()<suppressUntil && ev.detail) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        return;
      }
      // Touch browsers sometimes retarget a margin tap to a nearby paragraph.
      // Test the actual contact point, leaving links, artwork and buttons alone.
      const point = lastTap && performance.now()-lastTap.when < 650 && ev.detail
        ? document.elementFromPoint(lastTap.x, lastTap.y) : ev.target;
      if (!returnPoint || state.isFlipping || state.panMode || !point || !onPaper(point) ||
          point.closest(".mag-para-block") || window.getSelection()?.toString().trim()) return;
      ev.stopImmediatePropagation();
      returnToContents();
    }, true);

    el.spread.addEventListener("pointerdown", function (ev) {
      if (!ev.isPrimary || ev.button !== 0 || state.panMode || state.isFlipping) return;
      if (ev.target.closest("button, a, input, select, .mag-toc-row, .mag-index-row, .mag-figure-frame, .mag-cover-art, .mag-back-cover-wrap, .mag-qr-img, .mag-sig-img")) {
        return;
      }
      const sr = el.spread.getBoundingClientRect();
      const xRel = ev.clientX - sr.left;
      const edgeZone = Math.min(84, sr.width * 0.16);
      let dir = null;
      let target = null;
      if (xRel >= sr.width - edgeZone) {
        target = getNextPageTarget();
        if (target !== null) dir = "next";
      } else if (xRel <= edgeZone) {
        target = getPrevPageTarget();
        if (target !== null) dir = "prev";
      }
      if (!dir) return;
      const curPages = getSpreadPages(state.page, state.mode);
      const isDoubleCur = state.mode === "double" && curPages.length === 2;
      activeDrag = {
        pointerId: ev.pointerId,
        dir,
        target,
        startX: ev.clientX,
        startY: ev.clientY,
        halfW: Math.max(180, sr.width * (isDoubleCur ? 0.5 : 1.0)),
        ctrl: null,
        progress: 0,
      };
    });

    window.addEventListener("pointermove", function (ev) {
      if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;
      const dx = ev.clientX - activeDrag.startX;
      const dy = ev.clientY - activeDrag.startY;
      if (!activeDrag.ctrl) {
        if (Math.abs(dx) < 12 || Math.abs(dy) > Math.abs(dx) * 1.4) return;
        const dragDelta0 = activeDrag.dir === "next" ? -dx : dx;
        if (dragDelta0 <= 8) return;
        activeDrag.ctrl = createFlipLeaf(activeDrag.dir, activeDrag.target);
        state.isFlipping = true;
      }
      const dragDelta = activeDrag.dir === "next" ? -dx : dx;
      const p = Math.max(0.02, Math.min(0.96, dragDelta / (activeDrag.halfW * 0.72)));
      activeDrag.progress = p;
      activeDrag.ctrl.setProgress(p);
    });

    function finishDrag(ev) {
      if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;
      const drag = activeDrag;
      activeDrag = null;
      if (!drag.ctrl) return;
      const commit = drag.progress >= 0.28;
      drag.ctrl.leaf.classList.add("animating");
      drag.ctrl.setProgress(commit ? 1 : 0);
      if (commit) {
        stopSpeech();
        playPageFlipSound();
        setTimeout(() => {
          state.page = drag.target;
          state.isFlipping = false;
          renderSpread();
        }, 560);
      } else {
        setTimeout(() => {
          drag.ctrl.leaf.remove();
          state.isFlipping = false;
        }, 560);
      }
    }

    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
  })();

  // Sidebar: TOC, Thumbnails, Search
  function renderSidebar() {
    el.tabToc.classList.toggle("active", state.sidebarTab === "toc");
    el.tabThumbs.classList.toggle("active", state.sidebarTab === "thumbs");
    el.tabSearch.classList.toggle("active", state.sidebarTab === "search");

    el.sidebarBody.innerHTML = "";

    if (state.sidebarTab === "toc") {
      for (const item of DATA.toc || []) {
        const div = document.createElement("div");
        div.className = `toc-item level-${item.level || 1}`;
        div.dataset.page = String(item.page);
        div.innerHTML = `<span>${escapeHtml(item.title)}</span><span class="toc-pno">${escapeHtml(formatCleanBookPage(item.page))}</span>`;
        div.addEventListener("click", () => {
          returnPoint = {sidebar:true, top:el.sidebarBody.scrollTop};
          goToPage(item.page);
          setSidebarOpen(false);
        });
        el.sidebarBody.appendChild(div);
      }
      highlightActiveNav();
    } else if (state.sidebarTab === "thumbs") {
      const grid = document.createElement("div");
      grid.className = "thumb-grid";
      for (const p of DATA.pages) {
        const card = document.createElement("div");
        card.className = "thumb-card";
        card.dataset.page = String(p.page);
        const pad = String(p.page).padStart(3, "0");
        card.innerHTML = `<img loading="lazy" decoding="async" src="${escapeHtml(versionedAssetUrl(`pages/page_${pad}.jpg`))}" alt="${escapeHtml(formatCleanBookPage(p.page))}"/><div class="thumb-num">${escapeHtml(formatCleanBookPage(p.page))}</div>`;
        card.addEventListener("click", () => {
          goToPage(p.page);
          setSidebarOpen(false);
        });
        grid.appendChild(card);
      }
      el.sidebarBody.appendChild(grid);
      highlightActiveNav();
    } else if (state.sidebarTab === "search") {
      renderSearchResults();
    }
  }

  function renderSearchResults() {
    const q = state.searchQuery.trim();
    el.sidebarBody.innerHTML = "";
    if (!q) {
      el.sidebarBody.innerHTML = isEn() ? "<div class='search-summary'>Enter a taxon name, specimen ID (e.g., WSJE065), locality, or morphological term.</div>" : "<div class='search-summary'>請輸入海膽名稱、學名、標本編號（如 WSJE065）或專有名詞進行全文搜尋。</div>";
      return;
    }
    const qLow = q.toLowerCase();
    const hits = [];
    for (const p of DATA.pages) {
      const txt = p.reading_text || "";
      const idx = txt.toLowerCase().indexOf(qLow);
      if (idx >= 0) {
        const start = Math.max(0, idx - 26);
        const end = Math.min(txt.length, idx + q.length + 52);
        const rawSnip = txt.slice(start, end).replace(/\s+/g, " ");
        const safeSnip = escapeHtml(rawSnip).replace(
          new RegExp(escapeRegExp(escapeHtml(q)), "gi"),
          (m) => `<mark>${m}</mark>`
        );
        hits.push({ page: p.page, snippet: (start > 0 ? "…" : "") + safeSnip + (end < txt.length ? "…" : "") });
      }
    }

    const summary = document.createElement("div");
    summary.className = "search-summary";
    summary.textContent = isEn() ? `Search "${q}": ${hits.length} page(s) found` : `搜尋「${q}」：共命中 ${hits.length} 頁`;
    el.sidebarBody.appendChild(summary);

    if (hits.length === 0) {
      const empty = document.createElement("div");
      empty.style.padding = "8px";
      empty.style.color = "var(--text-muted)";
      empty.textContent = isEn() ? "No matching results. Try another keyword." : "查無符合內容，請嘗試其他關鍵字。";
      el.sidebarBody.appendChild(empty);
      return;
    }

    for (const h of hits) {
      const card = document.createElement("div");
      card.className = "search-hit-card";
      card.innerHTML = `<div class="hit-page">${isEn() ? `Page ${h.page}` : `第 ${h.page} 頁`}</div><div class="hit-snippet">${h.snippet}</div>`;
      card.addEventListener("click", () => goToPage(h.page));
      el.sidebarBody.appendChild(card);
    }
  }

  function highlightActiveNav() {
    const visibleSet = new Set(getSpreadPages(state.page, state.mode));
    el.sidebarBody.querySelectorAll(".thumb-card").forEach((c) => {
      c.classList.toggle("active", visibleSet.has(Number(c.dataset.page)));
    });
    el.sidebarBody.querySelectorAll(".toc-item").forEach((c) => {
      c.classList.toggle("active", visibleSet.has(Number(c.dataset.page)));
    });
  }

  // =========================================================
  // Author Voice (P05 Only!) + Natural Conversational Neural Voice Pack
  // =========================================================
  function scoreZhTwFemaleVoice(v) {
    const lang = (v.lang || "").replace("_", "-").toLowerCase();
    const name = (v.name || "").toLowerCase();
    let score = 0;
    if (lang === "zh-tw") score += 1000;
    else if (lang.startsWith("zh-hant")) score += 800;
    else if (lang.startsWith("zh")) score += 200;
    else return -1;

    if (v.localService) score += 300;
    if (/yating|雅婷/.test(name)) score += 160;
    if (/hanhan|涵涵/.test(name)) score += 130;
    if (/hsiaochen|曉臻|xiaoxiao|mei|shu|female|女/.test(name)) score += 90;
    if (/zhiwei|雲哲|zhi|male|男/.test(name)) score -= 250;
    return score;
  }

  function populateVoices() {
    if (!el.voiceSelect) return;
    if (!("speechSynthesis" in window)) {
      el.voiceSelect.innerHTML = isEn() ? "<option value=''>Offline English voice ready</option>" : "<option value=''>離線自然女聲已就緒</option>";
      return;
    }

    let all = [];
    try {
      all = window.speechSynthesis.getVoices() || [];
    } catch (err) {
      console.warn("speechSynthesis.getVoices() failed", err);
      return;
    }
    state.tts.voices = all;
    if (!Array.isArray(all) || all.length === 0) return;

    const scored = all
      .map((v) => {
        if (isEn()) {
          const lg = (v.lang || "").toLowerCase();
          const nm = (v.name || "").toLowerCase();
          let sc = lg.startsWith("en-us") ? 180 : lg.startsWith("en-") ? 120 : 0;
          if (/ava|emma|aria|jenny|samantha|female|natural/.test(nm)) sc += 80;
          return { v, score: sc };
        }
        return { v, score: scoreZhTwFemaleVoice(v) };
      })
      .sort((a, b) => b.score - a.score);

    const zhTwVoices = scored.filter((x) => {
      const lg = (x.v.lang || "").replace("_", "-").toLowerCase();
      return lg === "zh-tw" || lg.startsWith("zh-hant");
    });
    state.tts.hasZhTw = zhTwVoices.length > 0;

    el.voiceSelect.innerHTML = "";
    for (const { v } of scored) {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      const modeTag = isEn() ? (v.localService ? "[Device]" : "[Online]") : (v.localService ? "[系統備援]" : "[需連線]");
      opt.textContent = `${modeTag} ${v.name} (${v.lang})`;
      el.voiceSelect.appendChild(opt);
    }

    if (!state.tts.userSelectedVoice || !all.some((v) => v.voiceURI === state.tts.selectedVoiceURI)) {
      const best = scored[0];
      if (best && best.score > 0) {
        state.tts.selectedVoiceURI = best.v.voiceURI;
      } else if (all[0]) {
        state.tts.selectedVoiceURI = all[0].voiceURI;
      }
    }
    el.voiceSelect.value = state.tts.selectedVoiceURI;
  }

  function splitSubChunks(text) {
    const rawParts = text.split(/(?<=[，、,。！？!?；;\n])/);
    const chunks = [];
    let buf = "";
    for (const part of rawParts) {
      const p = part.trim();
      if (!p) continue;
      if ((buf + p).length > (isEn() ? 36 : 11)) {
        if (buf) chunks.push(buf);
        buf = p;
      } else {
        buf += (buf ? " " : "") + p;
      }
    }
    if (buf) chunks.push(buf);
    return chunks.flatMap(c => isEn() ? c.match(/\S+(?:\s+\S+){0,5}/g) || [] : [c]);
  }

  function clearPauseTimeout() {
    if (state.tts.pauseTimeoutId) {
      clearTimeout(state.tts.pauseTimeoutId);
      state.tts.pauseTimeoutId = null;
    }
  }

  function startSleepTimer(minutes) {
    if (state.tts.sleepIntervalId) {
      clearInterval(state.tts.sleepIntervalId);
      state.tts.sleepIntervalId = null;
    }
    state.tts.sleepMinutes = minutes;
    state.tts.sleepExpired = false;
    if (minutes <= 0) {
      state.tts.sleepDeadline = 0;
      return;
    }
    state.tts.sleepDeadline = Date.now() + minutes * 60 * 1000;
    state.tts.sleepIntervalId = setInterval(() => {
      if (state.tts.sleepDeadline > 0 && Date.now() >= state.tts.sleepDeadline) {
        state.tts.sleepExpired = true;
        clearInterval(state.tts.sleepIntervalId);
        state.tts.sleepIntervalId = null;
      }
    }, 1000);
  }

  function formatSleepRemaining() {
    if (!state.tts.sleepDeadline || state.tts.sleepMinutes <= 0) return "";
    const remSec = Math.max(0, Math.ceil((state.tts.sleepDeadline - Date.now()) / 1000));
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    return isEn() ? ` | Sleep ${m}:${String(s).padStart(2, "0")}` : `｜睡眠定時 ${m}:${String(s).padStart(2, "0")}`;
  }

  function stopAudioPlayer() {
    if (state.tts.audioPlayer) {
      try {
        state.tts.audioPlayer.onplay = null;
        state.tts.audioPlayer.onended = null;
        state.tts.audioPlayer.onerror = null;
        state.tts.audioPlayer.pause();
        state.tts.audioPlayer.removeAttribute("src");
        state.tts.audioPlayer.load();
      } catch {}
      state.tts.audioPlayer = null;
    }
    state.tts.authorAudioSrc = "";
  }

  function speakPage(pno) {
    const pageItems = (state.tts.spreadParagraphs || state.tts.paragraphs || []).filter((p) => p.page === pno);
    const customUrl = state.tts.customPageAudio[pno];
    if (customUrl) {
      stopSpeech();
      state.tts.speaking = true;
      state.tts.paused = false;
      state.tts.ttsMode = "custom_audio";
      state.tts.activePage = pno;
      state.tts.paragraphs = pageItems.slice();
      state.tts.paraIndex = 0;
      el.btnPause.textContent = "暫停";
      playAudioTrack(customUrl, `第 ${pno} 頁個人錄音`, true, "custom_audio");
      return;
    }
    startSpeechQueue(pno, state.tts.spreadParagraphs || state.tts.paragraphs || []);
  }

  function speakFromParagraph(startIndex) {
    clearPauseTimeout();
    stopAudioPlayer();
    state.tts.currentUtterance = null;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const activePage = state.tts.activePage ?? state.page;
    const customUrl = state.tts.customPageAudio[activePage];
    if (customUrl) {
      state.tts.speaking = true;
      state.tts.paused = false;
      state.tts.ttsMode = "custom_audio";
      el.btnPause.textContent = "暫停";
      playAudioTrack(customUrl, "自訂本人錄音", true, "custom_audio");
      return;
    }

    const paras = state.tts.paragraphs || [];
    if (paras.length === 0) {
      el.footerTts.textContent = isEn() ? "No readable text on this page" : "本頁無可朗讀文字";
      return;
    }

    const idx = Math.max(0, Math.min(paras.length - 1, startIndex || 0));
    state.tts.paraIndex = idx;
    state.tts.speaking = true;
    state.tts.paused = false;
    syncPlayButtonsUI();
    speakCurrentParagraph();
  }

  function getEffectiveAudioPlaybackRate(modeTag) {
    const raw = modeTag === "author_audio" ? state.tts.rate / 1.04 : state.tts.rate;
    return Math.max(0.65, Math.min(1.5, Number(raw.toFixed(3))));
  }

  function playAudioTrack(srcUrl, voiceLabel, isWholePageCustom, modeTag) {
    stopAudioPlayer();
    const audio = new Audio(versionedAssetUrl(srcUrl));
    audio.playbackRate = Math.min(2.0, getEffectiveAudioPlaybackRate(modeTag) * (state.tts.fastReadHeld ? 1.75 : 1));
    audio.volume = state.tts.volume;
    state.tts.audioPlayer = audio;
    state.tts.authorAudioSrc = srcUrl;
    state.tts.ttsMode = modeTag;

    const totalP = state.tts.paragraphs.length;
    const curNum = state.tts.paraIndex + 1;

    audio.onplay = function () {
      el.footerTts.textContent = isWholePageCustom
        ? `播放自訂錄音${formatSleepRemaining()}`
        : `分段朗讀 ${curNum}/${totalP}：${voiceLabel}${formatSleepRemaining()}`;
    };
    audio.onended = function () {
      if (audio !== state.tts.audioPlayer || !state.tts.speaking) return;
      stopAudioPlayer();
      document.querySelectorAll(".part-hit.speaking").forEach(btn => btn.classList.remove("speaking"));
      if (isWholePageCustom) {
        stopSpeech();
        el.footerTts.textContent = isEn() ? "Finished reading page" : "本頁朗讀完成";
        return;
      }
      el.footerTts.textContent = isEn() ? `Paragraph ${curNum}/${totalP} done, pausing…${formatSleepRemaining()}` : `段落 ${curNum}/${totalP} 結束，自然停頓中…${formatSleepRemaining()}`;
      state.tts.paraIndex += 1;
      clearPauseTimeout();
      state.tts.pauseTimeoutId = setTimeout(() => {
        speakCurrentParagraph();
      }, state.tts.pauseBetweenMs);
    };
    audio.onerror = function () {
      if (audio !== state.tts.audioPlayer) return;
      stopAudioPlayer();
      if (!isWholePageCustom && !state.tts.paragraphs[state.tts.paraIndex]?.usedFallback && state.tts.speaking && "speechSynthesis" in window) {
        const para = state.tts.paragraphs[state.tts.paraIndex];
        const norm = isEn() ? para.speakText : window.UrchinPronunciation.normalizeForSpeech(para.speakText, state.tts.usePronunciation);
        state.tts.ttsMode = "web_speech";
        state.tts.subChunks = splitSubChunks(norm);
        state.tts.subIndex = 0;
        speakNextSubChunk();
      } else {
        stopSpeech();
      }
    };
    audio.play().catch(() => {
      if (audio.onerror) audio.onerror();
    });
  }

  // Corrected recordings are separate from the archival narration.
  const revisedTracks = new Set([
    "en_p10_cap_0",
    "en_p10_labels_0",
    "en_p11_cap_0",
    "en_p11_labels_0",
    "en_p12_cap_0",
    "en_p12_labels_0",
    "en_p12_part_0",
    "en_p12_part_1",
    "en_p12_part_2",
    "en_p12_part_3",
    "en_p12_part_4",
    "en_p12_part_5",
    "en_p12_part_6",
    "en_p13_labels_0",
    "en_p13_para_0",
    "en_p13_para_1",
    "en_p14_labels_0",
    "en_p14_para_0",
    "en_p7_head",
    "en_p8_para_4",
    "en_p92_para_4",
    "en_p94_para_0",
    "en_p94_para_11",
    "en_p9_labels_0",
    "en_p9_para_0",
    "en_p9_para_1",
    "zh_p10_cap_0",
    "zh_p10_labels_0",
    "zh_p11_cap_0",
    "zh_p11_labels_0",
    "zh_p12_cap_0",
    "zh_p12_labels_0",
    "zh_p12_part_0",
    "zh_p12_part_1",
    "zh_p12_part_2",
    "zh_p12_part_3",
    "zh_p12_part_4",
    "zh_p12_part_5",
    "zh_p12_part_6",
    "zh_p13_labels_0",
    "zh_p13_para_0",
    "zh_p13_para_1",
    "zh_p14_labels_0",
    "zh_p14_para_0",
    "zh_p14_para_1",
    "zh_p16_para_0",
    "zh_p16_para_1",
    "zh_p17_para_0",
    "zh_p21_para_0",
    "zh_p21_para_1",
    "zh_p23_para_0",
    "zh_p24_para_0",
    "zh_p25_para_0",
    "zh_p25_para_1",
    "zh_p28_para_0",
    "zh_p28_para_1",
    "zh_p29_para_0",
    "zh_p30_para_0",
    "zh_p30_para_1",
    "zh_p31_para_0",
    "zh_p33_para_0",
    "zh_p33_para_1",
    "zh_p36_para_0",
    "zh_p36_para_1",
    "zh_p37_para_0",
    "zh_p38_para_0",
    "zh_p39_para_0",
    "zh_p40_para_0",
    "zh_p43_para_0",
    "zh_p43_para_1",
    "zh_p44_para_0",
    "zh_p44_para_2",
    "zh_p45_para_0",
    "zh_p48_para_0",
    "zh_p48_para_1",
    "zh_p49_para_0",
    "zh_p49_para_1",
    "zh_p50_para_0",
    "zh_p53_para_0",
    "zh_p53_para_1",
    "zh_p57_para_0",
    "zh_p58_para_0",
    "zh_p59_para_0",
    "zh_p60_para_0",
    "zh_p62_para_0",
    "zh_p63_para_0",
    "zh_p63_para_1",
    "zh_p63_para_2",
    "zh_p67_para_0",
    "zh_p67_para_1",
    "zh_p69_para_0",
    "zh_p70_para_0",
    "zh_p71_para_0",
    "zh_p72_para_0",
    "zh_p75_para_0",
    "zh_p81_para_0",
    "zh_p83_para_0",
    "zh_p83_para_1",
    "zh_p85_para_0",
    "zh_p85_para_1",
    "zh_p86_para_0",
    "zh_p87_para_0",
    "zh_p87_para_1",
    "zh_p87_para_2",
    "zh_p88_para_0",
    "zh_p88_para_1",
    "zh_p8_para_0",
    "zh_p8_para_1",
    "zh_p8_para_3",
    "zh_p8_para_4",
    "zh_p90_para_0",
    "zh_p90_para_1",
    "zh_p91_para_0",
    "zh_p92_para_3",
    "zh_p92_para_4",
    "zh_p92_para_6",
    "zh_p93_para_0",
    "zh_p93_para_2",
    "zh_p93_para_7",
    "zh_p94_para_0",
    "zh_p94_para_11",
    "zh_p94_para_6",
    "zh_p94_para_8",
    "zh_p94_para_9",
    "zh_p95_para_12",
    "zh_p95_para_3",
    "zh_p95_para_4",
    "zh_p95_para_5",
    "zh_p95_para_9",
    "zh_p96_para_1",
    "zh_p96_para_2",
    "zh_p96_para_4",
    "zh_p96_para_6",
    "zh_p96_para_7",
    "zh_p96_para_9",
    "zh_p9_labels_0",
    "zh_p9_para_0",
    "zh_p9_para_1"
  ]);
  function speakCurrentParagraph() {
    if (!state.tts.speaking) return;

    if (state.tts.sleepExpired) {
      stopSpeech();
      el.footerTts.textContent = isEn() ? "Sleep timer ended. Good night!" : "睡眠定時已到，已柔和停止朗讀（晚安）";
      return;
    }

    const paras = state.tts.paragraphs;
    if (state.tts.paraIndex >= paras.length) {
      const finishedPage = state.tts.activePage;
      stopSpeech();
      el.footerTts.textContent = isEn() ? `Finished reading page ${finishedPage || ""}` : `第 ${finishedPage || ""} 頁朗讀完成`;
      return;
    }

    const para = paras[state.tts.paraIndex];
    highlightSpeakingParagraph();
    syncPlayButtonsUI();

    // 1. A版 Li Lianying studio-aligned radio voice on P05; B版 Mature Taiwanese Female Voice on P05
    if (para.page === 5 && para.voiceKind === "author") {
      if (state.tts.useAuthorVoice && para.audio) {
        playAudioTrack(para.audio, isEn() ? "Foreword Narration (English)" : "李蓮英口語朗讀", false, "author_audio");
        return;
      }
      if (!state.tts.useAuthorVoice && para.audioFemale) {
        const label = isEn() ? "Foreword Narration (English)" : (para.audioFemale === para.audio ? "推薦序朗讀（作者口語版）" : "成熟廣播女聲（B版）");
        playAudioTrack(para.audioFemale, label, false, "neural_audio");
        return;
      }
    }

    // 2. Warm mature female narrator MP3 across all remaining pages
    // A pronunciation dictionary cannot change an already recorded MP3.
    // Use local speech only when an appropriate voice is actually available.
    const trackId = (isEn() ? "en_" : "zh_") + para.uid.replace(/(_part_\d+)_\d+$/, "$1");
    if (revisedTracks.has(trackId) && (state.tts.useNeuralVoice || !("speechSynthesis" in window))) {
      playAudioTrack("assets/voice-v05/" + trackId + ".mp3", isEn() ? "Atlas narration" : "圖冊朗讀", false, "neural_audio");
      return;
    }
    const correctionLang = isEn() ? /^en/i : /^zh[-_](TW|Hant)/i;
    const hasVoice = state.tts.voices.some(v => correctionLang.test(v.lang) && (v.localService || para.revised));
    const corrected = para.revised || (!isEn() && state.tts.usePronunciation && /[殼壳殻]/.test(para.speakText));
    if (!(corrected && hasVoice) && state.tts.useNeuralVoice && para.audio && para.voiceKind !== "author") {
      playAudioTrack(para.audio, isEn() ? "English Narrator" : "成熟廣播女聲", false, "neural_audio");
      return;
    }

    // 3. Fallback to system Web Speech API
    if (!("speechSynthesis" in window)) {
      stopSpeech();
      return;
    }

    const normalized = isEn()
      ? (para.speakText || "").trim()
      : window.UrchinPronunciation.normalizeForSpeech(para.speakText, state.tts.usePronunciation);
    if (isEn() ? !normalized : !window.UrchinPronunciation.hasReadableText(normalized)) {
      state.tts.paraIndex += 1;
      speakCurrentParagraph();
      return;
    }

    state.tts.ttsMode = "web_speech";
    state.tts.subChunks = splitSubChunks(normalized);
    state.tts.subIndex = 0;
    speakNextSubChunk();
  }

  function speakNextSubChunk() {
    if (!state.tts.speaking || state.tts.paused) return;
    if (state.tts.subIndex >= state.tts.subChunks.length) {
      state.tts.currentUtterance = null;
      document.querySelectorAll(".part-hit.speaking").forEach(btn => btn.classList.remove("speaking"));
      const totalP = state.tts.paragraphs.length;
      const curNum = state.tts.paraIndex + 1;
      el.footerTts.textContent = isEn() ? `Paragraph ${curNum}/${totalP} done, pausing…${formatSleepRemaining()}` : `段落 ${curNum}/${totalP} 結束，停頓中…${formatSleepRemaining()}`;
      state.tts.paraIndex += 1;
      clearPauseTimeout();
      state.tts.pauseTimeoutId = setTimeout(() => {
        speakCurrentParagraph();
      }, state.tts.pauseBetweenMs);
      return;
    }

    const chunkText = state.tts.subChunks[state.tts.subIndex];
    speakWebSpeechChunk(chunkText);
  }

  function speakWebSpeechChunk(chunkText) {
    if (!state.tts.speaking || !chunkText) return;
    const utter = new SpeechSynthesisUtterance(chunkText);
    state.tts.currentUtterance = utter;
    state.tts.currentChunkText = chunkText;
    state.tts.currentChunkOffset = 0;
    const selected = state.tts.voices.find(v => v.voiceURI === state.tts.selectedVoiceURI);
    const language = isEn() ? /^en/i : /^zh[-_](TW|Hant)/i;
    const deviceVoice = state.tts.voices.find(v => v.localService && language.test(v.lang));
    const chosen = selected && language.test(selected.lang) && (selected.localService || state.tts.userSelectedVoice)
      ? selected : deviceVoice || state.tts.voices.find(v => language.test(v.lang));
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang || (isEn() ? "en-US" : "zh-TW");
    } else {
      utter.lang = isEn() ? "en-US" : "zh-TW";
    }
    utter.rate = Math.min(2.0, state.tts.rate * (state.tts.fastReadHeld ? 1.75 : 1));
    utter.pitch = state.tts.pitch;
    utter.volume = state.tts.volume;

    utter.onboundary = function (ev) {
      if (Number.isFinite(ev.charIndex)) state.tts.currentChunkOffset = Math.max(0, Math.min(chunkText.length, ev.charIndex));
    };
    utter.onstart = function () {
      if (state.tts.currentUtterance !== utter) return;
      const totalP = state.tts.paragraphs.length;
      const curNum = state.tts.paraIndex + 1;
      el.footerTts.textContent = isEn() ? `Reading ${curNum}/${totalP}: ${chosen ? chosen.name : "en-US"}${formatSleepRemaining()}` : `分段朗讀 ${curNum}/${totalP}：${chosen ? chosen.name : "zh-TW"}${formatSleepRemaining()}`;
    };
    utter.onend = function () {
      if (state.tts.currentUtterance !== utter || !state.tts.speaking) return;
      state.tts.subIndex += 1;
      speakNextSubChunk();
    };
    utter.onerror = function (ev) {
      if (state.tts.currentUtterance !== utter) return;
      if (ev.error === "canceled" || ev.error === "interrupted") return;
      const row = state.tts.paragraphs[state.tts.paraIndex];
      if (state.tts.subIndex === 0 && row?.audio && !row.usedFallback && !revisedTracks.has((isEn() ? "en_" : "zh_")+row.uid) && state.tts.useNeuralVoice) {
        state.tts.currentUtterance = null;
        state.tts.paragraphs[state.tts.paraIndex] = { ...row, usedFallback:true };
        playAudioTrack(row.audio, isEn() ? "Original narration" : "原始朗讀", false, "neural_audio");
        return;
      }
      stopSpeech();
      el.footerTts.textContent = isEn() ? `Audio error: ${ev.error || "unknown"}` : `朗讀錯誤：${ev.error || "未知"}`;
    };

    window.speechSynthesis.speak(utter);
  }

  function setFastReadHeld(held) {
    const next = !!held && state.tts.speaking && !state.tts.paused;
    if (state.tts.fastReadHeld === next) return;
    state.tts.fastReadHeld = next;
    el.spread.classList.toggle("reading-fast",next);
    if (el.btnFastForward) {
      el.btnFastForward.classList.toggle("active", next);
      el.btnFastForward.setAttribute("aria-pressed", next ? "true" : "false");
    }
    const multiplier = next ? 1.75 : 1;
    if (state.tts.audioPlayer) {
      state.tts.audioPlayer.playbackRate = Math.min(2.0, getEffectiveAudioPlaybackRate(state.tts.ttsMode) * multiplier);
      return;
    }
    // Web Speech rates are sampled at utterance start. Never restart a word.
  }

  function togglePauseSpeech() {
    setFastReadHeld(false);
    if (!state.tts.speaking) return;
    if (state.tts.audioPlayer) {
      if (state.tts.paused) {
        state.tts.audioPlayer.play().catch(() => {});
        state.tts.paused = false;
        el.footerTts.textContent = isEn() ? "Resuming narration" : "繼續柔和朗讀";
      } else {
        clearPauseTimeout();
        state.tts.audioPlayer.pause();
        state.tts.paused = true;
        el.footerTts.textContent = isEn() ? "Paused (click again to resume)" : "已暫停朗讀（再按一下即可繼續）";
      }
      syncPlayButtonsUI();
      return;
    }
    if (!("speechSynthesis" in window)) return;
    if (state.tts.paused) {
      window.speechSynthesis.resume();
      state.tts.paused = false;
      if (!state.tts.currentUtterance) speakCurrentParagraph();
      el.footerTts.textContent = isEn() ? "Resuming narration" : "繼續柔和朗讀";
    } else {
      clearPauseTimeout();
      window.speechSynthesis.pause();
      state.tts.paused = true;
      el.footerTts.textContent = isEn() ? "Paused (click again to resume)" : "已暫停朗讀（再按一下即可繼續）";
    }
    syncPlayButtonsUI();
  }

  function stopSpeech() {
    state.tts.currentUtterance = null;
    clearPauseTimeout();
    stopAudioPlayer();
    state.tts.speaking = false;
    state.tts.paused = false;
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    state.tts.ttsMode = "idle";
    state.tts.subChunks = [];
    state.tts.subIndex = 0;
    setFastReadHeld(false);
    state.tts.currentChunkText = "";
    state.tts.currentChunkOffset = 0;
    state.tts.paragraphs = [];
    state.tts.activePage = null;
    state.tts.paraIndex = 0;
    syncPlayButtonsUI();
    highlightSpeakingParagraph();
    el.footerTts.textContent = isEn() ? "Audio ready" : "語音就緒";
  }

  function applyBedtimePreset(enable) {
    state.bedtimeTheme = enable;
    document.body.classList.toggle("bedtime-theme", enable);
    el.btnBedtimePreset.classList.toggle("active", enable);
    if (enable) {
      state.tts.rate = 0.86;
      state.tts.pauseBetweenMs = 1500;

      el.rateSlider.value = "0.86";
      el.rateLabel.textContent = "0.86x";
      el.pauseBetweenSelect.value = "1500";
      if (state.tts.sleepMinutes === 0) {
        el.sleepTimerSelect.value = "30";
        startSleepTimer(30);
      }
    }
    renderSpread();
  }

  function adjustFontSize(delta) {
    state.magFontSize = Number(Math.max(11, Math.min(22, state.magFontSize + delta)).toFixed(1));
    state.textFontSize = state.magFontSize;
    el.fontSizeLabel.textContent = `${state.magFontSize}px`;
    el.textPanelBody.style.fontSize = `${state.textFontSize}px`;
    document.querySelectorAll(".mag-page").forEach((m) => {
      m.style.setProperty("--mag-font-size", `${state.magFontSize}px`);
    });
    requestAnimationFrame(() => autoFitMagazinePages());
  }

  // =========================================================
  // Wire UI Events
  // =========================================================
  el.btnToggleSidebar.addEventListener("click", () => setSidebarOpen(!state.sidebarOpen));
  el.btnCloseSidebar.addEventListener("click", () => setSidebarOpen(false));

  el.btnViewMagazine.addEventListener("click", () => setViewMode("magazine"));
  el.btnViewScan.addEventListener("click", () => setViewMode("scan"));

  el.btnExpandText.addEventListener("click", () => {
    if (state.viewMode !== "magazine") setViewMode("magazine");
    state.expandFullText = !state.expandFullText;
    renderSpread();
  });

  el.btnToggleSettings.addEventListener("click", () => {
    state.settingsOpen = !state.settingsOpen;
    el.settingsDrawer.classList.toggle("collapsed", !state.settingsOpen);
    el.btnToggleSettings.classList.toggle("active", state.settingsOpen);
    if (state.zoomMode !== "custom") renderSpread();
  });

  el.btnToggleTextPanel.addEventListener("click", () => {
    setTextPanelOpen(!state.textPanelOpen);
    renderSpread();
  });
  el.btnCloseTextPanel.addEventListener("click", () => {
    setTextPanelOpen(false);
    if (state.zoomMode !== "custom") renderSpread();
  });

  el.btnBedtimePreset.addEventListener("click", () => applyBedtimePreset(!state.bedtimeTheme));

  el.btnFontSmaller.addEventListener("click", () => adjustFontSize(-1));
  el.btnFontLarger.addEventListener("click", () => adjustFontSize(1));
  el.btnTextSmaller.addEventListener("click", () => adjustFontSize(-1));
  el.btnTextLarger.addEventListener("click", () => adjustFontSize(1));

  el.tabToc.addEventListener("click", () => {
    state.sidebarTab = "toc";
    renderSidebar();
  });
  el.tabThumbs.addEventListener("click", () => {
    state.sidebarTab = "thumbs";
    renderSidebar();
  });
  el.tabSearch.addEventListener("click", () => {
    state.sidebarTab = "search";
    renderSidebar();
  });

  el.btnFirst.addEventListener("click", () => goToPage(1));
  if (el.btnReturnToc) el.btnReturnToc.addEventListener("click", returnToContents);
  el.btnLast.addEventListener("click", () => goToPage(TOTAL));
  if (el.btnSideFirst) el.btnSideFirst.addEventListener("click", () => goToPage(1));
  if (el.btnSideLast) el.btnSideLast.addEventListener("click", () => goToPage(TOTAL));
  el.btnPrev.addEventListener("click", () => stepPage("prev"));
  el.btnNext.addEventListener("click", () => stepPage("next"));

  el.btnGoPage.addEventListener("click", () => goToPage(el.inputPage.value));
  el.inputPage.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") goToPage(el.inputPage.value);
  });

  el.btnModeSingle.addEventListener("click", () => {
    state.mode = "single";
    try { window.localStorage.setItem("urchinAtlasMode", state.mode); } catch {}
    saveEbookSession({ mode: state.mode });
    renderSpread();
  });
  el.btnModeDouble.addEventListener("click", () => {
    state.mode = "double";
    try { window.localStorage.setItem("urchinAtlasMode", state.mode); } catch {}
    saveEbookSession({ mode: state.mode });
    renderSpread();
  });

  el.btnZoomIn.addEventListener("click", () => {
    state.zoomMode = "custom";
    state.zoom = Math.min(3.2, state.zoom * 1.2);
    renderSpread();
  });
  el.btnZoomOut.addEventListener("click", () => {
    const pages = getSpreadPages(state.page, state.mode);
    const fitZ = computeFitPageZoom(pages);
    const nextZ = Math.max(0.30, state.zoom / 1.2);
    if (nextZ <= fitZ * 1.03) {
      state.zoomMode = "fitPage";
    } else {
      state.zoomMode = "custom";
      state.zoom = nextZ;
    }
    renderSpread();
  });
  el.btnZoom100.addEventListener("click", () => {
    state.zoomMode = "custom";
    state.zoom = 1.0;
    renderSpread();
  });
  el.btnFitWidth.addEventListener("click", () => {
    state.zoomMode = "fitWidth";
    renderSpread();
  });
  el.btnFitPage.addEventListener("click", () => {
    state.zoomMode = "fitPage";
    renderSpread();
  });

  el.btnPanMode.addEventListener("click", () => {
    state.panMode = true;
    updatePanSelectUI();
  });
  el.btnSelectMode.addEventListener("click", () => {
    state.panMode = false;
    updatePanSelectUI();
  });

  el.chkEnhanced.addEventListener("change", () => {
    state.useEnhanced = el.chkEnhanced.checked;
    if (state.useEnhanced && state.viewMode !== "scan") {
      setViewMode("scan");
    } else {
      renderSpread();
    }
  });

  function triggerSearch() {
    state.searchQuery = el.inputSearch.value;
    setSidebarOpen(true);
    state.sidebarTab = "search";
    renderSidebar();
    renderSpread();
  }

  el.btnSearch.addEventListener("click", triggerSearch);
  el.inputSearch.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") triggerSearch();
  });

  el.voiceSelect.addEventListener("change", () => {
    state.tts.selectedVoiceURI = el.voiceSelect.value;
    state.tts.userSelectedVoice = true;
  });

  el.btnSpeak.addEventListener("click", () => {
    if (state.tts.speaking) {
      togglePauseSpeech();
      return;
    }
    speakPage(state.page);
  });

  if (el.btnFastForward) {
    const releaseFast = () => setFastReadHeld(false);
    el.btnFastForward.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      if (!state.tts.speaking) speakPage(state.page);
      setFastReadHeld(true);
      try { el.btnFastForward.setPointerCapture(ev.pointerId); } catch {}
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => el.btnFastForward.addEventListener(eventName, releaseFast));
    ["pointerup", "pointercancel"].forEach((eventName) => window.addEventListener(eventName, releaseFast, true));
    el.btnFastForward.addEventListener("keydown", (ev) => {
      if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) {
        ev.preventDefault();
        if (!state.tts.speaking) speakPage(state.page);
        setFastReadHeld(true);
      }
    });
    el.btnFastForward.addEventListener("keyup", (ev) => {
      if (ev.key === " " || ev.key === "Enter") releaseFast();
    });
    window.addEventListener("blur", releaseFast);
    document.addEventListener("visibilitychange", () => { if (document.hidden) releaseFast(); });
    el.btnFastForward.addEventListener("contextmenu", (ev) => ev.preventDefault());
  }

  el.btnPrevPara.addEventListener("click", () => {
    const prevIdx = Math.max(0, state.tts.paraIndex - 1);
    speakFromParagraph(prevIdx);
  });
  el.btnNextPara.addEventListener("click", () => {
    const nextIdx = Math.min(Math.max(0, state.tts.paragraphs.length - 1), state.tts.paraIndex + 1);
    speakFromParagraph(nextIdx);
  });
  el.btnPause.addEventListener("click", togglePauseSpeech);
  el.btnStop.addEventListener("click", stopSpeech);

  el.rateSlider.addEventListener("input", () => {
    state.tts.rate = Number(el.rateSlider.value);
    el.rateLabel.textContent = `${state.tts.rate.toFixed(2)}x`;
    if (state.tts.audioPlayer) {
      state.tts.audioPlayer.playbackRate = Math.min(2, getEffectiveAudioPlaybackRate(state.tts.ttsMode) * (state.tts.fastReadHeld ? 1.75 : 1));
    }
  });
  el.pitchSlider.addEventListener("input", () => {
    state.tts.pitch = Number(el.pitchSlider.value);
    el.pitchLabel.textContent = state.tts.pitch.toFixed(2);
  });
  el.pauseBetweenSelect.addEventListener("change", () => {
    state.tts.pauseBetweenMs = Number(el.pauseBetweenSelect.value);
  });
  el.sleepTimerSelect.addEventListener("change", () => {
    startSleepTimer(Number(el.sleepTimerSelect.value));
  });
  el.chkPronounce.addEventListener("change", () => {
    state.tts.usePronunciation = el.chkPronounce.checked;
  });
  if (el.chkAuthorVoice) el.chkAuthorVoice.addEventListener("change", () => {
    setAuthorVoiceMode(el.chkAuthorVoice.checked);
  });
  el.chkNeuralVoice.addEventListener("change", () => {
    state.tts.useNeuralVoice = el.chkNeuralVoice.checked;
  });
  if (el.chkFlipSfx) {
    el.chkFlipSfx.addEventListener("change", () => {
      state.flipSfxEnabled = el.chkFlipSfx.checked;
    });
  }

  el.btnLoadCustomAudio.addEventListener("click", () => {
    el.inputCustomAudio.click();
  });
  el.inputCustomAudio.addEventListener("change", () => {
    const f = el.inputCustomAudio.files && el.inputCustomAudio.files[0];
    if (!f) return;
    if (state.tts.customPageAudio[state.page]) {
      URL.revokeObjectURL(state.tts.customPageAudio[state.page]);
    }
    state.tts.customPageAudio[state.page] = URL.createObjectURL(f);
    speakPage(state.page);
  });
  el.btnCloseBanner.addEventListener("click", hideBanner);

  el.btnCloseLightbox.addEventListener("click", closeLightbox);
  if (el.btnLbZoomIn) {
    el.btnLbZoomIn.addEventListener("click", () => applyLightboxZoom((lbZoom || 1.0) * 1.25));
  }
  if (el.btnLbZoomOut) {
    el.btnLbZoomOut.addEventListener("click", () => {
      const next = (lbZoom || 1.0) / 1.25;
      applyLightboxZoom(next <= 0.98 ? 0 : next);
    });
  }
  if (el.btnLbFit) {
    el.btnLbFit.addEventListener("click", () => applyLightboxZoom(0));
  }
  if (el.lightboxBody) {
    const lbPointers = new Map();
    let lbPinchStartDistance = 0;
    let lbPinchStartZoom = 1;
    const pointDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    el.lightboxBody.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType !== "touch") return;
      lbPointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (lbPointers.size === 2) {
        ev.preventDefault();
        const [a, b] = [...lbPointers.values()];
        lbPinchStartDistance = Math.max(1, pointDistance(a, b));
        lbPinchStartZoom = lbZoom > 0 ? lbZoom : 1;
        applyLightboxZoom(lbPinchStartZoom);
      }
    }, { passive: false });
    el.lightboxBody.addEventListener("pointermove", (ev) => {
      if (!lbPointers.has(ev.pointerId) || lbPointers.size !== 2) return;
      ev.preventDefault();
      lbPointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const points = [...lbPointers.values()];
      const next = lbPinchStartZoom * pointDistance(points[0], points[1]) / lbPinchStartDistance;
      applyLightboxZoom(next <= 0.72 ? 0 : next);
    }, { passive: false });
    const clearLbPointer = (ev) => {
      lbPointers.delete(ev.pointerId);
      if (lbPointers.size < 2) lbPinchStartDistance = 0;
    };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => el.lightboxBody.addEventListener(eventName, clearLbPointer));
    el.lightboxBody.addEventListener(
      "wheel",
      (ev) => {
        if (el.lightbox.hidden) return;
        ev.preventDefault();
        const cur = lbZoom > 0 ? lbZoom : 1.0;
        const factor = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
        const next = cur * factor;
        if (ev.deltaY > 0 && next < 0.72) {
          applyLightboxZoom(0);
        } else {
          applyLightboxZoom(next);
        }
      },
      { passive: false }
    );
    el.lightboxBody.addEventListener("mousedown", (ev) => {
      if (ev.button === 1) {
        ev.preventDefault();
        applyLightboxZoom(lbZoom >= 1.5 ? 0 : 2.0);
        return;
      }
      if (ev.button === 0 && lbZoom > 0) {
        lbPanActive = true;
        lbPanStart = {
          x: ev.clientX,
          y: ev.clientY,
          sl: el.lightboxBody.scrollLeft,
          st: el.lightboxBody.scrollTop,
        };
        el.lightboxBody.classList.add("lb-panning");
      }
    });
    window.addEventListener("mousemove", (ev) => {
      if (!lbPanActive || !lbPanStart || !el.lightboxBody) return;
      el.lightboxBody.scrollLeft = lbPanStart.sl - (ev.clientX - lbPanStart.x);
      el.lightboxBody.scrollTop = lbPanStart.st - (ev.clientY - lbPanStart.y);
    });
    window.addEventListener("mouseup", () => {
      if (lbPanActive && el.lightboxBody) {
        lbPanActive = false;
        el.lightboxBody.classList.remove("lb-panning");
      }
    });
  }
  if (el.btnLbFullscreen) el.btnLbFullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (el.lightbox.requestFullscreen) await el.lightbox.requestFullscreen();
    } catch {}
  });
  el.lightbox.addEventListener("click", (ev) => {
    if (ev.target === el.lightbox) closeLightbox();
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !el.lightbox.hidden) {
      closeLightbox();
      return;
    }
    if (ev.target && /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
    if (ev.key === "ArrowRight" || ev.key === "PageDown") {
      stepPage("next");
    } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
      stepPage("prev");
    }
  });

  window.addEventListener("resize", () => {
    if (state.zoomMode !== "custom") renderSpread();
  });

  // Init Fallback Voices
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = populateVoices;
    populateVoices();
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (state.tts.voices.length > 0 || tries >= 12) {
        clearInterval(timer);
      } else {
        populateVoices();
      }
    }, 150);
  } else {
    populateVoices();
  }

  if (el.btnToggleLang) {
    el.btnToggleLang.addEventListener("click", () => {
      setLanguage(state.lang === "en" ? "zh" : "en");
    });
  }

  const dockToggle = document.getElementById("btnToggleDock");
  const dock = document.querySelector(".bottom-dock");
  function updateDockToggle() {
    if (!dockToggle || !dock) return;
    const open = dock.classList.contains("dock-expanded");
    dockToggle.setAttribute("aria-expanded", String(open));
    dockToggle.title = isEn() ? (open ? "Hide more tools" : "Show more tools") : (open ? "收合更多工具" : "展開更多工具");
    dockToggle.setAttribute("aria-label", dockToggle.title);
  }
  if (dockToggle && dock) {
    dockToggle.addEventListener("click", () => {
      dock.classList.toggle("dock-expanded");
      updateDockToggle();
      saveEbookSession({ dockExpanded: dock.classList.contains("dock-expanded") });
      requestAnimationFrame(() => renderSpread());
    });
  }
  const backHomeLink = document.getElementById("btnBackHome");
  if (backHomeLink) {
    backHomeLink.addEventListener("click", () => saveEbookSession());
  }
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveEbookSession();
  });
  window.addEventListener("pagehide", () => saveEbookSession());

  window.EBOOK_APP = {
    setLanguage: (l) => setLanguage(l),
    getLang: () => state.lang,
    goToPage: (p) => goToPage(p),
    speakPage: (p) => speakPage(p),
    setViewMode: (m) => setViewMode(m),
    getState: () => ({
      page: state.page,
      total: TOTAL,
      mode: state.mode,
      viewMode: state.viewMode,
      zoomMode: state.zoomMode,
      zoom: Number(state.zoom.toFixed(3)),
      expandFullText: state.expandFullText,
      panMode: state.panMode,
      useEnhanced: state.useEnhanced,
      sidebarOpen: state.sidebarOpen,
      settingsOpen: state.settingsOpen,
      textPanelOpen: state.textPanelOpen,
      bedtimeTheme: state.bedtimeTheme,
      magFontSize: state.magFontSize,
      ttsSpeaking: state.tts.speaking,
      ttsPaused: state.tts.paused,
      activeSpeakingPage: getActiveSpeakingPage(),
      flipSfxEnabled: state.flipSfxEnabled,
      flipSfxCount: state.flipSfxCount,
      ttsMode: state.tts.ttsMode,
      authorAudioSrc: state.tts.authorAudioSrc,
      useAuthorVoice: state.tts.useAuthorVoice,
      useNeuralVoice: state.tts.useNeuralVoice,
      ttsParaIndex: state.tts.paraIndex,
      ttsParaCount: state.tts.paragraphs.length,
      ttsRate: state.tts.rate,
      fastReadHeld: state.tts.fastReadHeld,
      ttsPlaybackRate: state.tts.audioPlayer ? Number(state.tts.audioPlayer.playbackRate.toFixed(3)) : null,
      ttsPauseBetweenMs: state.tts.pauseBetweenMs,
      ttsSleepMinutes: state.tts.sleepMinutes,
      selectedVoiceURI: state.tts.selectedVoiceURI,
      hasZhTw: state.tts.hasZhTw,
    }),
    getVoicesInfo: () =>
      (state.tts.voices || []).map((v) => ({
        name: v.name,
        lang: v.lang,
        localService: v.localService,
        voiceURI: v.voiceURI,
      })),
    normalizeSpeechText: (txt) =>
      window.UrchinPronunciation.normalizeForSpeech(txt, state.tts.usePronunciation),
    checkEmptySpeechGuard: (txt) => window.UrchinPronunciation.hasReadableText(txt),
  };

  try {
    const savedSession = loadEbookSession();
    if (savedSession && savedSession.dockExpanded && dock) {
      dock.classList.add("dock-expanded");
    }
  } catch {}
  applyLanguageUI();
  updateDockToggle();
  syncAbToggleUI();
  setSidebarOpen(false);
  setTextPanelOpen(state.viewMode === "scan");
  renderSidebar();
  renderSpread();
  ebookStateReady = true;
})();



