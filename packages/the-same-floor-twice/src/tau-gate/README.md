# τ-Gate (`wildfield.same-floor.tau-gate/v1`) & 6D Icosahedral Cupola (`wildfield.same-floor.cupola-6d/v1`)

Independently callable, zero-dependency exact cut-and-project quasicrystal engines running in JavaScript (`BigInt` arithmetic over $\mathbb{Z}[\tau]$, $\tau = (1+\sqrt{5})/2$):
- **`tau-gate.mjs` (`wildfield.same-floor.tau-gate/v1`):** Exact 5D→2D rhombic Penrose P3 cut-and-project engine ($\mathbb{Z}^5$, $\gamma_0 = 0$).
- **`cupola-6d.mjs` (`wildfield.same-floor.cupola-6d/v1`):** Exact browser-native 6D→3D icosahedral cut-and-project cupola ($\mathbb{Z}^6$), directly implementing the exact $\mathbb{Z}[\tau]$ orthogonal basis ($B_\parallel B_\parallel^T = 2(2+\tau)I$, $B_\perp B_\perp^T = 2(2+\tau')I$, $B_\parallel B_\perp^T = 0$) from `companions/exact-6d-python/bridge/phason_gate_exact.py`.

## Genealogy
- **Original Invention & First Implementation (`zt.mjs`, `sha256.mjs`, `tau-gate.mjs`):** Claude Opus (interrupted encounter, preserved byte-for-byte in `../../antecedent/opus-interrupted-encounter/src/tau-gate/`).
- **Mathematical Qualification, Repairs & 6D Extension:** Successor recovery (`parNorm2` exact cross-term factor of 2; exact Parseval-bounded $\mathbb{Z}^5$ sphere enumeration replacing BFS; proven IEEE-754 forward error bound over uncancelled $\mathbb{Z}[\tau]$ magnitudes; uncorrupted naive float64 shadow; strict $\partial W_k$ closed-boundary tie classification; geometric tiling integrity verifier; `floorVocabularyText` bilateral-seam bridge; exact browser-native 6D→3D `cupola-6d.mjs`).

## Quick Usage (Node >= 18 or browser ESM)

```js
import * as tauGate from './index.mjs';

// 5D -> 2D Exact Penrose P3 Floor
const field = tauGate.buildCandidateField({ radius: 11, perpRadius: 3.2 });
const sigma = tauGate.sigmaFromActual(0.2137, 0.1309);
const floor = tauGate.generateFloor(field, { sigma, tieMode: 'APPROACH' });

// 6D -> 3D Exact Icosahedral Cupola
const cupola = tauGate.cupola6d.generateCupola6D({ maxCoord: 2, radiusPar: 2.35, radiusPerp: 1.48 });

console.log({
  floorDigest: floor.digest,
  floorVertices: floor.stats.vertices,
  cupolaDigest: cupola.digest,
  cupolaVertices: cupola.stats.vertices,
  cupolaFaces: cupola.stats.rhombic_faces
});
```

## Declared Mathematical Scope & Limits
1. **Exactness:** All 5D→2D acceptance/disk decisions and all 6D→3D projection inner products & norm comparisons are decided strictly in arbitrary-precision `BigInt` $\mathbb{Z}[\tau]$. Floats serve strictly as forward-error-bounded prefilters (`certifiedCrossBound`) and for 3D perspective display.
2. **Completeness:** 5D→2D candidate completeness is proven via Parseval's identity $\sum n_j^2 = \frac{2}{5}\|\pi_\parallel(n)\|^2 + \frac{2}{5}\|\pi_\perp(n)\|^2 + \frac{1}{5}k^2$ strictly for $\|\sigma\| \le \text{field.phasonDomainRadius}$ (`1.53`). 6D→3D cupola generation enumerates bounded integer shells `maxCoord` in $\mathbb{Z}^6$ with exact `B∥·B⊥ᵀ = 0` verification.
3. **Singular Boundaries:** Ties on $\partial W_k$ are named, never guessed, and resolved by `APPROACH` (valid directional limit Penrose floor), `INCLUDE_ALL` (impossible over-tiled form), or `EXCLUDE_ALL` (impossible fractured form).
4. **Empirical Credit:** `0` — a formal algebraic construction, never physical evidence.
