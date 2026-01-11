// Tone analyzer to detect if text is already polite/direct
/**
 * Analyze text to determine if it's polite or direct
 * @param {string} text - Text to analyze
 * @returns {Object} - Analysis result
 */
export function analyzeTone(text) {
  if (!text || text.length < 10) {
    return { tone: 'neutral', confidence: 0 };
  }
  
  const lowerText = text.toLowerCase();
  
  // Polite indicators
  const politeIndicators = [
    'please', 'thank you', 'thanks', 'appreciate', 'would you', 'could you',
    'if possible', 'perhaps', 'maybe', 'wonder if', 'sorry', 'excuse me'
  ];
  
  // Direct indicators
  const directIndicators = [
    'must', 'have to', 'need to', 'do this', 'now', 'immediately',
    'wrong', 'bad', 'terrible', 'fix this', 'do it'
  ];
  
  let politeScore = 0;
  let directScore = 0;
  
  politeIndicators.forEach(indicator => {
    if (lowerText.includes(indicator)) {
      politeScore++;
    }
  });
  
  directIndicators.forEach(indicator => {
    if (lowerText.includes(indicator)) {
      directScore++;
    }
  });
  
  // Determine tone
  if (politeScore > directScore && politeScore > 0) {
    return { tone: 'polite', confidence: Math.min(politeScore / 5, 1) };
  } else if (directScore > politeScore && directScore > 0) {
    return { tone: 'direct', confidence: Math.min(directScore / 5, 1) };
  }
  
  return { tone: 'neutral', confidence: 0 };
}

/**
 * Suggest appropriate mode based on text
 * @param {string} text - Text to analyze
 * @returns {string} - Suggested mode ('polite' or 'direct')
 */
export function suggestMode(text) {
  const analysis = analyzeTone(text);
  
  if (analysis.tone === 'polite') {
    return 'direct'; // If already polite, suggest making it direct
  } else if (analysis.tone === 'direct') {
    return 'polite'; // If already direct, suggest making it polite
  }
  
  return 'polite'; // Default to polite
}

