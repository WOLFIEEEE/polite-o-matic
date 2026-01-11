// Cross-browser storage abstraction layer
import { STORAGE_KEYS } from './config.js';

// Detect browser and use appropriate API
const browserAPI = typeof chrome !== 'undefined' && chrome.storage ? chrome : browser;

/**
 * Get storage API (chrome.storage.local or browser.storage.local)
 */
function getStorage() {
  return browserAPI.storage.local;
}

/**
 * Get a value from storage
 * @param {string} key - Storage key
 * @returns {Promise<any>} - Stored value or null
 */
export async function getStorageValue(key) {
  try {
    const storage = getStorage();
    return new Promise((resolve, reject) => {
      storage.get(key, (result) => {
        if (browserAPI.runtime.lastError) {
          reject(new Error(browserAPI.runtime.lastError.message));
        } else {
          resolve(result[key] || null);
        }
      });
    });
  } catch (error) {
    console.error('Error getting storage value:', error);
    return null;
  }
}

/**
 * Set a value in storage
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 * @returns {Promise<void>}
 */
export async function setStorageValue(key, value) {
  try {
    const storage = getStorage();
    return new Promise((resolve, reject) => {
      storage.set({ [key]: value }, () => {
        if (browserAPI.runtime.lastError) {
          reject(new Error(browserAPI.runtime.lastError.message));
        } else {
          resolve();
        }
      });
    });
  } catch (error) {
    console.error('Error setting storage value:', error);
    throw error;
  }
}

/**
 * Get configuration
 * @returns {Promise<Object>}
 */
export async function getConfig() {
  const config = await getStorageValue(STORAGE_KEYS.CONFIG);
  return config || {};
}

/**
 * Save configuration
 * @param {Object} config - Configuration object
 * @returns {Promise<void>}
 */
export async function saveConfig(config) {
  return setStorageValue(STORAGE_KEYS.CONFIG, config);
}

