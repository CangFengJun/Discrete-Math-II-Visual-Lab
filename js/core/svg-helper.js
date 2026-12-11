/* Declarative SVG helper, arrow markers, smooth tweening, and floating tooltips */
(function (root) {
  'use strict';

  const DM2 = (root.DM2 = root.DM2 || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === 'textContent') {
        node.textContent = String(v);
      } else if (k === 'class') {
        node.setAttribute('class', String(v));
      } else {
        node.setAttribute(k, String(v));
      }
    }
    if (!Array.isArray(children)) children = [children];
    for (const ch of children) {
      if (ch === null || ch === undefined) continue;
      if (typeof ch === 'string') node.appendChild(document.createTextNode(ch));
      else node.appendChild(ch);
    }
    return node;
  }

  function createSvg(width, height, viewBox = null) {
    const svg = el('svg', {
      viewBox: viewBox || `0 0 ${width} ${height}`,
      width: '100%',
      preserveAspectRatio: 'xMidYMid meet',
    });
    ensureDefs(svg);
    return svg;
  }

  function ensureDefs(svg) {
    const defs = el('defs');
    const markerColors = [
      ['arrow-blue', 'var(--accent-blue)'],
      ['arrow-teal', 'var(--accent-teal)'],
      ['arrow-purple', 'var(--accent-purple)'],
      ['arrow-amber', 'var(--accent-amber)'],
      ['arrow-rose', 'var(--accent-rose)'],
      ['arrow-green', 'var(--accent-green)'],
      ['arrow-muted', 'var(--text-muted)'],
    ];
    for (const [id, fill] of markerColors) {
      const m = el('marker', {
        id,
        viewBox: '0 0 10 10',
        refX: '8.5',
        refY: '5',
        markerWidth: '6.5',
        markerHeight: '6.5',
        orient: 'auto-start-reverse',
      }, [
        el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill }),
      ]);
      defs.appendChild(m);
    }
    svg.appendChild(defs);
    return defs;
  }

  function htmlEl(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === 'className') node.className = v;
      else if (k === 'innerHTML') node.innerHTML = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, String(v));
    }
    if (!Array.isArray(children)) children = [children];
    for (const ch of children) {
      if (ch === null || ch === undefined) continue;
      if (typeof ch === 'string') node.appendChild(document.createTextNode(ch));
      else node.appendChild(ch);
    }
    return node;
  }

  function animateTween(durationMs, onStep, onDone) {
    const start = performance.now();
    let rafId = null;
    function frame(now) {
      const raw = Math.min(1, (now - start) / durationMs);
      // easeInOutCubic
      const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      onStep(t, raw);
      if (raw < 1) {
        rafId = requestAnimationFrame(frame);
      } else if (onDone) {
        onDone();
      }
    }
    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }

  let tooltipNode = null;
  function getTooltip() {
    if (!tooltipNode) {
      tooltipNode = document.getElementById('svg-tooltip');
    }
    return tooltipNode;
  }

  function bindTooltip(target, htmlContentFn) {
    target.addEventListener('mouseenter', (ev) => {
      const tip = getTooltip();
      if (!tip) return;
      const content = typeof htmlContentFn === 'function' ? htmlContentFn() : htmlContentFn;
      if (!content) return;
      tip.innerHTML = content;
      tip.style.display = 'block';
      moveTooltip(ev);
    });
    target.addEventListener('mousemove', moveTooltip);
    target.addEventListener('mouseleave', () => {
      const tip = getTooltip();
      if (tip) tip.style.display = 'none';
    });
  }

  function moveTooltip(ev) {
    const tip = getTooltip();
    if (!tip || tip.style.display === 'none') return;
    const pad = 14;
    let x = ev.clientX + pad;
    let y = ev.clientY + pad;
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = ev.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = ev.clientY - rect.height - pad;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  const PALETTE = [
    'var(--pal-0)',
    'var(--pal-1)',
    'var(--pal-2)',
    'var(--pal-3)',
    'var(--pal-4)',
    'var(--pal-5)',
    'var(--pal-6)',
    'var(--pal-7)',
  ];

  function renderHasseDiagram(L, opts = {}) {
    const width = opts.width || 400;
    const height = opts.height || 300;
    const padX = opts.padX !== undefined ? opts.padX : 46;
    const padY = opts.padY !== undefined ? opts.padY : 36;
    const svg = createSvg(width, height);
    const coords = new Array(L.n);

    if (L.coords && L.coords.length === L.n) {
      for (let i = 0; i < L.n; i++) {
        coords[i] = {
          x: padX + L.coords[i].x * (width - 2 * padX),
          y: padY + L.coords[i].y * (height - 2 * padY),
        };
      }
    } else {
      const maxR = Math.max(1, L.maxRank || 1);
      (L.layers || [Array.from({ length: L.n }, (_, i) => i)]).forEach((layer, rank) => {
        const y = (L.maxRank || 0) === 0
          ? height / 2
          : (height - padY) - (rank * (height - 2 * padY)) / maxR;
        layer.forEach((elemIdx, pos) => {
          const x = layer.length === 1
            ? width / 2
            : padX + (pos * (width - 2 * padX)) / (layer.length - 1);
          coords[elemIdx] = { x, y };
        });
      });
    }

    const hlMap = opts.highlightNodes instanceof Map ? opts.highlightNodes : null;
    const hlSet = opts.highlightNodes instanceof Set ? opts.highlightNodes : null;
    const selSet = new Set(opts.selectedNodes || []);
    const hlEdgeFn = typeof opts.highlightEdges === 'function' ? opts.highlightEdges : null;
    const hlEdgeSet = Array.isArray(opts.highlightEdges)
      ? new Set(opts.highlightEdges.map(([a, b]) => `${Math.min(a, b)}:${Math.max(a, b)}`))
      : null;

    // Cover edges
    for (const [lo, hi] of L.edges) {
      const p1 = coords[lo];
      const p2 = coords[hi];
      let edgeStroke = 'var(--border-strong)';
      let edgeWidth = 1.8;
      let edgeOpacity = opts.dimOtherNodes ? 0.35 : 0.9;
      if (hlEdgeFn) {
        const custom = hlEdgeFn(lo, hi);
        if (custom) {
          edgeStroke = custom;
          edgeWidth = 3.2;
          edgeOpacity = 1;
        }
      } else if (hlEdgeSet && hlEdgeSet.has(`${Math.min(lo, hi)}:${Math.max(lo, hi)}`)) {
        edgeStroke = opts.edgeColor || 'var(--accent-blue)';
        edgeWidth = 3.2;
        edgeOpacity = 1;
      }
      svg.appendChild(el('line', {
        x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
        stroke: edgeStroke, 'stroke-width': edgeWidth, 'stroke-opacity': edgeOpacity,
      }));
    }

    // Nodes
    for (let i = 0; i < L.n; i++) {
      const pt = coords[i];
      const lbl = L.labels[i];
      const mapStyle = hlMap ? hlMap.get(i) : null;
      const inHl = hlMap ? !!mapStyle : (hlSet ? hlSet.has(i) : false);
      const isSel = selSet.has(i);
      const dimmed = opts.dimOtherNodes && !inHl && !isSel;

      const fill = (mapStyle && mapStyle.fill) || (inHl ? 'var(--accent-blue)' : 'var(--svg-node-fill)');
      const stroke = isSel
        ? 'var(--accent-amber)'
        : ((mapStyle && mapStyle.stroke) || (inHl ? 'var(--accent-blue)' : 'var(--border-strong)'));
      const textFill = (mapStyle && mapStyle.textColor) || (inHl ? '#FFFFFF' : 'var(--text-primary)');

      const g = el('g', {
        className: opts.onNodeClick ? 'svg-clickable' : '',
        style: dimmed ? 'opacity:0.35;' : '',
      });
      const r = opts.nodeRadius || 18;
      const needPill = lbl.length >= 4;
      if (needPill) {
        const w = Math.max(46, Math.min(84, lbl.length * 9 + 14));
        g.appendChild(el('rect', {
          x: pt.x - w / 2, y: pt.y - 14, width: w, height: 28, rx: 14,
          fill, stroke, 'stroke-width': isSel ? 3 : (inHl ? 2.4 : 1.8),
        }));
      } else {
        g.appendChild(el('circle', {
          cx: pt.x, cy: pt.y, r,
          fill, stroke, 'stroke-width': isSel ? 3 : (inHl ? 2.4 : 1.8),
        }));
      }
      g.appendChild(el('text', {
        x: pt.x, y: pt.y + 4, 'text-anchor': 'middle',
        fill: textFill, 'font-size': lbl.length > 6 ? 10 : 12, 'font-weight': 700,
      }, lbl));

      if (opts.getSublabel) {
        const sub = opts.getSublabel(i);
        if (sub) {
          g.appendChild(el('text', {
            x: pt.x, y: pt.y + (needPill ? 25 : r + 13), 'text-anchor': 'middle',
            fill: 'var(--text-muted)', 'font-size': 10, 'font-weight': 600,
          }, sub));
        }
      }

      if (opts.onNodeClick) {
        g.addEventListener('click', () => opts.onNodeClick(i));
      }
      if (opts.getTooltip) {
        bindTooltip(g, () => opts.getTooltip(i));
      }
      svg.appendChild(g);
    }
    return { svg, coords };
  }

  DM2.Svg = {
    el,
    createSvg,
    ensureDefs,
    htmlEl,
    animateTween,
    bindTooltip,
    renderHasseDiagram,
    PALETTE,
  };
})(window);
