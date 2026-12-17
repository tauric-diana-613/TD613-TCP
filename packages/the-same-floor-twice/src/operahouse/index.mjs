/**
 * TD613 OPERAHOUSE — Sovereign Computational & Generative UI/UX Apparatus (`AIx-01`, `AIx-03`, `AIx-13`, `AIx-14`).
 *
 * Default entry point for independent descendant works. Contains zero imports from
 * TSFT's authored seven-room exhibition shell (`src/rooms/*`, `src/app/main.mjs`, `src/styles/exhibition.css`).
 */
export * as tauGate from '../tau-gate/index.mjs';
export * as camera3d from '../app/camera-3d.mjs';
export * as bodyOfLight from '../app/body-of-light.mjs';
export * as opticalField from '../app/body-of-light/optical-field.mjs';
export * as physicsBody from '../app/body-of-light/physics-body.mjs';
export * as couture3d from '../app/body-of-light/couture-3d.mjs';
export { createFloorCanvas } from '../app/floor-canvas.mjs';
export {
  createPhasonicShuffleMechanism,
  createLivingVariableTypography,
  createSpeculativeGleamController,
  createResponsiveStageHost
} from './ui-apparatus.mjs';
export {
  OPERAHOUSE_BOUNDARY,
  mountOpticalStage,
  mountCoupledVesselStage
} from './mount.mjs';
