// Pattern-based text transformations (fallback when AI unavailable)

let patternsCache = null;

/**
 * Load patterns from data file
 */
async function loadPatterns() {
  if (patternsCache) {
    return patternsCache;
  }
  
  try {
    const response = await fetch(chrome.runtime.getURL('data/polite-patterns.json'));
    patternsCache = await response.json();
    return patternsCache;
  } catch (error) {
    console.error('Error loading patterns:', error);
    return getDefaultPatterns();
  }
}

/**
 * Get default patterns
 */
function getDefaultPatterns() {
  return {
    polite: {
      softeners: ['perhaps', 'maybe', 'if possible', 'could you', 'would you mind'],
      removals: ['you must', 'you have to', 'do this now'],
      replacements: {
        'no': "I'm afraid that won't be possible",
        'wrong': 'that might not be correct'
      }
    },
    direct: {
      removals: ['perhaps', 'maybe', 'if possible', 'I wonder if'],
      replacements: {
        'could you': 'please',
        'would you mind': 'please'
      }
    },
    conflict_safe: {
      blame_removals: ['you did', 'you caused', 'your fault'],
      softeners: ['I understand', 'I see', 'it seems']
    }
  };
}

/**
 * Apply polite patterns
 */
export async function applyPolitePatterns(text, intensity = 'medium', conflictSafe = false) {
  const patterns = await loadPatterns();
  let result = text;
  
  // Apply conflict-safe first if needed
  if (conflictSafe) {
    result = applyConflictSafePatterns(result);
  }
  
  // Apply polite patterns
  const polite = patterns.polite;
  
  // Add softeners based on intensity
  if (intensity !== 'subtle') {
    // Add softeners at the beginning
    const softeners = polite.softeners;
    if (softeners.length > 0 && !result.toLowerCase().startsWith(softeners[0].toLowerCase())) {
      const softener = softeners[Math.floor(Math.random() * softeners.length)];
      result = `${softener} ${result}`;
    }
  }
  
  // Remove harsh language
  polite.removals.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi');
    result = result.replace(regex, '');
  });
  
  // Apply replacements
  Object.entries(polite.replacements).forEach(([from, to]) => {
    const regex = new RegExp(`\\b${from}\\b`, 'gi');
    result = result.replace(regex, to);
  });
  
  return result.trim();
}

/**
 * Apply direct patterns
 */
export async function applyDirectPatterns(text, intensity = 'medium') {
  const patterns = await loadPatterns();
  let result = text;
  
  const direct = patterns.direct;
  
  // Remove unnecessary politeness
  direct.removals.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi');
    result = result.replace(regex, '');
  });
  
  // Apply replacements
  Object.entries(direct.replacements).forEach(([from, to]) => {
    const regex = new RegExp(`\\b${from}\\b`, 'gi');
    if (to) {
      result = result.replace(regex, to);
    } else {
      result = result.replace(regex, '');
    }
  });
  
  // Clean up extra spaces
  result = result.replace(/\s+/g, ' ').trim();
  
  return result;
}

/**
 * Apply conflict-safe patterns
 */
export async function applyConflictSafePatterns(text) {
  const patterns = await loadPatterns();
  let result = text;
  
  const conflictSafe = patterns.conflict_safe;
  
  // Remove blame-y phrases
  conflictSafe.blame_removals.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi');
    result = result.replace(regex, '');
  });
  
  // Add softeners at the beginning if not present
  const hasSoftener = conflictSafe.softeners.some(s => 
    result.toLowerCase().includes(s.toLowerCase())
  );
  
  if (!hasSoftener && conflictSafe.softeners.length > 0) {
    const softener = conflictSafe.softeners[0];
    result = `${softener}, ${result}`;
  }
  
  // Clean up
  result = result.replace(/\s+/g, ' ').trim();
  
  return result;
}

