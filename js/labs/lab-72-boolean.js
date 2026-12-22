/**
 * Lab 7.2 (Sections 7.4-7.5): Special Lattices (Bounded/Complemented/Modular/Distributive),
 * Forbidden Sublattices N_5 / M_3, Huntington Axioms & 16 Boolean Properties,
 * Boolean Subalgebras (p.63), Atoms Basis & Stone Representation (S_30 ≅ ρ({a,b,c}) ≅ B_3),
 * and Boolean Homomorphism Lemmas 2-4.
 */
(function (root) {
  'use strict';

  const DM2 = root.DM2;
  const M = DM2.Math;
  const { htmlEl, renderHasseDiagram } = DM2.Svg;
  const { renderTex } = DM2.KaTeX;

  function buildSpecialLattice(key) {
    if (key === 'chain4') return M.createChainLattice(4, ['0', 'a', 'b', '1']);
    if (key === 'S6') return M.createDivisorLattice(6);
    if (key === 'S12') return M.createDivisorLattice(12);
    if (key === 'S30') return M.createDivisorLattice(30);
    if (key === 'M3') return M.createDiamondM3();
    if (key === 'N5') return M.createPentagonN5();
    if (key === 'tailed') return M.createTailedDiamond();
    if (key === 'cube') return M.createCube8P21();
    return M.createPentagonN5();
  }

  function render(container, ctx) {
    let tab = 'hierarchy'; // 'hierarchy' | 'laws' | 'stone' | 'boolhom'

    // Tab 1 state
    let specKey = 'N5';
    let highlightForbidden = true;

    // Tab 2 state
    let lawsLatKey = 'S30';
    // Subset of rho({a,b,c}) for p.63 Boolean subalgebra tester
    const rho3Ref = M.createPowerSetLattice(['a', 'b', 'c']);
    let boolSubSel = new Set([
      rho3Ref.labels.indexOf('∅'),
      rho3Ref.labels.indexOf('{a}'),
      rho3Ref.labels.indexOf('{b,c}'),
      rho3Ref.labels.indexOf('{a,b,c}'),
    ]);

    // Tab 3 state (Stone triple isomorphism)
    let stoneDim = 3; // 3 -> S30 ≅ rho({a,b,c}) ≅ B3; 2 -> S6 ≅ rho({a,b}) ≅ B2
    let selectedAtomMask = 5; // defaults to {a, c} <-> 10 <-> (1,0,1)

    // Tab 4 state (Boolean hom lemmas)
    let bHomScenario = 'proj_b2_b1';
    let bHomCustomMap = null;

    function getBoolHomScenario(key) {
      const B1 = M.createBooleanVectorLattice(1);
      const B2 = M.createBooleanVectorLattice(2);
      B1.name = 'B₁ = {(0), (1)}';
      B2.name = 'B₂ = {(0,0), (1,0), (0,1), (1,1)}';
      if (key === 'proj_b2_b1') {
        // Projection (x1, x2) -> x1
        const map = B2.labels.map((lab) => (lab.startsWith('(1') ? B1.labels.indexOf('(1)') : B1.labels.indexOf('(0)')));
        return {
          title: 'p.69 标准投影：B₂ → B₁ 布尔同态',
          L1: B2, L2: B1, defaultMap: map,
          note: 'g(x₁, x₂) = x₁ 同时保持 ·, +, 补元与 0/1，是真正的布尔同态（引理 2–3 全部满足）。',
        };
      }
      if (key === 'emb_b1_b2') {
        // B1 -> B2 mapping 0 -> (0,0), 1 -> (1,0) (Lattice hom, NOT Boolean hom!)
        const idx00 = B2.labels.indexOf('(0,0)');
        const idx10 = B2.labels.indexOf('(1,0)');
        return {
          title: '引理 4 反例：B₁ → B₂ 格同态却非布尔同态！',
          L1: B1, L2: B2, defaultMap: [idx00, idx10],
          note: '令 g((0))=(0,0), g((1))=(1,0)：它保持格运算 · 与 +（故为格同态），但 g((1))=(1,0)≠(1,1)=1（B₂ 顶元）且不保补元，故不是布尔同态！',
        };
      }
      // const_top: B2 -> B1 constant 1
      const idx1 = B1.labels.indexOf('(1)');
      return {
        title: '常值映射 B₂ → {(1)}：格同态但不保 0 与补元',
        L1: B2, L2: B1, defaultMap: B2.labels.map(() => idx1),
        note: '常值映到 1 虽然平庸地保持 · 和 +，但违反 g(0)=0\' 与补元保持（引理 2/4 失效）。',
      };
    }

    function applyPreset(p) {
      if (!p) return;
      if (p === 'bool-hierarchy') {
        tab = 'hierarchy';
        specKey = 'S12';
        highlightForbidden = true;
      } else if (p === 'bool-n5-m3') {
        tab = 'hierarchy';
        specKey = 'N5';
        highlightForbidden = true;
      } else if (p === 'bool-complements') {
        tab = 'hierarchy';
        specKey = 'tailed';
        highlightForbidden = false;
      } else if (p === 'bool-laws16' || p === 'bool-huntington') {
        tab = 'laws';
        lawsLatKey = 'S30';
      } else if (p === 'bool-subalg-p63') {
        tab = 'laws';
        lawsLatKey = 'S30';
        boolSubSel = new Set([
          rho3Ref.labels.indexOf('∅'),
          rho3Ref.labels.indexOf('{a}'),
          rho3Ref.labels.indexOf('{b,c}'),
          rho3Ref.labels.indexOf('{a,b,c}'),
        ]);
      } else if (p === 'bool-stone-s30' || p === 'bool-atoms') {
        tab = 'stone';
        stoneDim = 3;
        selectedAtomMask = 5;
      } else if (p === 'bool-hom-lemmas') {
        tab = 'boolhom';
        bHomScenario = 'emb_b1_b2';
        bHomCustomMap = null;
      }
      renderAll();
    }

    function renderAll() {
      container.innerHTML = '';

      const header = htmlEl('div', { className: 'lab-header' }, [
        htmlEl('div', { className: 'lab-title-wrap' }, [
          htmlEl('h1', {}, [
            '7.4–7.5 特殊格与布尔代数',
            htmlEl('span', { className: 'lab-badge' }, 'p.38–78 · N₅/M₃ 禁子格 & Stone 定理'),
          ]),
          htmlEl('p', { className: 'lab-desc' }, '有界、有余、模格（无 N₅）与分配格（无 N₅/M₃）交汇出布尔代数；任意有限布尔代数皆以原子为基底，同构于开关向量 Bₙ 与幂集 ρ(S)。'),
        ]),
        htmlEl('div', { className: 'lab-tabs' }, [
          htmlEl('button', {
            className: `lab-tab ${tab === 'hierarchy' ? 'active' : ''}`,
            onClick: () => { tab = 'hierarchy'; renderAll(); },
          }, '特殊格谱系 & N₅/M₃ 禁子格'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'laws' ? 'active' : ''}`,
            onClick: () => { tab = 'laws'; renderAll(); },
          }, '16性质 · Huntington · 子代数 (p.63)'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'stone' ? 'active' : ''}`,
            onClick: () => { tab = 'stone'; renderAll(); },
          }, '原子基底 & Stone 三重同构'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'boolhom' ? 'active' : ''}`,
            onClick: () => { tab = 'boolhom'; bHomCustomMap = null; renderAll(); },
          }, '布尔同态引理 2–4 (p.69–71)'),
        ]),
      ]);
      container.appendChild(header);

      if (tab === 'hierarchy') renderHierarchyTab();
      else if (tab === 'laws') renderLawsTab();
      else if (tab === 'stone') renderStoneTab();
      else renderBoolHomTab();
    }

    // -------------------------------------------------------------------------
    // Tab 1: Special Lattices & Forbidden Sublattices N5 / M3 + Complements
    // -------------------------------------------------------------------------
    function renderHierarchyTab() {
      const L = buildSpecialLattice(specKey);
      const info = M.analyzeLattice(L);
      const forb = M.findForbiddenSublattices(L);

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '经典试金石格：'),
          ...[
            ['N5', '五角格 N₅ (非模)'],
            ['M3', '钻石格 M₃ (模但非分配)'],
            ['tailed', '带尾钻石 (p.41 分配缺补)'],
            ['S12', '(S₁₂, D) (分配缺补)'],
            ['chain4', '4元链 (全序分配缺补)'],
            ['S6', '(S₆, D) 布尔格'],
            ['S30', '(S₃₀, D) 布尔格'],
            ['cube', 'p.21 8元立方体'],
          ].map(([k, lbl]) => htmlEl('button', {
            className: `btn btn-sm ${specKey === k ? 'active' : ''}`,
            onClick: () => { specKey = k; renderAll(); },
          }, lbl)),
        ]),
        htmlEl('button', {
          className: `btn btn-sm ${highlightForbidden ? 'btn-primary' : ''}`,
          onClick: () => { highlightForbidden = !highlightForbidden; renderAll(); },
        }, highlightForbidden ? '✓ 正高亮探测到的禁子格' : '高亮禁子格 N₅ / M₃'),
      ]);
      container.appendChild(bar);

      // 6-badge property strip
      const badges = htmlEl('div', { className: 'stat-chips', style: { marginBottom: '12px' } }, [
        htmlEl('span', { className: `chip ${info.isBounded ? 'ok' : 'bad'}` }, `有界格：${info.isBounded ? `✓ (0=${L.labels[info.bottom]}, 1=${L.labels[info.top]})` : '✗'}`),
        htmlEl('span', { className: `chip ${info.isComplemented ? 'ok' : 'bad'}` }, `有余格：${info.isComplemented ? '✓ 每元皆有补' : `✗ 缺补元素 ${info.noComplementElems.map((i) => L.labels[i]).join(', ')}`}`),
        htmlEl('span', { className: `chip ${info.hasUniqueComplements ? 'ok' : (info.isComplemented ? 'warn' : 'bad')}` },
          info.hasUniqueComplements ? '补元唯一 ✓' : (info.isComplemented ? `有余但多补（如 ${info.multiComplementElems.map((i) => L.labels[i]).join(', ')}）` : '非有余格')),
        htmlEl('span', { className: `chip ${info.isModular ? 'ok' : 'bad'}` }, `模格 (无 N₅)：${info.isModular ? '✓' : '✗ 含五角格 N₅!'}`),
        htmlEl('span', { className: `chip ${info.isDistributive ? 'ok' : 'bad'}` }, `分配格 (无 N₅/M₃)：${info.isDistributive ? '✓' : `✗ 含 ${forb.hasN5 ? 'N₅' : ''}${forb.hasM3 ? 'M₃' : ''}!`}`),
        htmlEl('span', { className: `chip ${info.isBooleanAlgebra ? 'ok' : 'warn'}` }, `布尔代数 (有界有余分配)：${info.isBooleanAlgebra ? '✓' : '✗'}`),
      ]);
      container.appendChild(badges);

      const grid = htmlEl('div', { className: 'split-wide' });
      container.appendChild(grid);

      // Left Hasse diagram highlighting forbidden sublattice if present
      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L.name} · Hasse 诊断视图`),
        htmlEl('span', { className: `chip ${forb.hasN5 || forb.hasM3 ? 'warn' : 'ok'}` },
          forb.hasN5 ? '扫描到 N₅ 子格' : forb.hasM3 ? '扫描到 M₃ 子格' : '禁子格清空 (分配格)'),
      ]));

      const hlMap = new Map();
      const hlEdges = [];
      if (highlightForbidden && forb.firstN5) {
        const n5 = forb.firstN5;
        n5.elements.forEach((idx) => hlMap.set(idx, { fill: 'var(--accent-rose)', stroke: 'var(--accent-rose)', textColor: '#FFFFFF' }));
        hlEdges.push([n5.o, n5.a], [n5.a, n5.c], [n5.c, n5.i], [n5.o, n5.b], [n5.b, n5.i]);
      } else if (highlightForbidden && forb.firstM3) {
        const m3 = forb.firstM3;
        m3.elements.forEach((idx) => hlMap.set(idx, { fill: 'var(--accent-amber)', stroke: 'var(--accent-amber)', textColor: '#FFFFFF' }));
        hlEdges.push([m3.o, m3.x], [m3.o, m3.y], [m3.o, m3.z], [m3.x, m3.i], [m3.y, m3.i], [m3.z, m3.i]);
      } else if (!info.isComplemented) {
        info.noComplementElems.forEach((idx) => {
          hlMap.set(idx, { fill: 'var(--accent-rose)', stroke: 'var(--accent-rose)', textColor: '#FFFFFF' });
        });
      }

      const { svg } = renderHasseDiagram(L, {
        width: 400,
        height: 310,
        highlightNodes: hlMap,
        highlightEdges: hlEdges,
        edgeColor: forb.firstN5 ? 'var(--accent-rose)' : 'var(--accent-amber)',
        dimOtherNodes: highlightForbidden && (forb.hasN5 || forb.hasM3),
        getSublabel: (i) => {
          if (info.isBounded) {
            const c = info.complements[i];
            if (c.length === 0) return '缺补';
            if (c.length > 1) return `${c.length}补`;
          }
          return '';
        },
      });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-body' }, [htmlEl('div', { className: 'canvas-box' }, [svg])]));
      grid.appendChild(leftPanel);

      // Right: Complement Table & Witness explanations
      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '补元逐一盘点（定理 7.4.2 消去律 / 唯一补）与反例见证'),
      ]));
      const rBody = htmlEl('div', { className: 'panel-body' });

      const tblWrap = htmlEl('div', { className: 'alg-table-wrap', style: { marginBottom: '10px' } });
      const tbl = htmlEl('table', { className: 'alg-table' });
      tbl.appendChild(htmlEl('thead', {}, [
        htmlEl('tr', {}, [
          htmlEl('th', {}, '元素 a'),
          htmlEl('th', {}, '补元列表 {b | a×b=0, a⊕b=1}'),
          htmlEl('th', {}, '补元数目状态'),
        ]),
      ]));
      const tb = htmlEl('tbody');
      for (let i = 0; i < L.n; i++) {
        const comps = info.complements[i] || [];
        const cls = comps.length === 1 ? 'hl-ok' : comps.length > 1 ? 'hl-amber' : 'hl-bad';
        tb.appendChild(htmlEl('tr', {}, [
          htmlEl('td', { style: { fontWeight: 700 } }, L.labels[i]),
          htmlEl('td', { className: cls }, comps.length ? comps.map((c) => L.labels[c]).join(', ') : '∅（无补元）'),
          htmlEl('td', { className: cls }, comps.length === 1 ? '唯一补 ✓' : comps.length > 1 ? `多补 (${comps.length} 个！违反分配律)` : '缺补 ✗'),
        ]));
      }
      tbl.appendChild(tb);
      tblWrap.appendChild(tbl);
      rBody.appendChild(tblWrap);

      if (info.distWitness) {
        const w = info.distWitness;
        rBody.appendChild(htmlEl('div', { className: 'formula-banner warn' }, [
          htmlEl('strong', {}, '非分配格见证（并破坏消去律）：'),
          htmlEl('div', {
            innerHTML: renderTex(
              `${L.latexLabels[w.a]}\\times(${L.latexLabels[w.b]}\\oplus ${L.latexLabels[w.c]}) = ${L.latexLabels[w.lhs]} \\neq ${L.latexLabels[w.rhs]} = (${L.latexLabels[w.a]}\\times ${L.latexLabels[w.b]})\\oplus(${L.latexLabels[w.a]}\\times ${L.latexLabels[w.c]})`
            ),
          }),
        ]));
      } else {
        rBody.appendChild(htmlEl('div', { className: 'formula-banner info' }, [
          htmlEl('span', { style: { fontSize: '12px' } },
            info.isBooleanAlgebra
              ? '✓ 有界 + 分配 + 有余 = 布尔代数（定理 7.4.2 保证任意元素补元唯一且消去律成立）。'
              : '分配律成立（故模格亦成立，含 0/1 有界且满足消去律），但因存在“缺补元素”而不成布尔代数！'),
        ]));
      }

      rightPanel.appendChild(rBody);
      grid.appendChild(rightPanel);
    }

    // -------------------------------------------------------------------------
    // Tab 2: 16 Boolean Properties, Huntington H1-H4, & Boolean Subalgebra (p.63)
    // -------------------------------------------------------------------------
    function verifyBooleanLaws(B) {
      const info = M.analyzeLattice(B);
      const n = B.n;
      const Mtab = B.meetTable;
      const Jtab = B.joinTable;
      const comp = (x) => info.complements[x][0];
      const z = B.bottom;
      const o = B.top;

      let h1 = true, h2 = true, h3 = true, h4 = true;
      let idem = true, bnd = true, abs = true, assoc = true, dm = true, invol = true, orderCons = true;

      for (let a = 0; a < n; a++) {
        if (Mtab[a][a] !== a || Jtab[a][a] !== a) idem = false;
        if (Jtab[a][z] !== a || Mtab[a][o] !== a) h3 = false;
        if (Jtab[a][o] !== o || Mtab[a][z] !== z) bnd = false;
        if (Jtab[a][comp(a)] !== o || Mtab[a][comp(a)] !== z) h4 = false;
        if (comp(comp(a)) !== a) invol = false;
        for (let b = 0; b < n; b++) {
          if (Mtab[a][b] !== Mtab[b][a] || Jtab[a][b] !== Jtab[b][a]) h1 = false;
          if (Mtab[a][Jtab[a][b]] !== a || Jtab[a][Mtab[a][b]] !== a) abs = false;
          if (comp(Jtab[a][b]) !== Mtab[comp(a)][comp(b)] || comp(Mtab[a][b]) !== Jtab[comp(a)][comp(b)]) dm = false;
          const le = B.leq[a][b];
          const prodZero = Mtab[a][comp(b)] === z;
          if (le !== prodZero) orderCons = false;
          for (let c = 0; c < n; c++) {
            if (Mtab[a][Jtab[b][c]] !== Jtab[Mtab[a][b]][Mtab[a][c]]
              || Jtab[a][Mtab[b][c]] !== Mtab[Jtab[a][b]][Jtab[a][c]]) h2 = false;
            if (Mtab[Mtab[a][b]][c] !== Mtab[a][Mtab[b][c]]
              || Jtab[Jtab[a][b]][c] !== Jtab[a][Jtab[b][c]]) assoc = false;
          }
        }
      }
      const compZeroOne = comp(z) === o && comp(o) === z;
      return {
        huntington: [
          { code: 'H₁ 交换律', expr: 'a·b=b·a, a+b=b+a', ok: h1 },
          { code: 'H₂ 分配律', expr: 'a·(b+c)=a·b+a·c 及对偶', ok: h2 },
          { code: 'H₃ 同一律', expr: 'a+0=a, a·1=a', ok: h3 },
          { code: 'H₄ 补元律', expr: 'a+ā=1, a·ā=0', ok: h4 },
        ],
        derived16: [
          { name: '① 幂等律 (a·a=a, a+a=a)', ok: idem },
          { name: '② 0-1 有界律 (a+1=1, a·0=0)', ok: bnd },
          { name: '③ 吸收律 (a·(a+b)=a)', ok: abs },
          { name: '④ 结合律 (·,+ 皆结合)', ok: assoc },
          { name: '⑤ 补元唯一性 & 0′=1, 1′=0', ok: info.hasUniqueComplements && compZeroOne },
          { name: '⑥ 对合律 (ā̄ = a)', ok: invol },
          { name: '⑦ De Morgan 律 ((a+b)′=ā·b̄)', ok: dm },
          { name: '⑧ 偏序等价 (a≤b ⇔ a·b̄=0)', ok: orderCons },
        ],
      };
    }

    function renderLawsTab() {
      const B = buildSpecialLattice(lawsLatKey === 'S6' ? 'S6' : 'S30');
      const v = verifyBooleanLaws(B);

      const grid = htmlEl('div', { className: 'split-wide' });
      container.appendChild(grid);

      // Left: Huntington & 16 Laws exhaustive checker
      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `定理 7.5.1 Huntington 4 公理 & 16 性质全量穷举验算（在 ${B.name} 上）`),
        htmlEl('div', { style: { display: 'flex', gap: '6px' } }, [
          htmlEl('button', {
            className: `btn btn-sm ${lawsLatKey === 'S6' ? 'btn-primary' : ''}`,
            onClick: () => { lawsLatKey = 'S6'; renderAll(); },
          }, 'S₆ (4元)'),
          htmlEl('button', {
            className: `btn btn-sm ${lawsLatKey === 'S30' ? 'btn-primary' : ''}`,
            onClick: () => { lawsLatKey = 'S30'; renderAll(); },
          }, 'S₃₀ (8元)'),
        ]),
      ]));
      const lBody = htmlEl('div', { className: 'panel-body' });

      lBody.appendChild(htmlEl('div', { style: { fontWeight: 700, fontSize: '12.5px', marginBottom: '6px', color: 'var(--accent-blue)' } },
        'Huntington 公理组 (仅需 4 条独立公理即可推出其余全部性质)：'));
      lBody.appendChild(htmlEl('div', { className: 'stat-chips', style: { marginBottom: '12px' } },
        v.huntington.map((item) => htmlEl('span', { className: `chip ${item.ok ? 'ok' : 'bad'}` },
          `${item.code} (${item.expr}) ${item.ok ? '✓' : '✗'}`))
      ));

      lBody.appendChild(htmlEl('div', { style: { fontWeight: 700, fontSize: '12.5px', marginBottom: '6px', color: 'var(--accent-teal)' } },
        '16 条布尔代数定理/对偶推论分组验算：'));
      lBody.appendChild(htmlEl('div', { className: 'stat-chips', style: { flexDirection: 'column', alignItems: 'stretch' } },
        v.derived16.map((item) => htmlEl('span', { className: `chip ${item.ok ? 'ok' : 'bad'}` },
          `${item.name} → 穷举 ${B.n}×${B.n} 成立 ${item.ok ? '✓' : '✗'}`))
      ));
      leftPanel.appendChild(lBody);
      grid.appendChild(leftPanel);

      // Right: Boolean Subalgebra vs Sublattice (PPT p.63)
      const rho3 = M.createPowerSetLattice(['a', 'b', 'c']);
      const validSub = Array.from(boolSubSel).filter((i) => i < rho3.n);
      boolSubSel = new Set(validSub);
      const subRes = M.checkSublattice(rho3, validSub);

      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '定理 7.5.2 布尔子代数判别 (p.63)：对 ·, +, 补元 全封闭'),
        htmlEl('span', { className: `chip ${subRes.isBooleanSubalgebra ? 'ok' : 'bad'}` },
          subRes.isBooleanSubalgebra ? '✓ 构成布尔子代数' : '✗ 非布尔子代数'),
      ]));
      const rBody = htmlEl('div', { className: 'panel-body' });

      rBody.appendChild(htmlEl('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' } }, [
        htmlEl('button', {
          className: 'btn btn-sm btn-primary',
          onClick: () => {
            boolSubSel = new Set([
              rho3.labels.indexOf('∅'),
              rho3.labels.indexOf('{a}'),
              rho3.labels.indexOf('{b,c}'),
              rho3.labels.indexOf('{a,b,c}'),
            ]);
            renderAll();
          },
        }, '加载 p.63 正例 S₁={∅,{a},{b,c},S}'),
        htmlEl('button', {
          className: 'btn btn-sm',
          onClick: () => {
            boolSubSel = new Set([
              rho3.labels.indexOf('∅'),
              rho3.labels.indexOf('{a}'),
              rho3.labels.indexOf('{b}'),
              rho3.labels.indexOf('{a,b}'),
            ]);
            renderAll();
          },
        }, '反例 {∅,{a},{b},{a,b}} (是子格却非子代数!)'),
      ]));

      const hl = new Map();
      subRes.subset.forEach((idx) => hl.set(idx, { fill: 'var(--accent-blue)', stroke: 'var(--accent-blue)', textColor: '#FFFFFF' }));
      subRes.compFailures.forEach((f) => hl.set(f.comp, { fill: 'var(--accent-rose)', stroke: 'var(--accent-rose)', textColor: '#FFFFFF' }));

      const { svg: svgSub } = renderHasseDiagram(rho3, {
        width: 390,
        height: 270,
        highlightNodes: hl,
        onNodeClick: (i) => {
          if (boolSubSel.has(i)) boolSubSel.delete(i);
          else boolSubSel.add(i);
          renderAll();
        },
        getSublabel: (i) => (subRes.compFailures.some((f) => f.comp === i) ? '缺此补元' : ''),
      });
      rBody.appendChild(htmlEl('div', { className: 'canvas-box' }, [svgSub]));

      const failNotes = [];
      if (!subRes.isAlgebraicSublattice) failNotes.push('∩ 或 ∪ 不封闭');
      if (!subRes.hasBottom || !subRes.hasTop) failNotes.push('缺少零元 ∅ 或全集 S');
      if (subRes.compFailures.length) {
        const f = subRes.compFailures[0];
        failNotes.push(`元素 ${rho3.labels[f.a]} 的全集补元 ${rho3.labels[f.comp]} ∉ S`);
      }

      rBody.appendChild(htmlEl('div', {
        className: `formula-banner ${subRes.isBooleanSubalgebra ? 'info' : 'warn'}`,
        style: { marginTop: '10px', fontSize: '12px' },
      }, [
        htmlEl('strong', {}, `当前 S = { ${subRes.subset.map((i) => rho3.labels[i]).join(', ') || '∅'} }（|S| = ${subRes.subset.length}，布尔子代数元数必为 2ᵏ）`),
        htmlEl('span', {},
          subRes.isBooleanSubalgebra
            ? '✓ 满足 ∩, ∪ 与全集补运算三封闭，独立构成 2ᵏ 元布尔代数！'
            : `✗ 失败原因：${failNotes.join('；')}。（易错提醒：虽然有些子集本身在内部诱导下有界有余，但必须继承母代数的 0, 1 与补运算才是“子代数”！）`),
      ]));

      rightPanel.appendChild(rBody);
      grid.appendChild(rightPanel);
    }

    // -------------------------------------------------------------------------
    // Tab 3: Minimal Elements (Atoms) Basis & Stone Triple Cube Isomorphism
    // -------------------------------------------------------------------------
    function renderStoneTab() {
      const Sdiv = stoneDim === 3 ? M.createDivisorLattice(30) : M.createDivisorLattice(6);
      const Rpow = stoneDim === 3 ? M.createPowerSetLattice(['a', 'b', 'c']) : M.createPowerSetLattice(['a', 'b']);
      const Bvec = M.createBooleanVectorLattice(stoneDim);
      const decomp = M.booleanBasisDecompose(Sdiv);

      // Keep bitmask in sync across all 3 structures:
      // Canonical mask bit j corresponds to atom j in ascending order (2,3,5 or {a},{b},{c})
      const maxMask = (1 << stoneDim) - 1;
      if (selectedAtomMask > maxMask) selectedAtomMask = maxMask;

      const bitStr = Array.from({ length: stoneDim }, (_, j) => ((selectedAtomMask >> j) & 1)).join(',');
      const divAtoms = decomp.atoms; // e.g. [2, 3, 5] indices in Sdiv

      function maskToDivIdx(mask) {
        let idx = Sdiv.bottom;
        for (let j = 0; j < stoneDim; j++) {
          if ((mask >> j) & 1) idx = Sdiv.joinTable[idx][divAtoms[j]];
        }
        return idx;
      }
      function divIdxToMask(idx) {
        let m = 0;
        for (let j = 0; j < stoneDim; j++) {
          if (Sdiv.leq[divAtoms[j]][idx]) m |= (1 << j);
        }
        return m;
      }
      function maskToPowIdx(mask) {
        return Rpow.masks.indexOf(mask);
      }
      function maskToBvecIdx(mask) {
        // Bvec label `(b0,b1,b2)` uses MSB first, while bit j is (mask >> j) & 1
        const bits = Array.from({ length: stoneDim }, (_, j) => ((mask >> j) & 1)).join(',');
        return Bvec.labels.indexOf(`(${bits})`);
      }

      const selDivIdx = maskToDivIdx(selectedAtomMask);
      const selPowIdx = maskToPowIdx(selectedAtomMask);
      const selVecIdx = maskToBvecIdx(selectedAtomMask);

      const activeAtomIndicesDiv = divAtoms.filter((_, j) => (selectedAtomMask >> j) & 1);
      const powAtoms = M.analyzeLattice(Rpow).atoms;
      const activeAtomIndicesPow = powAtoms.filter((_, j) => (selectedAtomMask >> j) & 1);
      const vecAtoms = M.analyzeLattice(Bvec).atoms;
      // Match Bvec atom whose 1-position equals j (MSB first!)
      const activeAtomIndicesVec = Array.from({ length: stoneDim }, (_, j) => {
        const b = Array.from({ length: stoneDim }, (_, k) => (k === j ? 1 : 0)).join(',');
        return Bvec.labels.indexOf(`(${b})`);
      }).filter((_, j) => (selectedAtomMask >> j) & 1);

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '布尔维数（基底原子数）：'),
          htmlEl('button', {
            className: `btn btn-sm ${stoneDim === 3 ? 'active' : ''}`,
            onClick: () => { stoneDim = 3; selectedAtomMask = 5; renderAll(); },
          }, '3 维 8 元：S₃₀ ≅ ρ({a,b,c}) ≅ B₃ (p.35 / p.76–78)'),
          htmlEl('button', {
            className: `btn btn-sm ${stoneDim === 2 ? 'active' : ''}`,
            onClick: () => { stoneDim = 2; selectedAtomMask = 3; renderAll(); },
          }, '2 维 4 元：S₆ ≅ ρ({a,b}) ≅ B₂'),
        ]),
      ]);
      container.appendChild(bar);

      const banner = htmlEl('div', { className: 'formula-banner info' }, [
        htmlEl('div', {
          innerHTML: renderTex(
            `\\text{基底(原子)唯一展开 (定理 7.5.3)：}\\quad `
            + `${Sdiv.latexLabels[selDivIdx]} = ${activeAtomIndicesDiv.length ? activeAtomIndicesDiv.map((i) => Sdiv.latexLabels[i]).join(' \\oplus ') : '1'} `
            + `\\longleftrightarrow ${Rpow.latexLabels[selPowIdx]} `
            + `\\longleftrightarrow (${bitStr})`
          ),
        }),
        htmlEl('span', { style: { fontSize: '12px' } },
          `Stone 表示定理 (7.5.6–7.5.8)：任意 ${Sdiv.n} = 2${stoneDim === 3 ? '³' : '²'} 元布尔代数皆拥有唯一包含 ${stoneDim} 个极小元素（原子）的基底 {${decomp.atomLabels.join(', ')}}，从而与幂集布尔代数及开关代数 B${stoneDim === 3 ? '₃' : '₂'} 完全同构！点击下任一图节点同步亮灯。`),
      ]);
      container.appendChild(banner);

      const grid3 = htmlEl('div', { className: 'grid-3', style: { marginTop: '12px' } });
      container.appendChild(grid3);

      const mkCubePanel = (title, L, selIdx, atomHighlights, idxToMaskFn) => {
        const panel = htmlEl('div', { className: 'panel' });
        panel.appendChild(htmlEl('div', { className: 'panel-head' }, [
          htmlEl('span', { className: 'panel-title', style: { fontSize: '13px' } }, title),
          htmlEl('span', { className: 'chip ok' }, L.labels[selIdx]),
        ]));
        const hl = new Map();
        atomHighlights.forEach((idx) => {
          hl.set(idx, { fill: 'var(--accent-teal)', stroke: 'var(--accent-teal)', textColor: '#FFFFFF' });
        });
        hl.set(selIdx, { fill: 'var(--accent-blue)', stroke: 'var(--accent-amber)', textColor: '#FFFFFF' });

        const { svg } = renderHasseDiagram(L, {
          width: 280,
          height: 270,
          padX: 34,
          padY: 32,
          nodeRadius: 17,
          highlightNodes: hl,
          selectedNodes: [selIdx],
          getSublabel: (i) => (i === selIdx ? '★选中' : (atomHighlights.includes(i) ? '原子分量' : '')),
          onNodeClick: (i) => {
            selectedAtomMask = idxToMaskFn(i);
            renderAll();
          },
        });
        panel.appendChild(htmlEl('div', { className: 'panel-body' }, [htmlEl('div', { className: 'canvas-box' }, [svg])]));
        return panel;
      };

      grid3.appendChild(mkCubePanel(`① ${Sdiv.name}`, Sdiv, selDivIdx, activeAtomIndicesDiv, divIdxToMask));
      grid3.appendChild(mkCubePanel(`② ${Rpow.name}`, Rpow, selPowIdx, activeAtomIndicesPow, (i) => Rpow.masks[i]));
      grid3.appendChild(mkCubePanel(`③ 开关代数 B${stoneDim === 3 ? '₃' : '₂'}`, Bvec, selVecIdx, activeAtomIndicesVec, (i) => {
        // Parse "(b0,b1,...)" back to canonical bitmask (b_j -> bit j)
        const parts = Bvec.labels[i].slice(1, -1).split(',').map(Number);
        return parts.reduce((acc, bit, j) => acc | (bit << j), 0);
      }));
    }

    // -------------------------------------------------------------------------
    // Tab 4: Boolean Homomorphism Lemmas 2-4 (p.69-71)
    // -------------------------------------------------------------------------
    function renderBoolHomTab() {
      const sc = getBoolHomScenario(bHomScenario);
      const { L1, L2, defaultMap } = sc;
      if (!bHomCustomMap || bHomCustomMap.length !== L1.n || bHomCustomMap.some((y) => y < 0 || y >= L2.n)) {
        bHomCustomMap = defaultMap.slice();
      }
      const chk = M.checkLatticeMap(L1, L2, bHomCustomMap);

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '引理对比预设：'),
          ...[
            ['proj_b2_b1', 'p.69 布尔同态投影 (B₂→B₁)'],
            ['emb_b1_b2', '引理4 反例: B₁→B₂ 格同态非布尔同态'],
            ['const_top', '常值映到 1: 格同态但不保0与补'],
          ].map(([k, lbl]) => htmlEl('button', {
            className: `btn btn-sm ${bHomScenario === k ? 'active' : ''}`,
            onClick: () => { bHomScenario = k; bHomCustomMap = null; renderAll(); },
          }, lbl)),
        ]),
      ]);
      container.appendChild(bar);

      const status = htmlEl('div', {
        className: `formula-banner ${chk.isBooleanHom ? 'info' : 'warn'}`,
      }, [
        htmlEl('div', { className: 'stat-chips' }, [
          htmlEl('span', { className: `chip ${chk.meetPreserving ? 'ok' : 'bad'}` }, `保 · (×)：${chk.meetPreserving ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${chk.joinPreserving ? 'ok' : 'bad'}` }, `保 + (⊕)：${chk.joinPreserving ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${chk.isHomomorphism ? 'ok' : 'bad'}` }, `格同态 (仅保·和+)：${chk.isHomomorphism ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${chk.preservesZero ? 'ok' : 'bad'}` }, `保 0：g(${L1.labels[L1.bottom]})=${L2.labels[bHomCustomMap[L1.bottom]]} (${chk.preservesZero ? '✓' : `≠${L2.labels[L2.bottom]}`})`),
          htmlEl('span', { className: `chip ${chk.preservesOne ? 'ok' : 'bad'}` }, `保 1：g(${L1.labels[L1.top]})=${L2.labels[bHomCustomMap[L1.top]]} (${chk.preservesOne ? '✓' : `≠${L2.labels[L2.top]}`})`),
          htmlEl('span', { className: `chip ${chk.compFailures.length === 0 ? 'ok' : 'bad'}` }, `保补元：${chk.compFailures.length === 0 ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${chk.isBooleanHom ? 'ok' : 'bad'}` }, `布尔同态 (引理2–4)：${chk.isBooleanHom ? '✓ 全部满足' : '✗ 非布尔同态'}`),
        ]),
        htmlEl('span', { style: { fontSize: '12px' } }, sc.note),
      ]);
      container.appendChild(status);

      const grid = htmlEl('div', { className: 'split-wide', style: { marginTop: '12px' } });
      container.appendChild(grid);

      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L1.name}  ⟶  ${L2.name}`),
      ]));
      const h1 = renderHasseDiagram(L1, { width: 290, height: 260, getSublabel: (i) => `↦${L2.labels[bHomCustomMap[i]]}` });
      const h2 = renderHasseDiagram(L2, { width: 290, height: 260 });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-body' }, [
        htmlEl('div', { className: 'grid-2' }, [
          htmlEl('div', { className: 'canvas-box' }, [h1.svg]),
          htmlEl('div', { className: 'canvas-box' }, [h2.svg]),
        ]),
      ]));
      grid.appendChild(leftPanel);

      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '修改 g(x) 体验引理 3（保 · 和 补 ⇒ 自动布尔同态）'),
      ]));
      const rBody = htmlEl('div', { className: 'panel-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
      for (let x = 0; x < L1.n; x++) {
        rBody.appendChild(htmlEl('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
          htmlEl('span', { style: { fontWeight: 700, fontSize: '13px' } }, `g(${L1.labels[x]}) =`),
          (() => {
            const s = htmlEl('select', { className: 'ctrl-select', style: { flex: 1 } });
            L2.labels.forEach((lab, yIdx) => {
              const o = htmlEl('option', { value: yIdx }, lab);
              if (yIdx === bHomCustomMap[x]) o.selected = true;
              s.appendChild(o);
            });
            s.addEventListener('change', () => { bHomCustomMap[x] = Number(s.value); renderAll(); });
            return s;
          })(),
        ]));
      }
      rightPanel.appendChild(rBody);
      grid.appendChild(rightPanel);
    }

    renderAll();
    return { applyPreset };
  }

  DM2.Labs.ch72 = {
    id: 'ch72',
    title: '7.4–7.5 特殊格与布尔代数',
    badge: 'N₅/M₃ · Stone',
    subtitle: '特殊格谱系、禁子格扫描、16性质/Huntington、子代数与 Stone 表示',
    render,
  };
})(window);
