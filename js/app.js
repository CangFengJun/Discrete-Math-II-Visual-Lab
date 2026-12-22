/* Main Application Controller: Routing, Theme, Global Search, Card Dual-Link Drawer & Terms Modal */
(function (root) {
  'use strict';

  const DM2 = (root.DM2 = root.DM2 || {});
  const { htmlEl } = DM2.Svg;

  const LAB_ORDER = ['overview', 'ch61', 'ch62', 'ch63', 'ch64', 'ch65', 'ch66', 'ch67', 'ch68', 'ch71', 'ch72'];

  const FILTER_TYPES = [
    { key: 'all', label: '全部' },
    { key: 'def', label: '定义/概念' },
    { key: 'thm', label: '定理/引理' },
    { key: 'prop', label: '性质/结论' },
    { key: 'example', label: '例题结论' },
    { key: 'supplement', label: '补充结论' },
    { key: 'handwriting', label: '手写补充' },
    { key: 'pitfall', label: '易错结论' },
    { key: 'note', label: '注意/说明' },
  ];

  const FONT_SCALE_MIN = 80;
  const FONT_SCALE_MAX = 180;
  const FONT_SCALE_STEP = 10;
  const FONT_SCALE_DEFAULT = 100;
  const STORAGE_FONT_SCALE = 'dm2_visual_lab_drawer_font_scale';
  const STORAGE_LAYOUT = 'dm2_visual_lab_drawer_layout';

  function getSearchTokens(q) {
    const trimmed = (q || '').trim().toLowerCase();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildHighlightRegex(tokens) {
    if (!tokens || tokens.length === 0) return null;
    const unique = Array.from(new Set(tokens)).sort((a, b) => b.length - a.length);
    return new RegExp(unique.map(escapeRegExp).join('|'), 'gi');
  }

  function highlightTextNodes(rootEl, regex) {
    if (!rootEl || !regex) return;
    const nodes = Array.from(rootEl.childNodes);
    for (const node of nodes) {
      if (node.nodeType === 3) {
        const text = node.nodeValue;
        if (!text) continue;
        regex.lastIndex = 0;
        let match = regex.exec(text);
        if (!match) continue;

        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        while (match) {
          if (match[0].length === 0) break;
          if (match.index > lastIdx) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
          }
          const mark = document.createElement('mark');
          mark.className = 'search-hit';
          mark.textContent = match[0];
          frag.appendChild(mark);
          lastIdx = match.index + match[0].length;
          match = regex.exec(text);
        }
        if (lastIdx < text.length) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        }
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        const tag = node.tagName;
        if (tag === 'MARK' || tag === 'SCRIPT' || tag === 'STYLE') continue;
        if (
          node.classList.contains('katex') ||
          node.classList.contains('katex-mathml') ||
          node.classList.contains('katex-html')
        ) {
          continue;
        }
        highlightTextNodes(node, regex);
      }
    }
  }

  function init() {
    const knowledge = root.DM2_KNOWLEDGE || { meta: {}, terminology: [], chapters: [] };
    const chapterMap = new Map(knowledge.chapters.map((c) => [c.id, c]));

    for (const ch of knowledge.chapters) {
      for (const card of ch.cards) {
        card._searchText = [
          card.chapterCode, ch.title, card.sectionTitle, card.subsectionTitle,
          card.badge, card.titlePlain, card.pageRef, card.bodyPlain,
        ].filter(Boolean).join(' ').toLowerCase();
      }
    }

    const navRail = document.getElementById('nav-rail');
    const stageMain = document.getElementById('stage-main');
    const drawer = document.getElementById('knowledge-drawer');
    const drawerTitle = document.getElementById('drawer-title');
    const drawerFilters = document.getElementById('drawer-filters');
    const drawerOutline = document.getElementById('drawer-outline');
    const drawerCardsWrap = document.getElementById('drawer-cards-wrap');
    const drawerCards = document.getElementById('drawer-cards');
    const btnDrawerTop = document.getElementById('btn-drawer-top');
    const searchInput = document.getElementById('global-search');
    const searchClear = document.getElementById('search-clear');
    const drawerSearch = document.getElementById('drawer-search');
    const drawerSearchClear = document.getElementById('drawer-search-clear');
    const btnTheme = document.getElementById('btn-theme');
    const btnDrawerTerms = document.getElementById('btn-drawer-terms');
    const btnDrawerTheme = document.getElementById('btn-drawer-theme');
    const btnDrawerBrowserFs = document.getElementById('btn-drawer-browser-fs');
    const btnDrawerToggle = document.getElementById('btn-drawer-toggle');
    const btnDrawerWiden = document.getElementById('btn-drawer-widen');
    const btnDrawerFullscreen = document.getElementById('btn-drawer-fullscreen');
    const btnDrawerClose = document.getElementById('btn-drawer-close');
    const btnFontDec = document.getElementById('btn-font-dec');
    const fontRange = document.getElementById('drawer-font-range');
    const btnFontReset = document.getElementById('btn-font-reset');
    const btnFontInc = document.getElementById('btn-font-inc');
    const btnLayoutGrid = document.getElementById('btn-layout-grid');
    const btnLayoutList = document.getElementById('btn-layout-list');
    const btnTerms = document.getElementById('btn-terms');
    const termsModal = document.getElementById('terms-modal');
    const termsBody = document.getElementById('terms-modal-body');
    const btnTermsClose = document.getElementById('btn-terms-close');
    const metaSub = document.getElementById('meta-subtitle');

    if (metaSub && knowledge.meta.totalCards) {
      const exPart = knowledge.meta.totalExample ? ` · ${knowledge.meta.totalExample} 例题` : '';
      const supPart = knowledge.meta.totalSupplement ? ` · ${knowledge.meta.totalSupplement} 补充` : '';
      metaSub.textContent = `6.1–7.5 全两章 · ${knowledge.meta.totalCards} 卡${exPart}${supPart} · ${knowledge.meta.totalHandwriting} 手写 · ${knowledge.meta.totalPitfall} 易错`;
    }
    if (knowledge.meta.totalCards) {
      if (searchInput) {
        searchInput.placeholder = `全局搜索 ${knowledge.meta.totalCards} 张卡片 / 定理 / 例题·补充结论 / 手写·易错（如 陪集、共轭、Stone、N₅）…`;
      }
      if (drawerSearch) {
        drawerSearch.placeholder = `全屏检索 ${knowledge.meta.totalCards} 张卡片 / 定理 / 例题·补充结论 / 手写·易错（支持空格多关键词，如 陪集 正规）…`;
      }
    }

    let currentLabId = 'overview';
    let currentController = null;
    let activeFilter = 'all';
    let searchQuery = '';
    let highlightedCardId = null;
    let drawerFullscreen = false;
    let drawerChapterScope = 'auto';
    let drawerLayout = 'grid';
    let drawerFontScale = FONT_SCALE_DEFAULT;

    // -------------------------------------------------------------------------
    // Theme Persistence (Academic Light default vs 3B1B Dark)
    // -------------------------------------------------------------------------
    function applyTheme(theme) {
      if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        btnTheme.textContent = '☀️ 学术白板';
        if (btnDrawerTheme) btnDrawerTheme.textContent = '☀️ 白板';
      } else {
        document.documentElement.removeAttribute('data-theme');
        btnTheme.textContent = '🌙 3B1B 暗色';
        if (btnDrawerTheme) btnDrawerTheme.textContent = '🌙 暗色';
      }
      try {
        localStorage.setItem('dm2_visual_lab_theme', theme);
      } catch (e) {}
    }

    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem('dm2_visual_lab_theme') || 'light';
    } catch (e) {}
    applyTheme(savedTheme);

    function toggleTheme() {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    }

    btnTheme.addEventListener('click', toggleTheme);
    if (btnDrawerTheme) btnDrawerTheme.addEventListener('click', toggleTheme);

    // -------------------------------------------------------------------------
    // Drawer Font Size Scaling (Persistent CSS Variable, Zero DOM Rebuild)
    // -------------------------------------------------------------------------
    function applyFontScale(pct) {
      const parsed = Number(pct);
      const clamped = Number.isFinite(parsed)
        ? Math.max(FONT_SCALE_MIN, Math.min(FONT_SCALE_MAX, Math.round(parsed)))
        : FONT_SCALE_DEFAULT;
      drawerFontScale = clamped;
      drawer.style.setProperty('--drawer-font-scale', String(drawerFontScale / 100));
      if (fontRange) fontRange.value = String(drawerFontScale);
      if (btnFontReset) {
        btnFontReset.textContent = `${drawerFontScale}%`;
        btnFontReset.classList.toggle('active', drawerFontScale !== FONT_SCALE_DEFAULT);
      }
      if (btnFontDec) btnFontDec.disabled = drawerFontScale <= FONT_SCALE_MIN;
      if (btnFontInc) btnFontInc.disabled = drawerFontScale >= FONT_SCALE_MAX;
      try {
        localStorage.setItem(STORAGE_FONT_SCALE, String(drawerFontScale));
      } catch (e) {}
    }

    let savedFontScale = FONT_SCALE_DEFAULT;
    try {
      const rawScale = localStorage.getItem(STORAGE_FONT_SCALE);
      if (rawScale !== null) savedFontScale = Number(rawScale);
    } catch (e) {}
    applyFontScale(savedFontScale);

    if (btnFontDec) btnFontDec.addEventListener('click', () => applyFontScale(drawerFontScale - FONT_SCALE_STEP));
    if (btnFontInc) btnFontInc.addEventListener('click', () => applyFontScale(drawerFontScale + FONT_SCALE_STEP));
    if (btnFontReset) btnFontReset.addEventListener('click', () => applyFontScale(FONT_SCALE_DEFAULT));
    if (fontRange) fontRange.addEventListener('input', () => applyFontScale(fontRange.value));

    // -------------------------------------------------------------------------
    // Drawer Fullscreen Layout Mode (Grid vs Single-Column Reading)
    // -------------------------------------------------------------------------
    function applyDrawerLayout(mode) {
      drawerLayout = mode === 'list' ? 'list' : 'grid';
      drawer.classList.toggle('layout-list', drawerLayout === 'list');
      if (btnLayoutGrid) btnLayoutGrid.classList.toggle('active', drawerLayout === 'grid');
      if (btnLayoutList) btnLayoutList.classList.toggle('active', drawerLayout === 'list');
      try {
        localStorage.setItem(STORAGE_LAYOUT, drawerLayout);
      } catch (e) {}
    }

    let savedLayout = 'grid';
    try {
      savedLayout = localStorage.getItem(STORAGE_LAYOUT) || 'grid';
    } catch (e) {}
    applyDrawerLayout(savedLayout);

    if (btnLayoutGrid) btnLayoutGrid.addEventListener('click', () => applyDrawerLayout('grid'));
    if (btnLayoutList) btnLayoutList.addEventListener('click', () => applyDrawerLayout('list'));

    // -------------------------------------------------------------------------
    // Drawer Toggle, Widen, Fullscreen & Browser Fullscreen API
    // -------------------------------------------------------------------------
    function setDrawerFullscreen(enabled) {
      drawerFullscreen = Boolean(enabled);
      if (drawerFullscreen) {
        drawer.classList.remove('collapsed');
        drawer.classList.add('fullscreen');
        document.body.classList.add('drawer-fullscreen');
        if (btnDrawerFullscreen) {
          btnDrawerFullscreen.innerHTML = '<span class="fs-icon">⤡</span><span class="fs-label"> 退出全屏</span>';
          btnDrawerFullscreen.classList.add('btn-primary');
          btnDrawerFullscreen.title = '退出全屏检索模式 (Esc)';
        }
      } else {
        drawer.classList.add('no-transition');
        drawer.classList.remove('fullscreen');
        document.body.classList.remove('drawer-fullscreen');
        void drawer.offsetWidth;
        requestAnimationFrame(() => drawer.classList.remove('no-transition'));
        if (btnDrawerFullscreen) {
          btnDrawerFullscreen.innerHTML = '<span class="fs-icon">⛶</span><span class="fs-label"> 全屏</span>';
          btnDrawerFullscreen.classList.remove('btn-primary');
          btnDrawerFullscreen.title = '全屏检索知识点';
        }
      }
      renderDrawer();
      if (drawerFullscreen && drawerSearch) {
        drawerSearch.focus({ preventScroll: true });
      }
    }

    function syncBrowserFsBtn() {
      if (!btnDrawerBrowserFs) return;
      const isNativeFs = Boolean(document.fullscreenElement);
      btnDrawerBrowserFs.textContent = isNativeFs ? '🗗 退出窗口全屏' : '🖥 窗口全屏';
      btnDrawerBrowserFs.classList.toggle('active', isNativeFs);
    }

    if (btnDrawerBrowserFs) {
      if (!document.fullscreenEnabled) {
        btnDrawerBrowserFs.style.display = 'none';
      } else {
        btnDrawerBrowserFs.addEventListener('click', () => {
          if (document.fullscreenElement) {
            if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          } else if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        });
        document.addEventListener('fullscreenchange', syncBrowserFsBtn);
        syncBrowserFsBtn();
      }
    }

    btnDrawerToggle.addEventListener('click', () => {
      if (drawerFullscreen) {
        setDrawerFullscreen(false);
        drawer.classList.add('collapsed');
      } else {
        drawer.classList.toggle('collapsed');
      }
    });
    btnDrawerClose.addEventListener('click', () => {
      setDrawerFullscreen(false);
      drawer.classList.add('collapsed');
    });
    btnDrawerWiden.addEventListener('click', () => {
      drawer.classList.toggle('expanded');
    });
    if (btnDrawerFullscreen) {
      btnDrawerFullscreen.addEventListener('click', () => {
        setDrawerFullscreen(!drawerFullscreen);
      });
    }

    // Back-to-top button inside drawer cards container
    if (drawerCardsWrap && btnDrawerTop) {
      drawerCardsWrap.addEventListener('scroll', () => {
        btnDrawerTop.classList.toggle('visible', drawerCardsWrap.scrollTop > 360);
      });
      btnDrawerTop.addEventListener('click', () => {
        drawerCardsWrap.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // -------------------------------------------------------------------------
    // Terminology Alignment Modal
    // -------------------------------------------------------------------------
    function renderTermsModal() {
      termsBody.innerHTML = '';
      termsBody.appendChild(htmlEl('p', { style: { marginTop: 0, color: 'var(--text-secondary)' } },
        '当本课程 PPT 的概念界定、符号习惯或编号顺序与外部教材存在差异时，本工作台一律严格以本课程 PPT 为绝对准则：'));
      const tbl = htmlEl('table', { className: 'term-table' });
      tbl.appendChild(htmlEl('thead', {}, htmlEl('tr', {}, [
        htmlEl('th', {}, '主题'),
        htmlEl('th', {}, '本课件 PPT 绝对准则写法'),
        htmlEl('th', {}, '市面常见其他教材写法'),
        htmlEl('th', {}, '说明'),
      ])));
      const tbody = htmlEl('tbody');
      for (const row of knowledge.terminology || []) {
        tbody.appendChild(htmlEl('tr', {}, [
          htmlEl('td', { innerHTML: row.topicHtml }),
          htmlEl('td', { innerHTML: row.pptHtml }),
          htmlEl('td', { innerHTML: row.otherHtml }),
          htmlEl('td', { innerHTML: row.noteHtml }),
        ]));
      }
      tbl.appendChild(tbody);
      termsBody.appendChild(tbl);
    }
    renderTermsModal();

    btnTerms.addEventListener('click', () => termsModal.classList.add('open'));
    if (btnDrawerTerms) btnDrawerTerms.addEventListener('click', () => termsModal.classList.add('open'));
    btnTermsClose.addEventListener('click', () => termsModal.classList.remove('open'));
    termsModal.addEventListener('click', (ev) => {
      if (ev.target === termsModal) termsModal.classList.remove('open');
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (termsModal.classList.contains('open')) {
          termsModal.classList.remove('open');
        } else if (drawerFullscreen) {
          setDrawerFullscreen(false);
        }
        return;
      }

      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const isEditing = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable);

      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (drawerFullscreen && drawerSearch) drawerSearch.focus();
        else if (searchInput) searchInput.focus();
        return;
      }

      if (ev.key === '/' && !isEditing && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        if (drawerFullscreen && drawerSearch) drawerSearch.focus();
        else if (searchInput) searchInput.focus();
        return;
      }

      if (ev.altKey && !ev.ctrlKey && !ev.metaKey) {
        if (ev.key === '-') {
          ev.preventDefault();
          applyFontScale(drawerFontScale - FONT_SCALE_STEP);
        } else if (ev.key === '=' || ev.key === '+') {
          ev.preventDefault();
          applyFontScale(drawerFontScale + FONT_SCALE_STEP);
        } else if (ev.key === '0') {
          ev.preventDefault();
          applyFontScale(FONT_SCALE_DEFAULT);
        }
      }
    });

    // -------------------------------------------------------------------------
    // Left Navigation Rail
    // -------------------------------------------------------------------------
    function renderNav() {
      navRail.innerHTML = '';
      navRail.appendChild(htmlEl('div', { className: 'nav-section-label' }, '全局谱系地图'));

      LAB_ORDER.forEach((labId, idx) => {
        if (idx === 1) {
          navRail.appendChild(htmlEl('div', { className: 'nav-section-label', style: { marginTop: '6px' } }, '第六章 群、环、域 (6.1–6.8)'));
        }
        if (idx === 9) {
          navRail.appendChild(htmlEl('div', { className: 'nav-section-label', style: { marginTop: '8px' } }, '第七章 格与布尔代数 (7.2–7.5)'));
        }
        const lab = DM2.Labs[labId];
        const ch = chapterMap.get(labId);
        if (!lab) return;

        const countText = ch ? `${ch.cardCount}卡` : `${knowledge.meta.totalCards || ''}全`;
        const item = htmlEl('button', {
          className: `nav-item ${currentLabId === labId ? 'active' : ''}`,
          onClick: () => navigate(labId, null),
        }, [
          htmlEl('div', { className: 'nav-item-top' }, [
            htmlEl('span', { className: 'nav-item-title' }, lab.title),
            htmlEl('span', { className: 'nav-count' }, countText),
          ]),
          htmlEl('span', { className: 'nav-item-sub' }, lab.subtitle || ''),
        ]);
        navRail.appendChild(item);
      });
    }

    // -------------------------------------------------------------------------
    // Right Knowledge Cards Drawer (Dual-Link with Labs + Global Search + Outline)
    // -------------------------------------------------------------------------
    function matchesFilter(card, filterKey = activeFilter) {
      if (filterKey === 'all') return true;
      if (filterKey === 'example') return !!card.isExample || (card.badge && card.badge.includes('例题'));
      if (filterKey === 'supplement') return !!card.isSupplement || (card.badge && card.badge.includes('补充'));
      if (filterKey === 'handwriting') return card.handwritingCount > 0 || card.kind === 'handwriting';
      if (filterKey === 'pitfall') return card.pitfallCount > 0 || card.kind === 'pitfall';
      if (filterKey === 'note') return card.noteCount > 0 || card.kind === 'note';
      if (filterKey === 'prop') return card.kind === 'prop' || card.kind === 'table';
      return card.kind === filterKey;
    }

    function matchesSearch(card, q) {
      const tokens = getSearchTokens(q);
      if (tokens.length === 0) return true;
      const haystack = card._searchText || '';
      return tokens.every((t) => haystack.includes(t));
    }

    function resolveScope(q) {
      if (drawerChapterScope === 'all') {
        return { mode: 'all', chapters: knowledge.chapters, activeKey: 'all' };
      }
      if (drawerChapterScope !== 'auto' && chapterMap.has(drawerChapterScope)) {
        const scopedCh = chapterMap.get(drawerChapterScope);
        return { mode: 'single', chapter: scopedCh, chapters: [scopedCh], activeKey: drawerChapterScope };
      }
      const ch = chapterMap.get(currentLabId);
      if (q || currentLabId === 'overview') {
        return { mode: 'all', chapters: knowledge.chapters, activeKey: 'all' };
      }
      return { mode: 'single', chapter: ch, chapters: ch ? [ch] : [], activeKey: ch ? ch.id : 'all' };
    }

    function renderDrawerOutline(q, activeKey, renderedSections) {
      if (!drawerOutline) return;
      drawerOutline.innerHTML = '';

      const countsByChapter = new Map();
      let totalMatching = 0;
      for (const ch of knowledge.chapters) {
        const cnt = ch.cards.filter((c) => matchesFilter(c) && matchesSearch(c, q)).length;
        countsByChapter.set(ch.id, cnt);
        totalMatching += cnt;
      }

      drawerOutline.appendChild(htmlEl('button', {
        className: `outline-item ${activeKey === 'all' ? 'active' : ''}`,
        onClick: () => {
          drawerChapterScope = 'all';
          if (drawerCardsWrap) drawerCardsWrap.scrollTop = 0;
          renderDrawer();
        },
      }, [
        htmlEl('span', { className: 'outline-item-title' }, '全部章节'),
        htmlEl('span', { className: 'outline-count' }, String(totalMatching)),
      ]));

      const ch6List = knowledge.chapters.filter((ch) => ch.id.startsWith('ch6'));
      const ch7List = knowledge.chapters.filter((ch) => ch.id.startsWith('ch7'));
      const groups = [
        { label: '第六章 群、环、域 (6.1–6.8)', items: ch6List },
        { label: '第七章 格与布尔代数 (7.2–7.5)', items: ch7List },
      ];

      for (const grp of groups) {
        if (grp.items.length === 0) continue;
        drawerOutline.appendChild(htmlEl('div', { className: 'outline-group-label' }, grp.label));
        for (const ch of grp.items) {
          const cnt = countsByChapter.get(ch.id) || 0;
          const isActive = activeKey === ch.id;
          drawerOutline.appendChild(htmlEl('button', {
            className: `outline-item ${isActive ? 'active' : ''} ${cnt === 0 ? 'is-empty' : ''}`,
            onClick: () => {
              drawerChapterScope = (activeKey === ch.id) ? 'all' : ch.id;
              if (drawerCardsWrap) drawerCardsWrap.scrollTop = 0;
              renderDrawer();
            },
          }, [
            htmlEl('span', { className: 'outline-item-title' }, `${ch.code} ${ch.title}`),
            htmlEl('span', { className: 'outline-count' }, String(cnt)),
          ]));
        }
      }

      if (renderedSections.length > 0) {
        drawerOutline.appendChild(htmlEl('div', { className: 'outline-divider' }));
        drawerOutline.appendChild(htmlEl('div', { className: 'outline-group-label' }, '小节快捷跳转'));
        const secList = htmlEl('div', { className: 'outline-sec-list' });
        for (const sec of renderedSections) {
          secList.appendChild(htmlEl('button', {
            className: 'outline-sec-item',
            title: `${sec.chapterCode} · ${sec.label.replace(/\$/g, '')}`,
            onClick: () => {
              const target = document.getElementById(sec.id);
              if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
            },
          }, [
            htmlEl('span', { className: 'outline-sec-label', innerHTML: `${sec.chapterCode} · ${sec.labelHtml || sec.label}` }),
            htmlEl('span', { className: 'outline-count' }, String(sec.count)),
          ]));
        }
        drawerOutline.appendChild(secList);
      }
    }

    function renderDrawer() {
      const q = searchQuery.trim();
      const tokens = getSearchTokens(q);
      const hitRegex = buildHighlightRegex(tokens);
      const scope = resolveScope(q);
      const sourceChapters = scope.chapters;

      const poolCards = sourceChapters.flatMap((c) => c.cards);
      const filteredCards = poolCards.filter((c) => matchesFilter(c) && matchesSearch(c, q));

      if (q) {
        drawerTitle.textContent = scope.mode === 'all'
          ? `全局搜索结果（${filteredCards.length} 条）`
          : `${scope.chapter.code} ${scope.chapter.title} · 搜索结果（${filteredCards.length} 条）`;
      } else {
        drawerTitle.textContent = scope.mode === 'all'
          ? `全章知识点索引（${filteredCards.length} / ${poolCards.length}）`
          : `${scope.chapter.code} ${scope.chapter.title}（${filteredCards.length} / ${poolCards.length} 卡）`;
      }

      // Filter pills
      drawerFilters.innerHTML = '';
      for (const ft of FILTER_TYPES) {
        const cnt = poolCards.filter((c) => matchesFilter(c, ft.key) && matchesSearch(c, q)).length;
        drawerFilters.appendChild(htmlEl('button', {
          className: `filter-pill ${activeFilter === ft.key ? 'active' : ''}`,
          onClick: () => { activeFilter = ft.key; renderDrawer(); },
        }, `${ft.label} (${cnt})`));
      }

      drawerCards.innerHTML = '';
      const renderedSections = [];

      // Show section prose/notes (e.g. 6.8 top note) when not searching
      if (!q && scope.mode === 'single' && scope.chapter && scope.chapter.notes && scope.chapter.notes.length > 0 && activeFilter === 'all') {
        for (const nt of scope.chapter.notes) {
          drawerCards.appendChild(htmlEl('div', {
            className: 'kcard kcard-note drawer-note-card',
          }, [
            htmlEl('div', { className: 'kcard-body', innerHTML: nt.html }),
          ]));
        }
      }

      if (filteredCards.length === 0) {
        drawerCards.appendChild(htmlEl('div', {
          className: 'drawer-empty',
        }, '当前筛选条件或搜索词下没有匹配的卡片。'));
        renderDrawerOutline(q, scope.activeKey, renderedSections);
        return;
      }

      let lastGroup = '';
      let currentSec = null;
      for (const card of filteredCards) {
        const grp = `${card.chapterCode} · ${card.sectionTitle}`;
        if (grp !== lastGroup) {
          lastGroup = grp;
          const secId = `drawer-sec-${renderedSections.length}`;
          currentSec = {
            id: secId,
            chapterCode: card.chapterCode,
            label: card.sectionTitle,
            labelHtml: card.sectionHtml || card.sectionTitle,
            count: 0,
          };
          renderedSections.push(currentSec);
          drawerCards.appendChild(htmlEl('div', {
            id: secId,
            className: 'drawer-sec-heading',
            innerHTML: `${card.chapterCode} · ${card.sectionHtml || card.sectionTitle}`,
          }));
        }
        if (currentSec) currentSec.count += 1;

        const badgeVariant = (card.isExample || (card.badge && card.badge.includes('例题')))
          ? ' kbadge-example'
          : (card.isSupplement || (card.badge && card.badge.includes('补充')))
            ? ' kbadge-supplement'
            : '';
        const isWide = card.kind === 'table' || (card.bodyHtml && card.bodyHtml.includes('<table'));

        const titleEl = htmlEl('span', { className: 'kcard-title', innerHTML: card.titleHtml });
        const bodyEl = htmlEl('div', { className: 'kcard-body', innerHTML: card.bodyHtml });
        if (hitRegex) {
          highlightTextNodes(titleEl, hitRegex);
          highlightTextNodes(bodyEl, hitRegex);
        }

        const cardEl = htmlEl('article', {
          id: `drawer-${card.id}`,
          className: `kcard kcard-${card.kind}${isWide ? ' kcard-wide' : ''} ${highlightedCardId === card.id ? 'highlighted' : ''}`,
        }, [
          htmlEl('header', { className: 'kcard-head' }, [
            htmlEl('span', { className: `kbadge kbadge-${card.kind}${badgeVariant}` }, card.badge),
            titleEl,
            card.pageRef ? htmlEl('span', { className: 'page-pill' }, card.pageRef) : null,
          ]),
          bodyEl,
        ]);

        if (card.demoPreset) {
          cardEl.appendChild(htmlEl('div', { className: 'kcard-foot' }, [
            htmlEl('span', { className: 'kcard-foot-label' }, `${card.chapterCode} 交互联动`),
            htmlEl('button', {
              className: 'preset-link-btn',
              onClick: () => {
                highlightedCardId = card.id;
                if (drawerFullscreen) setDrawerFullscreen(false);
                navigate(card.demoPreset.lab, card.demoPreset.preset);
              },
            }, `${card.demoPreset.label} ▶`),
          ]));
        }

        drawerCards.appendChild(cardEl);
      }

      renderDrawerOutline(q, scope.activeKey, renderedSections);

      if (highlightedCardId) {
        const target = document.getElementById(`drawer-${highlightedCardId}`);
        if (target) target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    // -------------------------------------------------------------------------
    // Search Events (Synced between Global Header & Fullscreen Drawer)
    // -------------------------------------------------------------------------
    function syncSearchValue(val, source) {
      searchQuery = val;
      if (source !== searchInput && searchInput) searchInput.value = val;
      if (source !== drawerSearch && drawerSearch) drawerSearch.value = val;
      const hasText = val.length > 0;
      if (searchClear) searchClear.classList.toggle('visible', hasText);
      if (drawerSearchClear) drawerSearchClear.classList.toggle('visible', hasText);
      if (val.trim().length > 0) {
        drawer.classList.remove('collapsed');
      }
      if (drawerCardsWrap) drawerCardsWrap.scrollTop = 0;
      renderDrawer();
    }

    searchInput.addEventListener('input', () => syncSearchValue(searchInput.value, searchInput));
    searchClear.addEventListener('click', () => {
      syncSearchValue('', null);
      if (searchInput) searchInput.focus();
    });
    if (drawerSearch) {
      drawerSearch.addEventListener('input', () => syncSearchValue(drawerSearch.value, drawerSearch));
    }
    if (drawerSearchClear) {
      drawerSearchClear.addEventListener('click', () => {
        syncSearchValue('', null);
        if (drawerSearch) drawerSearch.focus();
      });
    }

    // -------------------------------------------------------------------------
    // Navigation & Lab Mounting
    // -------------------------------------------------------------------------
    function navigate(labId, preset = null, skipHash = false) {
      if (!DM2.Labs[labId]) labId = 'overview';
      const sameLab = labId === currentLabId && currentController !== null;
      currentLabId = labId;

      if (!sameLab) {
        drawerChapterScope = 'auto';
      }

      if (!skipHash) {
        const newHash = preset ? `#${labId}:${preset}` : `#${labId}`;
        if (location.hash !== newHash) {
          history.replaceState(null, '', newHash);
        }
      }

      if (sameLab && preset && typeof currentController.applyPreset === 'function') {
        currentController.applyPreset(preset);
        renderDrawer();
        return;
      }

      renderNav();
      stageMain.scrollTop = 0;
      currentController = DM2.Labs[labId].render(stageMain, {
        preset,
        navigate: (nextLab, nextPreset = null) => navigate(nextLab, nextPreset),
        highlightCard: (cardId) => {
          highlightedCardId = cardId;
          drawer.classList.remove('collapsed');
          renderDrawer();
        },
      }) || null;

      if (preset && currentController && typeof currentController.applyPreset === 'function') {
        currentController.applyPreset(preset);
      }
      renderDrawer();
    }

    function syncFromHash() {
      const raw = (location.hash || '').replace(/^#/, '');
      if (!raw) {
        navigate('overview', null, true);
        return;
      }
      const [labPart, presetPart] = raw.split(':');
      navigate(DM2.Labs[labPart] ? labPart : 'overview', presetPart || null, true);
    }

    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
