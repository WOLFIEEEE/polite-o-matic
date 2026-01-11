// Conflict-safe transformations
import { applyConflictSafePatterns } from './pattern-applier.js';

/**
 * Apply conflict-safe transformations
 * Removes blame, adds softeners
 * @param {string} text - Text to transform
 * @returns {string} - Transformed text
 */
export function applyConflictSafe(text) {
  return applyConflictSafePatterns(text);
}

