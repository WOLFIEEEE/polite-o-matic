// Content script for Polite-o-Matic - Text selection and rewriting
import { getConfig } from '../utils/storage.js';
import { DEFAULT_CONFIG } from '../utils/config.js';
import { suggestMode } from '../utils/tone-analyzer.js';

const browserAPI = typeof chrome !== 'undefined' && chrome.runtime ? chrome : browser;

// Inject overlay styles
function injectOverlayStyles() {
  if (document.getElementById('polite-overlay-styles')) {
    return;
  }
  
  const link = document.createElement('link');
  link.id = 'polite-overlay-styles';
  link.rel = 'stylesheet';
  link.href = browserAPI.runtime.getURL('content/polite-overlay.css');
  document.head.appendChild(link);
}

injectOverlayStyles();

// State
let selectedText = '';
let selectionRange = null;
let modeSelectorVisible = false;

/**
 * Initialize text selection detection
 */
function initializeSelectionDetection() {
  document.addEventListener('mouseup', handleTextSelection);
  document.addEventListener('keyup', handleTextSelection);
  
  document.addEventListener('click', (e) => {
    if (modeSelectorVisible && !e.target.closest('.polite-mode-selector') && !e.target.closest('.polite-preview-overlay')) {
      hideModeSelector();
    }
  });
}

/**
 * Handle text selection
 */
async function handleTextSelection() {
  const selection = window.getSelection();
  const text = selection.toString().trim();
  
  if (!text || text.length < 3 || text.length > 5000) {
    if (modeSelectorVisible) {
      hideModeSelector();
    }
    return;
  }
  
  const config = await getConfig();
  const autoShow = config.autoShowSelector !== false;
  
  if (!autoShow) {
    return;
  }
  
  selectedText = text;
  selectionRange = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  
  showModeSelector(selection);
}

/**
 * Show mode selector
 */
function showModeSelector(selection) {
  hideModeSelector();
  
  const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  if (!range) return;
  
  const rect = range.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
  
  // Suggest mode
  const suggestedMode = suggestMode(selectedText);
  
  const selector = document.createElement('div');
  selector.className = 'polite-mode-selector';
  selector.id = 'polite-mode-selector';
  
  selector.style.cssText = `
    position: absolute;
    top: ${rect.bottom + scrollTop + 5}px;
    left: ${rect.left + scrollLeft}px;
    z-index: 10000;
    background: white;
    border: 2px solid #ffc107;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    padding: 12px;
    min-width: 200px;
  `;
  
  selector.innerHTML = `
    <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px;">Make Text:</div>
    <div style="display: flex; gap: 8px; flex-direction: column;">
      <button class="mode-btn" data-mode="polite" style="padding: 8px 12px; background: ${suggestedMode === 'polite' ? '#ffc107' : '#e0e0e0'}; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 500;">More Polite</button>
      <button class="mode-btn" data-mode="direct" style="padding: 8px 12px; background: ${suggestedMode === 'direct' ? '#ffc107' : '#e0e0e0'}; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 500;">More Direct</button>
    </div>
  `;
  
  document.body.appendChild(selector);
  modeSelectorVisible = true;
  
  selector.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const mode = btn.dataset.mode;
      await rewriteWithMode(mode);
      hideModeSelector();
    });
  });
  
  // Close on Escape
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      hideModeSelector();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
}

/**
 * Hide mode selector
 */
function hideModeSelector() {
  const selector = document.getElementById('polite-mode-selector');
  if (selector) {
    selector.remove();
  }
  modeSelectorVisible = false;
}

/**
 * Rewrite with selected mode
 */
async function rewriteWithMode(mode) {
  try {
    showLoadingIndicator();
    
    const config = await getConfig();
    const intensity = config.intensity || 'medium';
    const conflictSafe = config.conflictSafeMode || false;
    
    const response = await browserAPI.runtime.sendMessage({
      action: 'rewritePolite',
      text: selectedText,
      mode: mode,
      intensity: intensity,
      conflictSafe: conflictSafe && mode === 'polite'
    });
    
    hideLoadingIndicator();
    
    if (response.success && response.rewritten) {
      showPreviewOverlay(response.rewritten, mode);
    } else {
      showMessage('Failed to rewrite text', 'error');
    }
  } catch (error) {
    console.error('Error rewriting text:', error);
    hideLoadingIndicator();
    showMessage('Failed to rewrite text', 'error');
  }
}

