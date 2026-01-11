// Background service worker for Polite-o-Matic
import { getConfig, setStorageValue, getStorageValue } from '../utils/storage.js';
import { DEFAULT_CONFIG, STORAGE_KEYS } from '../utils/config.js';
import { makePolite, makeDirect } from '../ai/polite-rewriter.js';

const browserAPI = typeof chrome !== 'undefined' && chrome.runtime ? chrome : browser;

// Initialize on install
browserAPI.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    const config = await getConfig();
    if (!config.defaultMode) {
      await setStorageValue(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG);
    }
    console.log('Polite-o-Matic extension installed');
  }
});

// Handle messages
browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const safeSendResponse = (data) => {
    try {
      sendResponse(data);
    } catch (e) {
      console.error('Error sending response:', e);
    }
  };
  
  (async () => {
    try {
      switch (message.action) {
        case 'rewritePolite':
          const rewritten = message.mode === 'polite'
            ? await makePolite(message.text, message.intensity || 'medium', message.conflictSafe || false)
            : await makeDirect(message.text, message.intensity || 'medium');
          
          // Save to history
          await saveToHistory(message.text, rewritten, message.mode);
          
          safeSendResponse({ success: true, rewritten });
          break;
        
        case 'getConfig':
          const config = await getConfig();
          safeSendResponse({ config: { ...DEFAULT_CONFIG, ...config } });
          break;
        
        case 'saveConfig':
          await setStorageValue(STORAGE_KEYS.CONFIG, message.config);
          safeSendResponse({ success: true });
          break;
        
        case 'getHistory':
          const history = await getStorageValue(STORAGE_KEYS.REWRITE_HISTORY) || [];
          safeSendResponse({ history });
          break;
        
        default:
          safeSendResponse({ error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      safeSendResponse({ error: error.message || 'Unknown error' });
    }
  })();
  
  return true;
});

/**
 * Save to history
 */
async function saveToHistory(original, rewritten, mode) {
  const config = await getConfig();
  if (!config.saveHistory) return;
  
  const history = await getStorageValue(STORAGE_KEYS.REWRITE_HISTORY) || [];
  const entry = {
    id: Date.now().toString(),
    original,
    rewritten,
    mode,
    timestamp: Date.now()
  };
  
  history.unshift(entry);
  const maxItems = config.maxHistoryItems || DEFAULT_CONFIG.maxHistoryItems;
  if (history.length > maxItems) {
    history.splice(maxItems);
  }
  
  await setStorageValue(STORAGE_KEYS.REWRITE_HISTORY, history);
}

