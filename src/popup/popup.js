// Popup UI logic for Polite-o-Matic
const browserAPI = typeof chrome !== 'undefined' && chrome.runtime ? chrome : browser;

// State
let currentOriginal = '';
let currentRewritten = '';
let rewriteHistory = [];

// Intensity mapping
const intensityMap = ['subtle', 'medium', 'strong'];
const intensityLabels = ['Subtle', 'Medium', 'Strong'];

// Update intensity label
document.getElementById('intensity-slider').addEventListener('input', (e) => {
  const value = parseInt(e.target.value);
  document.getElementById('intensity-value').textContent = intensityLabels[value];
});

// Rewrite text
async function rewriteText() {
  const text = document.getElementById('rewrite-input').value.trim();
  const mode = document.getElementById('mode-select').value;
  const intensityIndex = parseInt(document.getElementById('intensity-slider').value);
  const intensity = intensityMap[intensityIndex];
  const conflictSafe = document.getElementById('conflict-safe').checked;
  
  if (!text) {
    showMessage('Please enter some text to rewrite', 'error');
    return;
  }
  
  if (text.length < 3) {
    showMessage('Text is too short (minimum 3 characters)', 'error');
    return;
  }
  
  try {
    const btn = document.getElementById('rewrite-btn');
    const originalBtnText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Rewriting...';
    
    const resultDiv = document.getElementById('rewrite-result');
    const outputDiv = document.getElementById('rewrite-output');
    const originalPreview = document.getElementById('original-preview');
    
    originalPreview.textContent = text;
    outputDiv.textContent = 'Rewriting...';
    resultDiv.style.display = 'block';
    
    const response = await browserAPI.runtime.sendMessage({
      action: 'rewritePolite',
      text: text,
      mode: mode,
      intensity: intensity,
      conflictSafe: conflictSafe && mode === 'polite'
    });
    
    btn.disabled = false;
    btn.textContent = originalBtnText;
    
    if (response.success && response.rewritten) {
      outputDiv.textContent = response.rewritten;
      currentOriginal = text;
      currentRewritten = response.rewritten;
      showMessage('Text rewritten! Edit if needed.', 'success');
      await loadHistory();
    } else {
      showMessage('Failed to rewrite text', 'error');
      resultDiv.style.display = 'none';
    }
  } catch (error) {
    console.error('Error rewriting text:', error);
    showMessage('Failed to rewrite text', 'error');
    document.getElementById('rewrite-result').style.display = 'none';
    const btn = document.getElementById('rewrite-btn');
    btn.disabled = false;
    btn.textContent = 'Rewrite';
  }
}

// Copy result
function copyResult() {
  const output = document.getElementById('rewrite-output').textContent;
  navigator.clipboard.writeText(output).then(() => {
    showMessage('Copied to clipboard!', 'success');
    const btn = document.getElementById('copy-result-btn');
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.textContent = 'Copy';
    }, 2000);
  });
}

// Replace original
function replaceOriginal() {
  const edited = document.getElementById('rewrite-output').textContent;
  document.getElementById('rewrite-input').value = edited;
  showMessage('Text replaced!', 'success');
}

// Load history
async function loadHistory() {
  try {
    const response = await browserAPI.runtime.sendMessage({ action: 'getHistory' });
    rewriteHistory = response.history || [];
    
    const historySection = document.getElementById('history-section');
    const historyList = document.getElementById('history-list');
    
    if (rewriteHistory.length === 0) {
      historySection.style.display = 'none';
      return;
    }
    
    historySection.style.display = 'block';
    historyList.innerHTML = rewriteHistory.slice(0, 5).map(entry => {
      const date = new Date(entry.timestamp);
      return `
        <div class="history-item" onclick="useHistoryItem('${entry.id}')">
          <div class="history-header">
            <span class="history-mode">${entry.mode === 'polite' ? '😊' : '📝'} ${entry.mode}</span>
            <span class="history-date">${date.toLocaleTimeString()}</span>
          </div>
          <div class="history-original">${escapeHtml(entry.original.substring(0, 60))}${entry.original.length > 60 ? '...' : ''}</div>
          <div class="history-rewritten">${escapeHtml(entry.rewritten.substring(0, 60))}${entry.rewritten.length > 60 ? '...' : ''}</div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Error loading history:', error);
  }
}

// Use history item
window.useHistoryItem = function(id) {
  const entry = rewriteHistory.find(e => e.id === id);
  if (entry) {
    document.getElementById('rewrite-input').value = entry.original;
    document.getElementById('mode-select').value = entry.mode;
    rewriteText();
  }
};

// Utility functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showMessage(message, type = 'info') {
  const msgDiv = document.createElement('div');
  msgDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    border-radius: 8px;
    z-index: 10000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    font-size: 14px;
  `;
  msgDiv.textContent = message;
  document.body.appendChild(msgDiv);
  
  setTimeout(() => {
    msgDiv.remove();
  }, 3000);
}

// Event listeners
document.getElementById('rewrite-btn').addEventListener('click', rewriteText);
document.getElementById('copy-result-btn').addEventListener('click', copyResult);
document.getElementById('replace-btn').addEventListener('click', replaceOriginal);
document.getElementById('settings-btn').addEventListener('click', () => {
  browserAPI.runtime.openOptionsPage();
});
document.getElementById('view-settings-btn').addEventListener('click', () => {
  browserAPI.runtime.openOptionsPage();
});

// Enter key to rewrite (Ctrl+Enter)
document.getElementById('rewrite-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    rewriteText();
  }
});

// Initialize
loadHistory();

