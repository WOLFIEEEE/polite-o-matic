// AI-powered polite/direct rewriting
import { loadModel, isModelLoaded } from './model-loader.js';
import { applyPolitePatterns, applyDirectPatterns, applyConflictSafePatterns } from './pattern-applier.js';

let modelCache = null;

/**
 * Make text more polite
 * @param {string} text - Text to rewrite
 * @param {string} intensity - 'subtle', 'medium', 'strong'
 * @param {boolean} conflictSafe - Use conflict-safe mode
 * @returns {Promise<string>}
 */
export async function makePolite(text, intensity = 'medium', conflictSafe = false) {
  if (!text || text.length < 3) {
    return text;
  }
  
  try {
    // Check if AI is available
    if (!isModelLoaded()) {
      // Fallback to pattern-based
      return applyPolitePatterns(text, intensity, conflictSafe);
    }
    
    // Load model if needed
    const model = await loadModel();
    modelCache = model;
    
    // Build prompt
    const prompt = buildPolitePrompt(text, intensity, conflictSafe);
    
    // Generate rewrite
    const result = await model(prompt, {
      max_new_tokens: Math.min(text.length * 1.5, 500),
      temperature: intensity === 'strong' ? 0.7 : 0.5,
      top_p: 0.9,
      do_sample: true
    });
    
    let rewritten = result[0].generated_text;
    
    // Extract just the rewritten part
    if (rewritten.includes(prompt)) {
      rewritten = rewritten.substring(rewritten.indexOf(prompt) + prompt.length).trim();
    }
    
    // Clean up
    rewritten = rewritten.split('\n')[0].trim();
    
    // If result is empty or too different, use patterns
    if (rewritten.length === 0 || rewritten.length < text.length * 0.5) {
      return applyPolitePatterns(text, intensity, conflictSafe);
    }
    
    return rewritten;
  } catch (error) {
    console.error('AI polite rewrite error:', error);
    // Fallback to patterns
    return applyPolitePatterns(text, intensity, conflictSafe);
  }
}

/**
 * Make text more direct
 * @param {string} text - Text to rewrite
 * @param {string} intensity - 'subtle', 'medium', 'strong'
 * @returns {Promise<string>}
 */
export async function makeDirect(text, intensity = 'medium') {
  if (!text || text.length < 3) {
    return text;
  }
  
  try {
    // Check if AI is available
    if (!isModelLoaded()) {
      // Fallback to pattern-based
      return applyDirectPatterns(text, intensity);
    }
    
    // Load model if needed
    const model = await loadModel();
    modelCache = model;
    
    // Build prompt
    const prompt = buildDirectPrompt(text, intensity);
    
    // Generate rewrite
    const result = await model(prompt, {
      max_new_tokens: Math.min(text.length * 1.2, 500),
      temperature: intensity === 'strong' ? 0.7 : 0.5,
      top_p: 0.9,
      do_sample: true
    });
    
    let rewritten = result[0].generated_text;
    
    // Extract just the rewritten part
    if (rewritten.includes(prompt)) {
      rewritten = rewritten.substring(rewritten.indexOf(prompt) + prompt.length).trim();
    }
    
    // Clean up
    rewritten = rewritten.split('\n')[0].trim();
    
    // If result is empty, use patterns
    if (rewritten.length === 0 || rewritten.length < text.length * 0.5) {
      return applyDirectPatterns(text, intensity);
    }
    
    return rewritten;
  } catch (error) {
    console.error('AI direct rewrite error:', error);
    // Fallback to patterns
    return applyDirectPatterns(text, intensity);
  }
}

/**
 * Build polite prompt
 */
function buildPolitePrompt(text, intensity, conflictSafe) {
  const intensityInstructions = {
    subtle: 'Make this slightly more polite and courteous',
    medium: 'Make this more polite and respectful',
    strong: 'Make this very polite, courteous, and diplomatic'
  };
  
  let instruction = intensityInstructions[intensity] || intensityInstructions.medium;
  
  if (conflictSafe) {
    instruction += '. Remove any blame or accusatory language, and add softeners.';
  }
  
  return `${instruction} while keeping the same meaning:\n\n"${text.substring(0, 500)}"\n\nPolite version:`;
}

/**
 * Build direct prompt
 */
function buildDirectPrompt(text, intensity) {
  const intensityInstructions = {
    subtle: 'Make this slightly more direct and to the point',
    medium: 'Make this more direct and clear',
    strong: 'Make this very direct, straightforward, and concise'
  };
  
  const instruction = intensityInstructions[intensity] || intensityInstructions.medium;
  
  return `${instruction} while keeping the same meaning:\n\n"${text.substring(0, 500)}"\n\nDirect version:`;
}

