import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const M = require(path.resolve(__dirname, '../js/core/math-engine.js'));

function run() {
  // 1. Permutation right-to-left & S_n identities
  const s = M.permFromCycles(3, [[1, 3]]);
  const t = M.permFromCycles(3, [[1, 2]]);
  assert.deepEqual(M.permCompose(s, t), [2, 3, 1], 'Right-to-left (1 3)(1 2) must equal (1 2 3)');
  const c123 = [2, 3, 1];
  assert.deepEqual(M.permPow(c123, 2), M.permInverse(c123), '(a,b,c)^2 === (a,b,c)^{-1}');
  assert.deepEqual(M.permPow(c123, 4), c123, '(a,b,c)^4 === (a,b,c)');

  for (const n of [3, 4, 5]) {
    const sn = M.generateSn(n);
    const fact = [1, 1, 2, 6, 24, 120][n];
    assert.equal(sn.length, fact);
    let evenCount = 0;
    let oddCount = 0;
    for (const p of sn) {
      const trans = M.permToTranspositions(p);
      let acc = M.permIdentity(n);
      for (let i = trans.length - 1; i >= 0; i--) {
        acc = M.permCompose(M.permFromCycles(n, [trans[i]]), acc);
      }
      assert.deepEqual(acc, p);
      const parity = M.permParity(p);
      assert.equal(parity.inversions % 2, parity.nMinusK % 2);
      assert.equal(trans.length % 2, parity.nMinusK % 2);
      if (parity.isEven) evenCount++;
      else oddCount++;
      assert.deepEqual(M.permPow(p, M.permOrder(p)), M.permIdentity(n));
    }
    assert.equal(evenCount, fact / 2);
    assert.equal(oddCount, fact / 2);
  }

  // 2. Groups, Subgroups, Cosets & Quotient Groups
  assert.equal(M.enumerateSubgroups(M.createZnAddGroup(12)).subgroups.length, 6);
  const s3Subs = M.enumerateSubgroups(M.createSnGroup(3));
  assert.equal(s3Subs.subgroups.length, 6);
  assert.equal(s3Subs.subgroups.filter((sg) => sg.isNormal).length, 3);

  const d4 = M.createD4Group();
  const d4Subs = M.enumerateSubgroups(d4);
  assert.equal(d4Subs.subgroups.length, 10);
  assert.equal(d4Subs.subgroups.filter((sg) => sg.isNormal).length, 6);
  for (const sg of d4Subs.subgroups) {
    assert.equal(d4.order % sg.order, 0);
    if (sg.isNormal) {
      const q = M.buildQuotientGroup(d4, sg.elements);
      assert.ok(q && q.wellDefined);
      assert.equal(q.quotient.order, sg.index);
    }
  }

  // 3. Descending Polynomials & Cyclotomic Phi_n(x)
  const f0 = M.polyFromIntR0([1, 0, -3, 2]);
  const f0d = M.polyDerivR0(f0);
  const g0 = M.polyGcdExtR0(f0, f0d);
  assert.equal(M.polyDeg(g0.d), 1);
  const bez0 = M.polyAddR0(M.polyMulR0(g0.lambda, f0), M.polyMulR0(g0.mu, f0d));
  assert.equal(bez0.length, g0.d.length);
  for (let i = 0; i < bez0.length; i++) assert.ok(M.fracEq(bez0[i], g0.d[i]));

  for (let n = 1; n <= 16; n++) {
    const phi = M.cyclotomicPoly(n);
    assert.equal(phi.length - 1, M.eulerPhi(n));
    let prod = [M.frac(1, 1)];
    for (const d of M.divisors(n)) prod = M.polyMulR0(prod, M.polyFromIntR0(M.cyclotomicPoly(d)));
    const target = Array.from({ length: n + 1 }, (_, i) =>
      i === 0 ? M.frac(1, 1) : i === n ? M.frac(-1, 1) : M.frac(0, 1)
    );
    assert.equal(prod.length, target.length);
    for (let i = 0; i < prod.length; i++) assert.ok(M.fracEq(prod[i], target[i]));
  }

  // Phase 2 checks: mod-p reduction, characteristic p roots of unity, R_5/R_7 Phi_n factorization
  assert.equal(M.polyIsIrreducibleFp([1, 0, 0, 1, 0, 1], 2), true, '3x^5+7x^2+5 mod 2 = x^5+x^2+1 irreducible over R_2');
  const phi3 = M.cyclotomicPoly(3);
  assert.equal(M.polyFactorFp(M.polyNormFp(phi3, 5), 5).factors.length, 1, 'Phi_3 irreducible over R_5');
  const fac3Mod7 = M.polyFactorFp(M.polyNormFp(phi3, 7), 7);
  assert.equal(fac3Mod7.factors.length, 2, 'Phi_3 splits into 2 linear factors over R_7');
  assert.equal(M.polyFactorFp(M.polyNormFp(M.cyclotomicPoly(13), 7), 7).factors.length, 1, 'Phi_13 irreducible over R_7');
  const facX4Mod2 = M.polyFactorFp(M.polyNormFp([1, 0, 0, 0, -1], 2), 2);
  assert.equal(facX4Mod2.factors.length, 1);
  assert.equal(facX4Mod2.factors[0].mult, 4, 'x^4-1 = (x+1)^4 in R_2');

  // 4. Finite Fields GF(4), GF(8), GF(9), GF(16), GF(25), GF(64)
  for (const [p, n] of [[2, 2], [2, 3], [3, 2], [2, 4], [5, 2], [2, 6]]) {
    const gf = M.buildGF(p, n);
    assert.equal(gf.q, Math.pow(p, n));
    assert.equal(gf.xiIsPrimitive, true);
    assert.equal(gf.powerRing.length, gf.q - 1);
    for (let a = 0; a < gf.q; a++) {
      assert.equal(gf.addTable[a][0], a);
      assert.equal(gf.mulTable[a][0], 0);
      assert.equal(gf.mulTable[a][1], a);
    }
    if (gf.q <= 25) {
      for (let a = 0; a < gf.q; a++) {
        for (let b = 0; b < gf.q; b++) {
          for (let c = 0; c < gf.q; c++) {
            assert.equal(
              gf.mulTable[a][gf.addTable[b][c]],
              gf.addTable[gf.mulTable[a][b]][gf.mulTable[a][c]]
            );
          }
        }
      }
    }
    assert.equal(gf.subfields.length, M.divisors(n).length);
  }

  // 5. Ch.6 Review Exercises + Ch.7 Lattices & Boolean Algebras
  const conj = M.permConjugate([2, 3, 1, 4], [2, 1, 4, 3]);
  assert.equal(conj.replacedStr, '(2 3)(1 4)');
  assert.deepEqual(conj.result, [4, 3, 2, 1]);

  const S3 = M.createSnGroup(3);
  assert.equal(M.enumerateSubgroups(S3).subgroups.length, 6);
  const prodNC = M.subgroupProduct(S3, [0, S3.labels.indexOf('(1 2)')], [0, S3.labels.indexOf('(1 3)')]);
  assert.equal(prodNC.commutes, false);
  assert.equal(prodNC.isSubgroup, false);

  const S4 = M.createSnGroup(4);
  const v4 = [
    S4.identityIdx,
    S4.labels.indexOf('(1 2)(3 4)'),
    S4.labels.indexOf('(1 3)(2 4)'),
    S4.labels.indexOf('(1 4)(2 3)'),
  ];
  assert.equal(M.analyzeCosets(S4, v4).isNormal, true);
  assert.equal(M.buildQuotientGroup(S4, v4).quotient.order, 6);

  const S30 = M.createDivisorLattice(30);
  const infoS30 = M.analyzeLattice(S30);
  assert.equal(infoS30.isBooleanAlgebra, true);
  assert.equal(M.booleanBasisDecompose(S30).dim, 3);

  const S12 = M.createDivisorLattice(12);
  assert.equal(M.analyzeLattice(S12).isDistributive, true);
  assert.equal(M.analyzeLattice(S12).isComplemented, false);
  const dualS12 = M.dualLattice(S12);
  assert.deepEqual(dualS12.meetTable, S12.joinTable);

  const cube = M.createCube8P21();
  assert.equal(M.checkSublattice(cube, [0, 1, 2, 3]).isAlgebraicSublattice, true);
  const s2Check = M.checkSublattice(cube, [0, 1, 3, 6]);
  assert.equal(s2Check.isPosetSublattice, true);
  assert.equal(s2Check.isAlgebraicSublattice, false);

  assert.equal(M.findForbiddenSublattices(M.createDiamondM3()).hasM3, true);
  assert.equal(M.findForbiddenSublattices(M.createPentagonN5()).hasN5, true);
  assert.equal(M.analyzeLattice(M.createTailedDiamond()).isComplemented, false);

  const rho3 = M.createPowerSetLattice(['a', 'b', 'c']);
  const stoneMap = rho3.masks.map((m) =>
    S30.labels.indexOf(String((m & 1 ? 2 : 1) * (m & 2 ? 3 : 1) * (m & 4 ? 5 : 1)))
  );
  const isoStone = M.checkLatticeMap(rho3, S30, stoneMap);
  assert.equal(isoStone.isIsomorphism, true);
  assert.equal(isoStone.isBooleanHom, true);

  console.log('ALL_MATH_ENGINE_TESTS_PASSED');
}

run();