/**
 * Show preview overlay
 */
function showPreviewOverlay(rewritten, mode) {
  const existing = document.getElementById('polite-preview-overlay');
  if (existing) {
    existing.remove();
  }
  
  const overlay = document.createElement('div');
  overlay.id = 'polite-preview-overlay';
  overlay.className = 'polite-preview-overlay';
  
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    z-index: 10001;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  `;
  
  const content = document.createElement('div');
  content.style.cssText = `
    background: white;
    border-radius: 12px;
    padding: 24px;
    max-width: 600px;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
  `;
  
  content.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 style="margin: 0; font-size: 20px;">${mode === 'polite' ? '😊' : '📝'} Rewritten Text</h2>
      <button id="close-preview" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">×</button>
    </div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
      <div>
        <div style="font-size: 11px; font-weight: 600; color: #666; margin-bottom: 6px; text-transform: uppercase;">Original:</div>
        <div style="padding: 8px; background: #f8f9fa; border-radius: 4px; font-size: 13px; color: #666; max-height: 150px; overflow-y: auto;">${escapeHtml(selectedText)}</div>
      </div>
      <div>
        <div style="font-size: 11px; font-weight: 600; color: #666; margin-bottom: 6px; text-transform: uppercase;">Rewritten:</div>
        <div id="rewritten-text" contenteditable="true" style="padding: 8px; background: #fff9e6; border: 2px solid #ffc107; border-radius: 4px; font-size: 13px; min-height: 50px; max-height: 150px; overflow-y: auto; outline: none;">${escapeHtml(rewritten)}</div>
      </div>
    </div>
    <div style="display: flex; gap: 8px;">
      <button id="replace-text" style="flex: 1; padding: 10px; background: #ffc107; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; color: #000;">Replace Text</button>
      <button id="copy-text" style="padding: 10px; background: #e0e0e0; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">Copy</button>
      <button id="cancel-preview" style="padding: 10px; background: #f0f0f0; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">Cancel</button>
    </div>
  `;
  
  overlay.appendChild(content);
  document.body.appendChild(overlay);
  
  // Close button
  content.querySelector('#close-preview').addEventListener('click', () => overlay.remove());
  
  // Replace button
  content.querySelector('#replace-text').addEventListener('click', () => {
    const edited = content.querySelector('#rewritten-text').textContent;
    replaceSelectedText(edited);
    overlay.remove();
  });
  
  // Copy button
  content.querySelector('#copy-text').addEventListener('click', () => {
    const edited = content.querySelector('#rewritten-text').textContent;
    navigator.clipboard.writeText(edited).then(() => {
      showMessage('Copied to clipboard!', 'success');
    });
  });
  
  // Cancel button
  content.querySelector('#cancel-preview').addEventListener('click', () => overlay.remove());
  
  // Close on Escape
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      overlay.remove();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
  
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
}

/**
 * Replace selected text
 */
function replaceSelectedText(rewritten) {
  if (selectionRange) {
    selectionRange.deleteContents();
    const textNode = document.createTextNode(rewritten);
    selectionRange.insertNode(textNode);
    window.getSelection().removeAllRanges();
    showMessage('Text replaced!', 'success');
  }
}

/**
 * Show loading indicator
 */
function showLoadingIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'polite-loading-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #3b82f6;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10002;
    font-size: 14px;
  `;
  indicator.textContent = '⏳ Rewriting...';
  document.body.appendChild(indicator);
}

/**
 * Hide loading indicator
 */
function hideLoadingIndicator() {
  const indicator = document.getElementById('polite-loading-indicator');
  if (indicator) {
    indicator.remove();
  }
}

/**
 * Show message
 */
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
    z-index: 10002;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    font-size: 14px;
  `;
  msgDiv.textContent = message;
  document.body.appendChild(msgDiv);
  
  setTimeout(() => {
    msgDiv.remove();
  }, 3000);
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
initializeSelectionDetection();

