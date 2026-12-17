/**
 * TD613 Portable Computational Rendering Apparatus — Neutral Entrypoint Barrel.
 * Exports the thin-waist core plus all decoupled rendering/geometry families (F1–F6).
 * Optional mathematical companions reside separately under ../companions/.
 */

// Thin-Waist Core
export * as coreClock from './core/clock-scheduler.mjs';
export * as coreViewport from './core/viewport-bounds.mjs';
export * as coreScalars from './core/math-scalars.mjs';
export * as coreProvenance from './core/provenance-truth.mjs';
export * as coreBackend from './core/backend-interface.mjs';

// F1 · Fields, Beat Radiometry & GPU/CPU Caustics
export * as domeArtLattice from './fields/dome-art-lattice.mjs';
export * as foundryKernel from './fields/foundry-kernel.mjs';
export { FOUNDRY_FRAGMENT_SHADER } from './fields/foundry-frag-source.mjs';
export * as foundryRenderer from './fields/foundry-renderer.mjs';
export * as beatRadiometry from './fields/beat-radiometry.mjs';
export * as computationalScore from './fields/computational-score.mjs';
export * as opticalContract from './fields/optical-instrument-contract.mjs';

// F2 · Parametric & Topological Vector/Canvas Geometry
export * as opalineGeometry from './geometry/opaline-geometry.mjs';
export * as foldedCuirass from './geometry/folded-cuirass.mjs';
export * as liveMesh from './geometry/live-mesh.mjs';
export * as salonAmbientField from './geometry/salon-ambient-field.mjs';
export * as swarmComposition from './geometry/swarm-composition.mjs';
export * as theaterGeometry from './geometry/theater-geometry.mjs';
export * as livingGeometry from './geometry/living-geometry.mjs';
export * as animationCoordinator from './geometry/animation-coordinator.mjs';
export * as flowcoreChoreography from './geometry/flowcore-choreography.mjs';

// F3 · Multi-Director Semantic Motion & SVG Bridge
export * as semanticMotionBridge from './directors/semantic-motion-bridge.mjs';
export * as pedagogueVisual from './directors/flowcore-pedagogue-visual.mjs';
export * as canonicalJson from './directors/canonical-json.mjs';

// F4 · Bilateral Directional Seams
export * as biasDraft from './bilateral/bias-draft.mjs';
export * as biasGrain from './bilateral/bias-grain.mjs';

// F5 · Phasonic Counterpoint Cadence & Perturbation Lens (decoupled)
export * as designGrammar from './phasonic/design-grammar.mjs';
export * as phasonicStave from './phasonic/phasonic-stave.mjs';
export * as inquiryLens from './phasonic/inquiry-lens.mjs';

// F6 · Safe Open-Form Declarative Protocol
export * as openFormProtocol from './open-form/open-form-protocol.mjs';
export * as scoreAuditions from './open-form/score-auditions.mjs';
