#!/usr/bin/env node
/**
 * Compatibility entrypoint delegating to `verify/verify_edition.mjs`.
 * Sovereign descendants only modifying or consuming computational capabilities should run
 * `node verify/verify_capabilities.mjs` instead.
 */
import './verify_edition.mjs';
