/**
 * Lab 7.1 (Sections 7.2-7.3): Poset vs Algebraic Lattices, Duality,
 * Sublattices (p.21 Cube), Distributive/Modular Inequalities (p.24-28),
 * and Lattice Homomorphisms vs Order-Preserving Maps (p.29-37).
 */
(function (root) {
  'use strict';

  const DM2 = root.DM2;
  const M = DM2.Math;
  const { el, htmlEl, renderHasseDiagram, PALETTE } = DM2.Svg;
  const { renderTex } = DM2.KaTeX;

  function buildNamedLattice(key) {
    if (key === 'S6') return M.createDivisorLattice(6);
    if (key === 'S12') return M.createDivisorLattice(12);
    if (key === 'S24') return M.createDivisorLattice(24);
    if (key === 'S30') return M.createDivisorLattice(30);
    if (key === 'rho2') return M.createPowerSetLattice(['a', 'b']);
    if (key === 'prop') return M.createPropositionLattice();
    if (key === 'M3') return M.createDiamondM3();
    if (key === 'N5') return M.createPentagonN5();
    if (key === 'cube') return M.createCube8P21();
    return M.createDivisorLattice(6);
  }

  function plainSym(sym) {
    const map = {
      '\\le': '≤',
      '\\ge': '≥',
      '\\subseteq': '⊆',
      '\\supseteq': '⊇',
      '\\Leftarrow': '⇐',
      '\\Rightarrow': '⇒',
      '\\times': '×',
      '\\oplus': '⊕',
      '\\cap': '∩',
      '\\cup': '∪',
      '\\land': '∧',
      '\\lor': '∨',
      '\\gcd': 'gcd',
      '\\mathrm{lcm}': 'lcm',
      D: 'D',
      'D^*': 'D*',
    };
    return map[sym] || sym;
  }

  function render(container, ctx) {
    let tab = 'dual'; // 'dual' | 'sublattice' | 'ineq' | 'hom'

    // Tab 1 state
    let latKey = 'S6';
    let isDual = false;
    let pickA = 1;
    let pickB = 2;

    // Tab 2 state (p.21 Cube vs S24)
    let subHostKey = 'cube';
    let subSelection = new Set([0, 1, 2, 3]); // S1 = {a1,a2,a3,a4}

    // Tab 3 state (p.24-28 inequalities)
    let ineqLatKey = 'N5';
    let ineqA = 1; // a
    let ineqB = 3; // c (single branch in N5)
    let ineqC = 2; // b (in N5: a < b)

    // Tab 4 state (p.29-37 homomorphisms)
    let homScenario = 'p30_hom';
    let customMap = null;

    function getHomScenarioData(key) {
      if (key === 'p30_hom') {
        const L1 = M.createPowerSetLattice(['a', 'b']);
        const L2 = M.createChainLattice(2, ['0', '1']);
        const map = L1.labels.map((lab) => (lab.includes('a') ? 1 : 0));
        return {
          title: 'p.30 例：ρ({a,b}) → {0,1} 格同态（满射非单射）',
          L1, L2, defaultMap: map,
          note: '含 a 的子集映到 1，其余映到 0；既保 ×(∩) 又保 ⊕(∪)，像集 g(L₁) 构成 L₂ 的代数子格（定理 7.3.6）。',
        };
      }
      if (key === 'p32_sig1' || key === 'p32_sig2') {
        const L1 = M.createPowerSetLattice(['b', 'c']);
        // Rename L1 labels to PPT p.32 notation a, b, c, d
        L1.labels = ['a', 'b', 'c', 'd'];
        L1.latexLabels = ['a', 'b', 'c', 'd'];
        L1.name = 'L₁ = {a < b, c < d} (PPT p.32)';
        const L2 = M.createChainLattice(2, ['a₁', 'd₁']);
        L2.name = 'L₂ = {a₁ < d₁}';
        if (key === 'p32_sig1') {
          return {
            title: 'p.32 反例 σ₁：保序且保 ×，但不保 ⊕',
            L1, L2, defaultMap: [0, 0, 0, 1],
            note: 'σ₁(a)=σ₁(b)=σ₁(c)=a₁, σ₁(d)=d₁：保序成立，但 σ₁(b⊕c)=σ₁(d)=d₁ ≠ a₁=σ₁(b)⊕σ₁(c)。',
          };
        }
        return {
          title: 'p.32 反例 σ₂：保序且保 ⊕，但不保 ×',
          L1, L2, defaultMap: [0, 1, 1, 1],
          note: 'σ₂(a)=a₁, σ₂(b)=σ₂(c)=σ₂(d)=d₁：保序成立，但 σ₂(b×c)=σ₂(a)=a₁ ≠ d₁=σ₂(b)×σ₂(c)。',
        };
      }
      if (key === 'p33_sig3') {
        const L1 = M.createPowerSetLattice(['b', 'c']);
        L1.labels = ['a', 'b', 'c', 'd'];
        L1.latexLabels = ['a', 'b', 'c', 'd'];
        L1.name = 'L₁ = {a < b, c < d}';
        const L3 = M.createChainLattice(4, ['a₂', 'b₂', 'c₂', 'd₂']);
        L3.name = 'L₃ = {a₂ < b₂ < c₂ < d₂}';
        return {
          title: 'p.33 反例 σ₃：保序双射却不是格同态！',
          L1, L2: L3, defaultMap: [0, 1, 2, 3],
          note: '定理 7.3.7 关键警示：仅保序（x≤y ⇒ g(x)≤g(y)）且一一对应仍不足以成为格同构！必须双向保序（等价于同态）。',
        };
      }
      // p35_iso: rho({a,b,c}) -> S30
      const rho3 = M.createPowerSetLattice(['a', 'b', 'c']);
      const S30 = M.createDivisorLattice(30);
      const map = rho3.masks.map((mask) => {
        const v = (mask & 1 ? 2 : 1) * (mask & 2 ? 3 : 1) * (mask & 4 ? 5 : 1);
        return S30.labels.indexOf(String(v));
      });
      return {
        title: 'p.35 例：(ρ({a,b,c}), ⊆) ≅ (S₃₀, D) 格同构',
        L1: rho3, L2: S30, defaultMap: map,
        note: '单元素原子 {a}↦2, {b}↦3, {c}↦5 诱导双射同态 g(A∪B)=lcm(g(A),g(B)) 与 g(A∩B)=gcd(g(A),g(B))，逆映射亦为格同构（定理 7.3.7）。',
      };
    }

    function applyPreset(p) {
      if (!p) return;
      if (p === 'lat-dual') {
        tab = 'dual';
        latKey = 'S12';
        isDual = true;
        pickA = 1;
        pickB = 2;
      } else if (p === 'lat-prop-arrow') {
        tab = 'dual';
        latKey = 'prop';
        isDual = false;
        pickA = 1;
        pickB = 2;
      } else if (p === 'lat-sublattice-p21') {
        tab = 'sublattice';
        subHostKey = 'cube';
        subSelection = new Set([0, 1, 3, 6]); // S2 = {a1,a2,a4,a7} strict poset-only counterexample
      } else if (p === 'lat-dist-ineq') {
        tab = 'ineq';
        ineqLatKey = 'S12';
        ineqA = 1;
        ineqB = 2;
        ineqC = 3;
      } else if (p === 'lat-mod-pitfall') {
        tab = 'ineq';
        ineqLatKey = 'N5';
        ineqA = 1; // a
        ineqB = 3; // c (single branch)
        ineqC = 2; // b (a < b) -> a <= b yet a + (c*b) = a != b = (a+c)*b!
      } else if (p === 'lat-hom-p30') {
        tab = 'hom';
        homScenario = 'p30_hom';
        customMap = null;
      } else if (p === 'lat-order-counter') {
        tab = 'hom';
        homScenario = 'p32_sig1';
        customMap = null;
      } else if (p === 'lat-iso-s30') {
        tab = 'hom';
        homScenario = 'p35_iso';
        customMap = null;
      }
      renderAll();
    }

    function renderAll() {
      container.innerHTML = '';

      const header = htmlEl('div', { className: 'lab-header' }, [
        htmlEl('div', { className: 'lab-title-wrap' }, [
          htmlEl('h1', {}, [
            '7.2–7.3 格的定义、性质与格同态',
            htmlEl('span', { className: 'lab-badge' }, 'p.1–37 · 半序格 / 代数格 / 格同态'),
          ]),
          htmlEl('p', { className: 'lab-desc' }, '半序定义从“最小上界/最大下界”出发，代数定义从“交换、结合、吸收”两运算出发；两者等价（定理 7.2.1）且一切命题皆服从对偶原理。'),
        ]),
        htmlEl('div', { className: 'lab-tabs' }, [
          htmlEl('button', {
            className: `lab-tab ${tab === 'dual' ? 'active' : ''}`,
            onClick: () => { tab = 'dual'; renderAll(); },
          }, '半序↔代数格 & 对偶翻转'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'sublattice' ? 'active' : ''}`,
            onClick: () => { tab = 'sublattice'; renderAll(); },
          }, '代数子格 vs 半序子格 (p.21 立方体)'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'ineq' ? 'active' : ''}`,
            onClick: () => { tab = 'ineq'; renderAll(); },
          }, '分配 / 模不等式与 p.28 易错探针'),
          htmlEl('button', {
            className: `lab-tab ${tab === 'hom' ? 'active' : ''}`,
            onClick: () => { tab = 'hom'; customMap = null; renderAll(); },
          }, '格同态 vs 保序映射与同构 (p.30–37)'),
        ]),
      ]);
      container.appendChild(header);

      if (tab === 'dual') renderDualTab();
      else if (tab === 'sublattice') renderSublatticeTab();
      else if (tab === 'ineq') renderIneqTab();
      else renderHomTab();
    }

    // -------------------------------------------------------------------------
    // Tab 1: Poset <-> Algebraic Lattice & Duality Flip
    // -------------------------------------------------------------------------
    function renderDualTab() {
      const baseL = buildNamedLattice(latKey);
      const L = isDual ? M.dualLattice(baseL) : baseL;
      if (pickA >= L.n) pickA = 0;
      if (pickB >= L.n) pickB = Math.min(1, L.n - 1);

      const algCheck = M.buildLatticeFromAlgebra({
        id: `${L.id}_alg`,
        labels: L.labels,
        meetTable: L.meetTable,
        joinTable: L.joinTable,
      }).algChecks;

      const meetAB = L.meetTable[pickA][pickB];
      const joinAB = L.joinTable[pickA][pickB];

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '选择经典格 L：'),
          ...[
            ['S6', '(S₆, D)'],
            ['S12', '(S₁₂, D)'],
            ['S30', '(S₃₀, D)'],
            ['rho2', 'ρ({a,b})'],
            ['prop', '命题逆蕴涵 (S,⇐) [p.8]'],
            ['N5', '五角格 N₅'],
            ['M3', '钻石格 M₃'],
          ].map(([k, lbl]) => htmlEl('button', {
            className: `btn btn-sm ${latKey === k ? 'active' : ''}`,
            onClick: () => { latKey = k; pickA = 0; pickB = Math.min(1, buildNamedLattice(k).n - 1); renderAll(); },
          }, lbl)),
        ]),
        htmlEl('button', {
          className: `btn btn-sm ${isDual ? 'btn-primary' : ''}`,
          onClick: () => { isDual = !isDual; renderAll(); },
        }, isDual ? '⇅ 当前为对偶格 L* (已倒置 Hasse 图)' : '⇅ 触发对偶翻转 L → L* (× ↔ ⊕)'),
      ]);
      container.appendChild(bar);

      const grid = htmlEl('div', { className: 'split-wide' });
      container.appendChild(grid);

      // Left Panel: Interactive Hasse Diagram (click two nodes to test inf/sup)
      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L.name}（点击任意两节点实时求下确界/上确界）`),
        htmlEl('span', { className: 'chip ok' }, `${L.n} 元 · 格公理全部通过`),
      ]));
      const leftBody = htmlEl('div', { className: 'panel-body' });

      const hlMap = new Map();
      hlMap.set(pickA, { fill: 'var(--accent-blue)', stroke: 'var(--accent-blue)', textColor: '#FFFFFF' });
      hlMap.set(pickB, { fill: 'var(--accent-teal)', stroke: 'var(--accent-teal)', textColor: '#FFFFFF' });
      if (meetAB !== pickA && meetAB !== pickB) {
        hlMap.set(meetAB, { fill: 'var(--accent-rose)', stroke: 'var(--accent-rose)', textColor: '#FFFFFF' });
      }
      if (joinAB !== pickA && joinAB !== pickB) {
        hlMap.set(joinAB, { fill: 'var(--accent-amber)', stroke: 'var(--accent-amber)', textColor: '#FFFFFF' });
      }

      const { svg } = renderHasseDiagram(L, {
        width: 420,
        height: 310,
        highlightNodes: hlMap,
        selectedNodes: [pickA, pickB],
        getSublabel: (i) => {
          const tags = [];
          if (i === pickA) tags.push('a');
          if (i === pickB) tags.push('b');
          if (i === meetAB) tags.push('inf');
          if (i === joinAB) tags.push('sup');
          return tags.join('/');
        },
        onNodeClick: (i) => {
          pickA = pickB;
          pickB = i;
          renderAll();
        },
      });
      leftBody.appendChild(htmlEl('div', { className: 'canvas-box' }, [svg]));

      leftBody.appendChild(htmlEl('div', { className: 'formula-banner info', style: { marginTop: '10px' } }, [
        htmlEl('div', {
          innerHTML: renderTex(
            `a = ${L.latexLabels[pickA]},\\ b = ${L.latexLabels[pickB]} \\implies `
            + `\\inf\\{a,b\\} = a ${L.meetSymbol} b = ${L.latexLabels[meetAB]},\\quad `
            + `\\sup\\{a,b\\} = a ${L.joinSymbol} b = ${L.latexLabels[joinAB]}`
          ),
        }),
        htmlEl('span', { style: { fontSize: '12px' } },
          `${L.id === 'PropImplies'
            ? '【PPT 例 7.2.4】在逆蕴涵关系 ⇐ 下，永假式 F 反而在顶层、永真式 T 在底层，且 sup = ∧、inf = ∨！'
            : L.id === 'PropImplies_dual'
              ? '【例 7.2.4 对偶 L*】翻转到常规蕴涵关系 ⇒ 后，T 回到顶层、F 回到底层，且 inf = ∧、sup = ∨。'
              : isDual
                ? '对偶原理 (p.22)：把原图上下倒置即得对偶格 L*，原先的 × 变为 ⊕，原先的 ⊕ 变为 ×。'
                : `偏序与代数等价：a ${plainSym(L.relSymbol)} b 成立当且仅当 a ${plainSym(L.meetSymbol)} b = a（即当前 a, b ${L.leq[pickA][pickB] ? '满足偏序' : '不满足偏序'}）。`}`),
      ]));
      leftPanel.appendChild(leftBody);
      grid.appendChild(leftPanel);

      // Right Panel: Algebraic Axiom Verification + Meet/Join Tables
      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '定义 7.2.2 代数算律体检 & 双运算表'),
        htmlEl('span', { className: `chip ${algCheck.isAlgebraicLattice ? 'ok' : 'bad'}` },
          algCheck.isAlgebraicLattice ? '✓ 等价代数格 (定理 7.2.1)' : '✗ 非代数格'),
      ]));
      const rightBody = htmlEl('div', { className: 'panel-body' });

      rightBody.appendChild(htmlEl('div', { className: 'stat-chips', style: { marginBottom: '12px' } }, [
        htmlEl('span', { className: `chip ${algCheck.commMeet && algCheck.commJoin ? 'ok' : 'bad'}` }, '交换律 ×,⊕ ✓'),
        htmlEl('span', { className: `chip ${algCheck.assocMeet && algCheck.assocJoin ? 'ok' : 'bad'}` }, '结合律 ×,⊕ ✓'),
        htmlEl('span', { className: `chip ${algCheck.absMeetJoin && algCheck.absJoinMeet ? 'ok' : 'bad'}` }, '吸收律 a×(a⊕b)=a, a⊕(a×b)=a ✓'),
        htmlEl('span', { className: `chip ${algCheck.idemMeet && algCheck.idemJoin ? 'ok' : 'bad'}` }, '导出幂等律 a×a=a, a⊕a=a ✓'),
      ]));

      const mkTableCard = (title, tblData, clsMark) => {
        const wrap = htmlEl('div', { className: 'alg-table-wrap', style: { marginBottom: '10px' } });
        const t = htmlEl('table', { className: 'alg-table' });
        t.appendChild(htmlEl('thead', {}, [
          htmlEl('tr', {}, [htmlEl('th', {}, title), ...L.labels.map((l) => htmlEl('th', {}, l))]),
        ]));
        const tb = htmlEl('tbody');
        for (let i = 0; i < L.n; i++) {
          const r = htmlEl('tr', {}, [htmlEl('th', {}, L.labels[i])]);
          for (let j = 0; j < L.n; j++) {
            const hi = (i === pickA && j === pickB) || (i === pickB && j === pickA);
            r.appendChild(htmlEl('td', { className: hi ? clsMark : '' }, L.labels[tblData[i][j]]));
          }
          tb.appendChild(r);
        }
        t.appendChild(tb);
        wrap.appendChild(t);
        return wrap;
      };

      rightBody.appendChild(mkTableCard(`${plainSym(L.meetSymbol)} (最大下界)`, L.meetTable, 'hl-amber'));
      rightBody.appendChild(mkTableCard(`${plainSym(L.joinSymbol)} (最小上界)`, L.joinTable, 'hl-ok'));
      rightPanel.appendChild(rightBody);
      grid.appendChild(rightPanel);
    }

    // -------------------------------------------------------------------------
    // Tab 2: Algebraic Sublattice vs Poset Sublattice (p.21 Cube Counterexample)
    // -------------------------------------------------------------------------
    function renderSublatticeTab() {
      const L = buildNamedLattice(subHostKey);
      const validSel = Array.from(subSelection).filter((i) => i < L.n);
      subSelection = new Set(validSel);
      const res = M.checkSublattice(L, validSel);

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '底格 L：'),
          htmlEl('button', {
            className: `btn btn-sm ${subHostKey === 'cube' ? 'active' : ''}`,
            onClick: () => { subHostKey = 'cube'; subSelection = new Set([0, 1, 3, 6]); renderAll(); },
          }, 'PPT p.21 8元立方体'),
          htmlEl('button', {
            className: `btn btn-sm ${subHostKey === 'S24' ? 'active' : ''}`,
            onClick: () => {
              subHostKey = 'S24';
              const s24 = buildNamedLattice('S24');
              subSelection = new Set([1, 2, 3, 6].map((v) => s24.labels.indexOf(String(v))));
              renderAll();
            },
          }, 'p.9 正因子格 (S₂₄, D)'),
        ]),
        ...(subHostKey === 'cube'
          ? [
            htmlEl('button', {
              className: 'btn btn-sm btn-primary',
              onClick: () => { subSelection = new Set([0, 1, 3, 6]); renderAll(); },
            }, 'p.21 反例 S₂={a₁,a₂,a₄,a₇} (仅半序子格!)'),
            htmlEl('button', {
              className: 'btn btn-sm',
              onClick: () => { subSelection = new Set([0, 1, 2, 3]); renderAll(); },
            }, 'p.21 正例 S₁={a₁,a₂,a₃,a₄} (同为代数/半序子格)'),
          ]
          : [
            htmlEl('button', {
              className: 'btn btn-sm',
              onClick: () => {
                subSelection = new Set([1, 2, 3, 6].map((v) => L.labels.indexOf(String(v))));
                renderAll();
              },
            }, '加载 p.9 子格 S₆={1,2,3,6}'),
          ]),
      ]);
      container.appendChild(bar);

      const grid = htmlEl('div', { className: 'split-wide' });
      container.appendChild(grid);

      // Left: Main lattice L with selected nodes & escaped meet/join nodes highlighted
      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L.name}（点击节点增删子集 S 元素）`),
        htmlEl('span', { className: 'chip ok' }, `|S| = ${res.subset.length}`),
      ]));
      const leftBody = htmlEl('div', { className: 'panel-body' });

      const hl = new Map();
      res.subset.forEach((idx) => {
        hl.set(idx, { fill: 'var(--accent-blue)', stroke: 'var(--accent-blue)', textColor: '#FFFFFF' });
      });
      res.meetFailures.forEach((f) => {
        hl.set(f.res, { fill: 'var(--accent-rose)', stroke: 'var(--accent-rose)', textColor: '#FFFFFF' });
      });
      res.joinFailures.forEach((f) => {
        hl.set(f.res, { fill: 'var(--accent-amber)', stroke: 'var(--accent-amber)', textColor: '#FFFFFF' });
      });

      const { svg: svgL } = renderHasseDiagram(L, {
        width: 410,
        height: 310,
        highlightNodes: hl,
        onNodeClick: (i) => {
          if (subSelection.has(i)) subSelection.delete(i);
          else subSelection.add(i);
          renderAll();
        },
        getSublabel: (i) => {
          const mf = res.meetFailures.find((f) => f.res === i);
          const jf = res.joinFailures.find((f) => f.res === i);
          if (mf) return `${L.labels[mf.a]}×${L.labels[mf.b]}`;
          if (jf) return `${L.labels[jf.a]}⊕${L.labels[jf.b]}`;
          return '';
        },
      });
      leftBody.appendChild(htmlEl('div', { className: 'canvas-box' }, [svgL]));
      leftPanel.appendChild(leftBody);
      grid.appendChild(leftPanel);

      // Right: Induced poset & Verdict comparison
      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '子集 S 的双视角判定'),
        htmlEl('span', { className: `chip ${res.isAlgebraicSublattice ? 'ok' : (res.isPosetSublattice ? 'warn' : 'bad')}` },
          res.isAlgebraicSublattice ? '代数子格 ✓ (必为半序子格)'
            : res.isPosetSublattice ? '仅半序子格（非代数子格！）'
              : '非子格 ✗'),
      ]));
      const rightBody = htmlEl('div', { className: 'panel-body' });

      rightBody.appendChild(htmlEl('div', { className: 'stat-chips', style: { marginBottom: '10px', flexDirection: 'column', alignItems: 'stretch' } }, [
        htmlEl('span', { className: `chip ${res.isPosetSublattice ? 'ok' : 'bad'}` },
          `定义 7.2.1' 半序子格（自身构成格）：${res.isPosetSublattice ? '✓ 成立（S 内部任意两元在 S 中有自己的确界）' : '✗ 不成立'}`),
        htmlEl('span', { className: `chip ${res.isAlgebraicSublattice ? 'ok' : 'bad'}` },
          `定义 7.2.2' 代数子格（对原格的 ×, ⊕ 封闭）：${res.isAlgebraicSublattice ? '✓ 完全封闭' : '✗ 逸出 S 外！'}`),
      ]));

      if (res.inducedPoset.n > 0) {
        const { svg: svgSub } = renderHasseDiagram(res.inducedPoset, { width: 320, height: 210 });
        rightBody.appendChild(htmlEl('div', { className: 'canvas-box' }, [svgSub]));
      } else {
        rightBody.appendChild(htmlEl('div', { className: 'canvas-box', style: { padding: '24px', textAlign: 'center', fontSize: '12.5px', color: 'var(--text-muted)' } },
          '当前子集 S = ∅，点击左侧 Hasse 图节点即可添加元素。'));
      }

      const failNotes = [];
      if (res.meetFailures.length) {
        const f = res.meetFailures[0];
        const indMeet = res.isPosetSublattice
          ? res.inducedPoset.meetTable[res.subset.indexOf(f.a)][res.subset.indexOf(f.b)]
          : null;
        failNotes.push(`× 逃逸见证：${L.labels[f.a]} × ${L.labels[f.b]} = ${L.labels[f.res]} ∉ S`
          + `${indMeet !== null ? `（但在 S 内部两者下界只有 ${L.labels[res.subset[indMeet]]}，所以 S 是半序子格而非代数子格！）` : ''}`);
      }
      if (res.joinFailures.length) {
        const f = res.joinFailures[0];
        failNotes.push(`⊕ 逃逸见证：${L.labels[f.a]} ⊕ ${L.labels[f.b]} = ${L.labels[f.res]} ∉ S`);
      }

      rightBody.appendChild(htmlEl('div', {
        className: `formula-banner ${res.isStrictPosetOnly ? 'warn' : 'info'}`,
        style: { marginTop: '10px' },
      }, [
        htmlEl('strong', {}, `当前 S = { ${res.subset.map((i) => L.labels[i]).join(', ') || '∅'} }`),
        htmlEl('span', { style: { fontSize: '12px' } },
          failNotes.length ? failNotes.join('；') : '定理 (p.19)：代数子格必是半序子格，且本例全部乘/加封闭。'),
      ]));

      rightPanel.appendChild(rightBody);
      grid.appendChild(rightPanel);
    }

    // -------------------------------------------------------------------------
    // Tab 3: Distributive & Modular Inequalities & p.28 MCQ Trap
    // -------------------------------------------------------------------------
    function renderIneqTab() {
      const L = buildNamedLattice(ineqLatKey);
      if (ineqA >= L.n) ineqA = 0;
      if (ineqB >= L.n) ineqB = Math.min(1, L.n - 1);
      if (ineqC >= L.n) ineqC = Math.min(2, L.n - 1);

      const Mtab = L.meetTable;
      const Jtab = L.joinTable;

      // Theorem 7.3.3 Distributive Inequalities
      const d1L = Jtab[ineqA][Mtab[ineqB][ineqC]];
      const d1R = Mtab[Jtab[ineqA][ineqB]][Jtab[ineqA][ineqC]];
      const d1Holds = L.leq[d1L][d1R];

      const d2L = Jtab[Mtab[ineqA][ineqB]][Mtab[ineqA][ineqC]];
      const d2R = Mtab[ineqA][Jtab[ineqB][ineqC]];
      const d2Holds = L.leq[d2L][d2R];

      // Theorem 7.3.4 Modular Inequality: if a <= c then a+(b*c) <= (a+b)*c
      const aLeC = L.leq[ineqA][ineqC];
      const modL = Jtab[ineqA][Mtab[ineqB][ineqC]];
      const modR = Mtab[Jtab[ineqA][ineqB]][ineqC];
      const modHolds = !aLeC || L.leq[modL][modR];
      const modEqHolds = modL === modR;

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '选择格 L：'),
          ...[
            ['N5', '五角格 N₅ (反例王)'],
            ['M3', '钻石格 M₃'],
            ['S12', '(S₁₂, D)'],
            ['S30', '(S₃₀, D) 布尔格'],
          ].map(([k, lbl]) => htmlEl('button', {
            className: `btn btn-sm ${ineqLatKey === k ? 'active' : ''}`,
            onClick: () => {
              ineqLatKey = k;
              if (k === 'N5') {
                ineqA = 1; ineqB = 3; ineqC = 2;
              } else {
                ineqA = 1;
                ineqB = Math.min(2, buildNamedLattice(k).n - 1);
                ineqC = Math.min(3, buildNamedLattice(k).n - 1);
              }
              renderAll();
            },
          }, lbl)),
        ]),
        ...[['a', ineqA, (v) => { ineqA = v; }], ['b', ineqB, (v) => { ineqB = v; }], ['c', ineqC, (v) => { ineqC = v; }]].map(([name, val, setter]) =>
          htmlEl('div', { className: 'ctrl-group' }, [
            htmlEl('label', {}, `${name} =`),
            (() => {
              const sel = htmlEl('select', { className: 'ctrl-select' });
              L.labels.forEach((l, idx) => {
                const o = htmlEl('option', { value: idx }, l);
                if (idx === val) o.selected = true;
                sel.appendChild(o);
              });
              sel.addEventListener('change', () => { setter(Number(sel.value)); renderAll(); });
              return sel;
            })(),
          ])
        ),
        htmlEl('button', {
          className: 'btn btn-sm btn-primary',
          onClick: () => {
            // Try finding counterexample to modular equality or distributive equality
            const info = M.analyzeLattice(L);
            if (info.modWitness) {
              ineqA = info.modWitness.a;
              ineqB = info.modWitness.b;
              ineqC = info.modWitness.c;
            } else if (info.distWitness) {
              ineqA = info.distWitness.a;
              ineqB = info.distWitness.b;
              ineqC = info.distWitness.c;
            } else {
              // Pick a not<= c to demonstrate p.28 Option D pitfall!
              outer: for (let a = 0; a < L.n; a++) {
                for (let c = 0; c < L.n; c++) {
                  if (L.leq[a][c]) continue;
                  for (let b = 0; b < L.n; b++) {
                    if (Jtab[a][Mtab[b][c]] !== Mtab[Jtab[a][b]][c]) {
                      ineqA = a; ineqB = b; ineqC = c;
                      break outer;
                    }
                  }
                }
              }
            }
            renderAll();
          },
        }, '一键捕捉等式反例 (a,b,c)'),
      ]);
      container.appendChild(bar);

      const grid = htmlEl('div', { className: 'split-wide' });
      container.appendChild(grid);

      const leftPanel = htmlEl('div', { className: 'panel' });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L.name} · 三元素 (a, b, c) 定位`),
      ]));
      const hl = new Map();
      hl.set(ineqA, { fill: 'var(--accent-blue)', stroke: 'var(--accent-blue)', textColor: '#FFFFFF' });
      hl.set(ineqB, { fill: 'var(--accent-teal)', stroke: 'var(--accent-teal)', textColor: '#FFFFFF' });
      hl.set(ineqC, { fill: 'var(--accent-purple)', stroke: 'var(--accent-purple)', textColor: '#FFFFFF' });
      const { svg } = renderHasseDiagram(L, {
        width: 390,
        height: 290,
        highlightNodes: hl,
        getSublabel: (i) => {
          const s = [];
          if (i === ineqA) s.push('a');
          if (i === ineqB) s.push('b');
          if (i === ineqC) s.push('c');
          return s.join(',');
        },
      });
      leftPanel.appendChild(htmlEl('div', { className: 'panel-body' }, [htmlEl('div', { className: 'canvas-box' }, [svg])]));
      grid.appendChild(leftPanel);

      const rightPanel = htmlEl('div', { className: 'panel' });
      rightPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '定理 7.3.3 分配不等式 · 定理 7.3.4 模不等式 · p.28 选项 D 陷阱'),
      ]));
      const rBody = htmlEl('div', { className: 'panel-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });

      rBody.appendChild(htmlEl('div', { className: 'formula-banner info' }, [
        htmlEl('strong', {}, '① 定理 7.3.3 分配不等式（任意格恒成立！）'),
        htmlEl('div', {
          innerHTML: renderTex(
            `a\\oplus(b\\times c) = ${L.latexLabels[d1L]} \\le ${L.latexLabels[d1R]} = (a\\oplus b)\\times(a\\oplus c) \\quad (${d1Holds ? '\\checkmark' : '\\times'})`
            + `\\\\ (a\\times b)\\oplus(a\\times c) = ${L.latexLabels[d2L]} \\le ${L.latexLabels[d2R]} = a\\times(b\\oplus c) \\quad (${d2Holds ? '\\checkmark' : '\\times'})`
          ),
        }),
      ]));

      rBody.appendChild(htmlEl('div', { className: `formula-banner ${modEqHolds ? 'info' : 'warn'}` }, [
        htmlEl('strong', {}, `② 定理 7.3.4 模不等式 & p.28 易错选项 D (${aLeC ? '当前前提 a ≤ c 成立' : '当前前提 a ≤ c 不成立！'})`),
        htmlEl('div', {
          innerHTML: renderTex(
            `a\\oplus(b\\times c) = ${L.latexLabels[modL]},\\quad (a\\oplus b)\\times c = ${L.latexLabels[modR]} \\implies `
            + (modEqHolds
              ? `${L.latexLabels[modL]} = ${L.latexLabels[modR]}`
              : `${L.latexLabels[modL]} \\neq ${L.latexLabels[modR]}\\ \\text{(一般格中取等失效！)}`)
          ),
        }),
        htmlEl('span', { style: { fontSize: '12px' } },
          aLeC
            ? `当 a ≤ c 时，模不等式 a⊕(b×c) ≤ (a⊕b)×c 恒成立（${modHolds ? '✓' : '✗'}）；若在非模格 N₅ 取等失败（${modEqHolds ? '本组恰巧相等' : '当前 a⊕(b×c) < (a⊕b)×c 严格不等！'}）。`
            : 'p.28 选择题警示：缺少条件 a ≤ c 时，甚至“a⊕(b×c) ≤ (a⊕b)×c”本身都不成立，更别说选项 D 的取等！'),
      ]));

      rightPanel.appendChild(rBody);
      grid.appendChild(rightPanel);
    }

    // -------------------------------------------------------------------------
    // Tab 4: Lattice Homomorphism vs Order-Preserving Map & Isomorphism (p.29-37)
    // -------------------------------------------------------------------------
    function renderHomTab() {
      const sc = getHomScenarioData(homScenario);
      const { L1, L2, defaultMap } = sc;
      if (!customMap || customMap.length !== L1.n || customMap.some((y) => y < 0 || y >= L2.n)) {
        customMap = defaultMap.slice();
      }
      const mapCheck = M.checkLatticeMap(L1, L2, customMap);

      const bar = htmlEl('div', { className: 'controls-bar' }, [
        htmlEl('div', { className: 'ctrl-group' }, [
          htmlEl('label', {}, '课件场景 (p.30–37)：'),
          ...[
            ['p30_hom', 'p.30 格同态 ρ({a,b})→{0,1}'],
            ['p32_sig1', 'p.32 反例 σ₁ (保序保×不保⊕)'],
            ['p32_sig2', 'p.32 反例 σ₂ (保序保⊕不保×)'],
            ['p33_sig3', 'p.33 反例 σ₃ (保序双射非同态)'],
            ['p35_iso', 'p.35 同构 ρ({a,b,c})≅S₃₀'],
          ].map(([k, lbl]) => htmlEl('button', {
            className: `btn btn-sm ${homScenario === k ? 'active' : ''}`,
            onClick: () => { homScenario = k; customMap = null; renderAll(); },
          }, lbl)),
        ]),
        htmlEl('button', {
          className: 'btn btn-sm',
          onClick: () => { customMap = defaultMap.slice(); renderAll(); },
        }, '恢复默认映射'),
      ]);
      container.appendChild(bar);

      const statusBanner = htmlEl('div', {
        className: `formula-banner ${mapCheck.isIsomorphism || mapCheck.isHomomorphism ? 'info' : 'warn'}`,
      }, [
        htmlEl('div', { className: 'stat-chips' }, [
          htmlEl('span', { className: `chip ${mapCheck.orderPreserving ? 'ok' : 'bad'}` }, `保序性 (a≤b⇒g(a)≤g(b))：${mapCheck.orderPreserving ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${mapCheck.meetPreserving ? 'ok' : 'bad'}` }, `保 ×：${mapCheck.meetPreserving ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${mapCheck.joinPreserving ? 'ok' : 'bad'}` }, `保 ⊕：${mapCheck.joinPreserving ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${mapCheck.isHomomorphism ? 'ok' : 'bad'}` }, `格同态：${mapCheck.isHomomorphism ? '✓' : '✗'}`),
          htmlEl('span', { className: `chip ${mapCheck.isIsomorphism ? 'ok' : 'warn'}` }, `格同构：${mapCheck.isIsomorphism ? '✓ 双向保序!' : '✗'}`),
          htmlEl('span', { className: `chip ${mapCheck.imageSublattice.isAlgebraicSublattice ? 'ok' : 'warn'}` },
            `像集 g(L₁) 为 L₂ 代数子格：${mapCheck.imageSublattice.isAlgebraicSublattice ? '✓ (定理 7.3.6)' : '✗'}`),
        ]),
        htmlEl('span', { style: { fontSize: '12px' } }, sc.note),
      ]);
      container.appendChild(statusBanner);

      const grid = htmlEl('div', { className: 'split-wide', style: { marginTop: '12px' } });
      container.appendChild(grid);

      // Left: Side-by-side Hasse diagrams L1 and L2
      const visPanel = htmlEl('div', { className: 'panel' });
      visPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, `${L1.name}  ⟶  ${L2.name}`),
      ]));
      const visBody = htmlEl('div', { className: 'panel-body' });
      const dualGrid = htmlEl('div', { className: 'grid-2' });

      const colorMap1 = new Map();
      const colorMap2 = new Map();
      for (let y = 0; y < L2.n; y++) {
        if (mapCheck.imageIndices.includes(y)) {
          const col = PALETTE[y % PALETTE.length];
          colorMap2.set(y, { fill: col, stroke: col, textColor: '#FFFFFF' });
        }
      }
      for (let x = 0; x < L1.n; x++) {
        const y = customMap[x];
        const col = PALETTE[y % PALETTE.length];
        colorMap1.set(x, { fill: col, stroke: col, textColor: '#FFFFFF' });
      }

      const h1 = renderHasseDiagram(L1, {
        width: 300, height: 270, padX: 36, highlightNodes: colorMap1,
        getSublabel: (i) => `↦${L2.labels[customMap[i]]}`,
      });
      const h2 = renderHasseDiagram(L2, {
        width: 300, height: 270, padX: 36, highlightNodes: colorMap2,
      });
      dualGrid.appendChild(htmlEl('div', { className: 'canvas-box' }, [h1.svg]));
      dualGrid.appendChild(htmlEl('div', { className: 'canvas-box' }, [h2.svg]));
      visBody.appendChild(dualGrid);
      visPanel.appendChild(visBody);
      grid.appendChild(visPanel);

      // Right: Editable Mapping Table + Failure Witnesses
      const mapPanel = htmlEl('div', { className: 'panel' });
      mapPanel.appendChild(htmlEl('div', { className: 'panel-head' }, [
        htmlEl('span', { className: 'panel-title' }, '映射定义表（可下拉修改 g(x) 实时试错）'),
      ]));
      const mapBody = htmlEl('div', { className: 'panel-body' });

      const mapList = htmlEl('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } });
      for (let x = 0; x < L1.n; x++) {
        const row = htmlEl('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
          htmlEl('span', { style: { fontWeight: 700, fontSize: '13px' } }, `g(${L1.labels[x]}) =`),
          (() => {
            const s = htmlEl('select', { className: 'ctrl-select', style: { flex: 1 } });
            L2.labels.forEach((lab, yIdx) => {
              const o = htmlEl('option', { value: yIdx }, lab);
              if (yIdx === customMap[x]) o.selected = true;
              s.appendChild(o);
            });
            s.addEventListener('change', () => {
              customMap[x] = Number(s.value);
              renderAll();
            });
            return s;
          })(),
        ]);
        mapList.appendChild(row);
      }
      mapBody.appendChild(mapList);

      const failMsgs = [];
      if (mapCheck.orderFailures.length) {
        const f = mapCheck.orderFailures[0];
        failMsgs.push(`违反保序：${L1.labels[f.a]} ≤ ${L1.labels[f.b]}，但 g(${L1.labels[f.a]})=${L2.labels[f.ga]} ≰ ${L2.labels[f.gb]}`);
      }
      if (mapCheck.meetFailures.length) {
        const f = mapCheck.meetFailures[0];
        failMsgs.push(`违反保 ×：g(${L1.labels[f.a]}×${L1.labels[f.b]})=${L2.labels[f.lhs]} ≠ ${L2.labels[f.rhs]}=g(${L1.labels[f.a]})×g(${L1.labels[f.b]})`);
      }
      if (mapCheck.joinFailures.length) {
        const f = mapCheck.joinFailures[0];
        failMsgs.push(`违反保 ⊕：g(${L1.labels[f.a]}⊕${L1.labels[f.b]})=${L2.labels[f.lhs]} ≠ ${L2.labels[f.rhs]}=g(${L1.labels[f.a]})⊕g(${L1.labels[f.b]})`);
      }
      if (failMsgs.length) {
        mapBody.appendChild(htmlEl('div', { className: 'formula-banner warn', style: { marginTop: '10px', fontSize: '12px' } },
          failMsgs.map((m) => htmlEl('div', {}, `✗ ${m}`))));
      } else {
        mapBody.appendChild(htmlEl('div', { className: 'formula-banner info', style: { marginTop: '10px', fontSize: '12px' } },
          '✓ 穷举所有元素对验证完毕：保 ×、保 ⊕ 与保序全部成立！'));
      }

      mapPanel.appendChild(mapBody);
      grid.appendChild(mapPanel);
    }

    renderAll();
    return { applyPreset };
  }

  DM2.Labs.ch71 = {
    id: 'ch71',
    title: '7.2–7.3 格的定义与性质',
    badge: '对偶 · 格同态',
    subtitle: '半序↔代数格、对偶翻转、p.21子格反例、分配/模不等式与格同态',
    render,
  };
})(window);
