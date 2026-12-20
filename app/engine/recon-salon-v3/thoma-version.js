/**
 * TD613 Wild Field · Recon Salon · The House of Many Addresses (THOMA)
 * Single Canonical Version Authority.
 *
 * To release a new THOMA version (e.g., V4.0 -> V4.1):
 *   npm run sync:thoma-version -- --set 4.1
 *
 * To verify zero version drift across HTML, JS, Python host, native boundary
 * manifest, qualification receipts, preview-provenance.json, and active docs:
 *   npm run check:thoma-version
 */

export const THOMA_VERSION_MAJOR = 4;
export const THOMA_VERSION_MINOR = 0;

export const THOMA_VERSION_NUMBER = `${THOMA_VERSION_MAJOR}.${THOMA_VERSION_MINOR}`;
export const THOMA_VERSION_COMPACT = `${THOMA_VERSION_MAJOR}${THOMA_VERSION_MINOR}`;
export const THOMA_VERSION_UNDERSCORE = `${THOMA_VERSION_MAJOR}_${THOMA_VERSION_MINOR}`;
export const THOMA_RELEASE_VERSION = `V${THOMA_VERSION_NUMBER}`;
export const THOMA_VERSION_SLUG = `v${THOMA_VERSION_NUMBER}`;

export const RECON_SALON_PRESENTATION_VERSION = `recon-salon-observatory/${THOMA_VERSION_SLUG}`;
export const THOMA_STANDALONE_ENGINE_SCHEMA = `td613.hma.standalone-engine/${THOMA_VERSION_SLUG}`;
export const THOMA_STANDALONE_DEFAULT_FILENAME = `Recon_Salon_Standalone_V${THOMA_VERSION_COMPACT}_Reconciled.html`;
export const THOMA_BOUNDARY_VERSION = `${THOMA_VERSION_NUMBER}.0-unified-operator-boundary`;
export const THOMA_OPERATOR_SESSION_MODE = `OPERATOR_LIVE_V${THOMA_VERSION_COMPACT}`;

export const THOMA_HANDGUIDE_FILENAME = `CHALLENGE_4_HANDGUIDE_V${THOMA_VERSION_UNDERSCORE}.md`;
export const THOMA_HANDGUIDE_DOWNLOAD_FILENAME = `Challenge_4_Handguide_V${THOMA_VERSION_COMPACT}_Reconciled.md`;
export const THOMA_KERNEL_QUALIFICATION_FILENAME = `THOMA_V${THOMA_VERSION_UNDERSCORE}_UNIFIED_MATHEMATICAL_AND_RESEARCH_KERNEL_QUALIFICATION.md`;
export const THOMA_KERNEL_DOWNLOAD_FILENAME = `TD613_THOMA_V${THOMA_VERSION_COMPACT}_Unified_Mathematical_and_Research_Kernel_Qualification.md`;

export const THOMA_VERSION_META = Object.freeze({
  major: THOMA_VERSION_MAJOR,
  minor: THOMA_VERSION_MINOR,
  version_number: THOMA_VERSION_NUMBER,
  version_compact: THOMA_VERSION_COMPACT,
  version_underscore: THOMA_VERSION_UNDERSCORE,
  release_version: THOMA_RELEASE_VERSION,
  version_slug: THOMA_VERSION_SLUG,
  presentation_version: RECON_SALON_PRESENTATION_VERSION,
  standalone_engine_schema: THOMA_STANDALONE_ENGINE_SCHEMA,
  standalone_default_filename: THOMA_STANDALONE_DEFAULT_FILENAME,
  boundary_version: THOMA_BOUNDARY_VERSION,
  operator_session_mode: THOMA_OPERATOR_SESSION_MODE,
  handguide_filename: THOMA_HANDGUIDE_FILENAME,
  handguide_download_filename: THOMA_HANDGUIDE_DOWNLOAD_FILENAME,
  kernel_qualification_filename: THOMA_KERNEL_QUALIFICATION_FILENAME,
  kernel_download_filename: THOMA_KERNEL_DOWNLOAD_FILENAME,
});
