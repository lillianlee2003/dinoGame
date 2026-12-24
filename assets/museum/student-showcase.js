// WSJE Fossil Hall — Student Showcase Renderer (V06.3)
// Security rules:
// - Explicit public field allowlist only (never reads or renders emails / teacher notes / pending rows).
// - Strict YouTube 11-char video ID validation (never injects arbitrary student iframe HTML).
// - Safe textContent insertion only (prevents XSS / HTML injection).
// - Cannot be bypassed by URL parameters.
(() => {
  'use strict';

  const root = document.getElementById('student-showcase');
  if (!root) return;

  const cfg = window.STUDENT_SHOWCASE_CONFIG || {};
  const htmlEl = document.documentElement;
  const isEn = () => htmlEl.lang.startsWith('en');
  const t = (zh, en) => (isEn() ? en : zh);

  const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
  const SAFE_HTTPS_RE = /^https:\/\//i;

  let loadedCourses = Array.isArray(cfg.courses) ? cfg.courses.slice() : [];
  let loadedWorks = [];
  let activeCourse = 'all';
  let loadError = false;
  let isTestPreview = false;

  function extractYouTubeId(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (YT_ID_RE.test(s)) return s;
    try {
      const u = new URL(s);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      if (host === 'youtu.be') {
        const id = u.pathname.replace(/^\/+/, '').split('/')[0];
        return YT_ID_RE.test(id) ? id : '';
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        const v = u.searchParams.get('v');
        if (v && YT_ID_RE.test(v)) return v;
        const m = /^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})(?:[/?#]|$)/.exec(u.pathname);
        if (m) return m[1];
      }
    } catch {}
    return '';
  }

  function sanitizeWork(raw) {
    if (!raw || typeof raw !== 'object') return null;
    // Enforce explicit teacher approval + public consent flags whenever present.
    if (Object.prototype.hasOwnProperty.call(raw, 'status') && raw.status !== 'approved' && raw.status !== '通過') {
      return null;
    }
    if (Object.prototype.hasOwnProperty.call(raw, 'consent') && raw.consent !== true && raw.consent !== '是' && raw.consent !== 'yes') {
      return null;
    }
    const ytId = extractYouTubeId(raw.youtubeId || raw.youtubeUrl || '');
    if (!ytId) return null;
    const title = String(raw.title || '').trim();
    if (!title) return null;
    const aspect = raw.aspect === '16:9' || raw.aspect === 'landscape' ? 'landscape' : 'portrait';
    // Strict allowlist output — emails, notes, phone numbers, or unknown keys are ALWAYS dropped.
    return {
      id: String(raw.id || ytId).trim().slice(0, 64),
      title: title.slice(0, 120),
      creator: String(raw.creator || '').trim().slice(0, 60) || t('匿名學員', 'Student Creator'),
      courseId: String(raw.courseId || 'ntu-2026-12-31').trim().slice(0, 64),
      courseName: String(raw.courseName || '').trim().slice(0, 120),
      youtubeId: ytId,
      aspect,
      summary: String(raw.summary || '').trim().slice(0, 800),
      publishedAt: String(raw.publishedAt || '').trim().slice(0, 24),
      isTest: Boolean(raw.isTest)
    };
  }

  function persistCourseState() {
    try {
      if (window.SITE_STATE_V062?.save) {
        window.SITE_STATE_V062.save({ showcaseCourse: activeCourse });
      }
    } catch {}
  }

  function restoreCourseState() {
    try {
      const saved = window.SITE_STATE_V062?.load?.();
      if (saved && typeof saved.showcaseCourse === 'string') {
        activeCourse = saved.showcaseCourse;
      }
    } catch {}
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function createPlaySvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '26');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M8 5v14l11-7z');
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    return svg;
  }

  function buildWorkCard(work) {
    const card = el('article', 'ss-card');
    card.dataset.workId = work.id;

    const media = el('div', 'ss-media ' + (work.aspect === 'landscape' ? 'is-landscape' : 'is-portrait'));
    const coverBtn = el('button', 'ss-cover-btn');
    coverBtn.type = 'button';
    coverBtn.setAttribute('aria-label', t('播放學員作品：', 'Play student film: ') + work.title);

    const img = document.createElement('img');
    img.src = `https://i.ytimg.com/vi/${work.youtubeId}/hqdefault.jpg`;
    img.alt = work.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    coverBtn.appendChild(img);

    const badge = el('span', 'ss-play-badge');
    badge.appendChild(createPlaySvg());
    coverBtn.appendChild(badge);

    coverBtn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${work.youtubeId}?rel=0&autoplay=1`;
      iframe.title = work.title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.setAttribute('allowfullscreen', '');
      media.replaceChildren(iframe);
    });

    media.appendChild(coverBtn);
    card.appendChild(media);

    const body = el('div', 'ss-card-body');
    const meta = el('div', 'ss-card-meta');
    const courseObj = loadedCourses.find(c => c.id === work.courseId);
    const courseLabel = courseObj ? (isEn() ? courseObj.en : courseObj.zh) : (work.courseName || '');
    if (courseLabel) meta.appendChild(el('span', '', courseLabel.split('｜').pop().split('|').pop().trim()));
    if (work.publishedAt) meta.appendChild(el('span', '', work.publishedAt));
    if (work.aspect === 'portrait') meta.appendChild(el('span', '', t('直式 9:16', 'Vertical 9:16')));
    else meta.appendChild(el('span', '', t('橫式 16:9', 'Landscape 16:9')));
    if (meta.childNodes.length) body.appendChild(meta);

    body.appendChild(el('h3', 'ss-card-title', work.title));
    body.appendChild(el('p', 'ss-card-creator', t('創作者：', 'Creator: ') + work.creator));

    if (work.summary) {
      const details = el('details', 'ss-summary-details');
      details.appendChild(el('summary', '', t('查看作品簡介', 'Read synopsis')));
      details.appendChild(el('p', '', work.summary));
      body.appendChild(details);
    }

    const fallback = el('a', 'ss-fallback-link', t('若無法嵌入播放，於 YouTube 開啟 ↗', 'Open on YouTube if embed fails ↗'));
    fallback.href = `https://www.youtube.com/watch?v=${work.youtubeId}`;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    body.appendChild(fallback);

    card.appendChild(body);
    return card;
  }

  function render() {
    root.replaceChildren();

    const banner = el('div', 'ss-banner');
    const copy = el('div', 'ss-banner-copy');
    copy.appendChild(el('span', 'ss-kicker', t('WSJE FOSSIL HALL · STUDENT SHOWCASE', 'WSJE FOSSIL HALL · STUDENT SHOWCASE')));
    copy.appendChild(el('h2', 'ss-title', t('學員作品展', 'Student Showcase')));
    copy.appendChild(el(
      'p',
      'ss-course-tag',
      t(
        '2026.12.31 國立臺灣大學地質科學系｜古沙錢海膽・動起來（Fossil Sand Dollars Alive — From Book to Animation）',
        'Dec 31, 2026 · NTU Dept. of Geosciences · Fossil Sand Dollars Alive — From Book to Animation'
      )
    ));
    banner.appendChild(copy);

    const actions = el('div', 'ss-actions');
    const validFormUrl = typeof cfg.formUrl === 'string' && SAFE_HTTPS_RE.test(cfg.formUrl.trim())
      ? cfg.formUrl.trim()
      : '';
    if (validFormUrl) {
      const submitLink = el('a', 'ss-btn ss-btn-submit', t('提交我的作品', 'Submit Your Work'));
      submitLink.href = validFormUrl;
      submitLink.target = '_blank';
      submitLink.rel = 'noopener noreferrer';
      submitLink.addEventListener('click', () => persistCourseState());
      actions.appendChild(submitLink);
    } else {
      const pendingPill = el(
        'span',
        'ss-status-pill',
        t('收件表單準備中（完成授權後開放）', 'Submission form opening soon')
      );
      pendingPill.setAttribute('role', 'status');
      actions.appendChild(pendingPill);
    }
    const backFilms = el('a', 'ss-btn ss-btn-outline', t('觀看古海膽科普影片', 'Watch Atlas Films'));
    backFilms.href = '#media';
    actions.appendChild(backFilms);
    banner.appendChild(actions);
    root.appendChild(banner);

    if (isTestPreview) {
      root.appendChild(el(
        'div',
        'ss-test-banner',
        t('測試預覽模式：以下為驗證發布／下架流程用之模擬資料，不會出現在正式公開網站。', 'Test preview mode: simulated items for verification only.')
      ));
    }

    if (loadError) {
      root.appendChild(el(
        'p',
        'ss-error-note',
        t('學員作品資料目前暫時無法連線，請稍後再試；網站其餘功能仍可正常使用。', 'Student showcase feed is temporarily unavailable. Other sections remain unaffected.')
      ));
    }

    // Show course filter buttons ONLY when works span 2+ distinct courses.
    const distinctCourses = Array.from(new Set(loadedWorks.map(w => w.courseId)));
    if (distinctCourses.length >= 2) {
      const filterRow = el('div', 'ss-filter-row');
      filterRow.setAttribute('role', 'group');
      filterRow.setAttribute('aria-label', t('課程分類篩選', 'Filter by course'));
      const mkBtn = (id, label) => {
        const b = el('button', 'ss-filter-btn', label);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(activeCourse === id));
        b.addEventListener('click', () => {
          activeCourse = id;
          persistCourseState();
          render();
        });
        return b;
      };
      filterRow.appendChild(mkBtn('all', t('全部課程', 'All courses')));
      distinctCourses.forEach(cid => {
        const co = loadedCourses.find(c => c.id === cid);
        filterRow.appendChild(mkBtn(cid, co ? (isEn() ? co.en : co.zh) : cid));
      });
      root.appendChild(filterRow);
    }

    const visibleWorks = activeCourse === 'all' || distinctCourses.length < 2
      ? loadedWorks
      : loadedWorks.filter(w => w.courseId === activeCourse);

    if (!visibleWorks.length) {
      const empty = el('div', 'ss-empty-card');
      empty.appendChild(el('h3', '', t('學員作品即將登場', 'Student creations coming soon.')));
      empty.appendChild(el(
        'p',
        '',
        t(
          '期待每一位學員的精彩創作，讓古生物知識透過短影音展現新的生命力。所有作品皆經教師審核並取得創作者公開同意後，才會在此展示；電子郵件與審核備註不會公開。',
          'We look forward to showcasing student short films that bring paleontology to life. Works appear here only after teacher approval and explicit creator consent; emails and private notes are never published.'
        )
      ));
      empty.appendChild(el(
        'p',
        'ss-empty-note',
        t(
          '未來也將持續擴充：玩石家短影音工作坊、化石與礦物科普創作、自然史數位圖冊製作、AI 科普動畫課程。',
          'Future collections will include WSJE workshops, fossil & mineral storytelling, digital natural-history atlases, and AI science animation courses.'
        )
      ));
      root.appendChild(empty);
    } else {
      const grid = el('div', 'ss-grid');
      visibleWorks.forEach(w => grid.appendChild(buildWorkCard(w)));
      root.appendChild(grid);
    }

    root.appendChild(el(
      'p',
      'ss-workflow-note',
      t(
        '※ 本展區與上方六支古海膽科普影片分開呈現。作品皆採延遲載入播放器，點擊封面後才載入影片，以維持手機閱讀流暢。',
        '※ Displayed separately from the six atlas science films above. Players load on click to keep mobile browsing smooth.'
      )
    ));
  }

  function applyFeedPayload(data, testFlag = false) {
    if (data && Array.isArray(data.courses) && data.courses.length) {
      loadedCourses = data.courses.filter(c => c && typeof c.id === 'string');
    }
    const rawWorks = data && Array.isArray(data.works) ? data.works : [];
    loadedWorks = rawWorks.map(sanitizeWork).filter(Boolean);
    isTestPreview = Boolean(testFlag);
    loadError = false;
    render();
  }

  async function fetchFeed() {
    const url = String(cfg.feedUrl || './data/student_showcase.json').trim();
    if (!url) {
      applyFeedPayload({ works: [] });
      return;
    }
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      applyFeedPayload(data, false);
    } catch {
      loadError = true;
      loadedWorks = [];
      render();
    }
  }

  // Test hook for local QA verification (never activates automatically from URL params).
  window.STUDENT_SHOWCASE_API = {
    renderMock: (payload) => applyFeedPayload(payload, true),
    clearMock: () => applyFeedPayload({ works: [] }, false),
    getVisibleCount: () => root.querySelectorAll('.ss-card').length,
    getState: () => ({ activeCourse, count: loadedWorks.length, loadError, formConfigured: Boolean(cfg.formUrl) })
  };

  document.addEventListener('DOMContentLoaded', () => {
    restoreCourseState();
    render();
    fetchFeed();
    new MutationObserver(render).observe(htmlEl, { attributes: true, attributeFilter: ['lang'] });
  });
})();
