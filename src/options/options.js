// Options page logic for Polite-o-Matic
import { getConfig, saveConfig, getStorageValue, setStorageValue } from '../utils/storage.js';
import { DEFAULT_CONFIG, STORAGE_KEYS } from '../utils/config.js';

const browserAPI = typeof chrome !== 'undefined' && chrome.runtime ? chrome : browser;

// Tab switching
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    switchTab(tab);
  });
});

function switchTab(tabName) {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.options-tab').forEach(tab => {
    tab.classList.toggle('active', tab.id === `${tabName}-tab`);
  });
  if (tabName === 'history') {
    loadHistory();
  }
}

// Load settings
async function loadSettings() {
  const config = await getConfig();
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  document.getElementById('auto-show-selector').checked = finalConfig.autoShowSelector !== false;
  document.getElementById('ai-enabled').checked = finalConfig.aiEnabled !== false;
  document.getElementById('default-mode').value = finalConfig.defaultMode || 'polite';
  document.getElementById('default-intensity').value = finalConfig.intensity || 'medium';
  document.getElementById('conflict-safe-mode').checked = finalConfig.conflictSafeMode || false;
  document.getElementById('preview-before-replace').checked = finalConfig.previewBeforeReplace !== false;
  document.getElementById('save-history').checked = finalConfig.saveHistory !== false;
  document.getElementById('max-history').value = finalConfig.maxHistoryItems || 100;
}

// Save settings
async function saveSettings() {
  const config = {
    autoShowSelector: document.getElementById('auto-show-selector').checked,
    aiEnabled: document.getElementById('ai-enabled').checked,
    defaultMode: document.getElementById('default-mode').value,
    intensity: document.getElementById('default-intensity').value,
    conflictSafeMode: document.getElementById('conflict-safe-mode').checked,
    previewBeforeReplace: document.getElementById('preview-before-replace').checked,
    saveHistory: document.getElementById('save-history').checked,
    maxHistoryItems: parseInt(document.getElementById('max-history').value) || 100
  };
  
  await saveConfig(config);
  browserAPI.runtime.sendMessage({ action: 'saveConfig', config });
  showMessage('Settings saved!', 'success');
}

// Clear history
async function clearHistory() {
  if (confirm('Are you sure you want to clear all rewrite history?')) {
    await setStorageValue(STORAGE_KEYS.REWRITE_HISTORY, []);
    showMessage('History cleared!', 'success');
    loadHistory();
  }
}

// Load history
async function loadHistory() {
  try {
    const response = await browserAPI.runtime.sendMessage({ action: 'getHistory' });
    const history = response.history || [];
    const list = document.getElementById('history-list-full');
    
    if (history.length === 0) {
      list.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">No history yet</p>';
      return;
    }
    
    list.innerHTML = history.map(entry => {
      const date = new Date(entry.timestamp);
      return `
        <div class="history-entry">
          <div class="history-entry-header">
            <span class="history-mode">${entry.mode === 'polite' ? '😊' : '📝'} ${entry.mode}</span>
            <span class="history-date">${date.toLocaleString()}</span>
          </div>
          <div class="history-entry-original"><strong>Original:</strong> ${escapeHtml(entry.original.substring(0, 100))}${entry.original.length > 100 ? '...' : ''}</div>
          <div class="history-entry-rewritten"><strong>Rewritten:</strong> ${escapeHtml(entry.rewritten.substring(0, 100))}${entry.rewritten.length > 100 ? '...' : ''}</div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Error loading history:', error);
  }
}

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
  setTimeout(() => msgDiv.remove(), 3000);
}

// Event listeners
document.getElementById('save-settings').addEventListener('click', saveSettings);
document.getElementById('clear-history').addEventListener('click', clearHistory);

// Initialize
loadSettings();

