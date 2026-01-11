// Default configuration values for Polite-o-Matic
export const DEFAULT_CONFIG = {
  // Mode settings
  defaultMode: 'polite', // 'polite' or 'direct'
  intensity: 'medium', // 'subtle', 'medium', 'strong'
  conflictSafeMode: false,
  
  // UI settings
  autoShowSelector: true,
  previewBeforeReplace: true,
  
  // AI settings
  aiEnabled: true,
  useLocalAI: true,
  aiFallback: true,
  
  // History settings
  saveHistory: true,
  maxHistoryItems: 100,
  
  // Data retention
  dataRetentionDays: 90,
  autoCleanup: true
};

export const STORAGE_KEYS = {
  CONFIG: 'politeOMaticConfig',
  REWRITE_HISTORY: 'politeRewriteHistory',
  USAGE_STATS: 'politeUsageStats'
};

