import { writable } from 'svelte/store';

// Check if we're in the browser
const browser = typeof window !== 'undefined';

// Create writable stores with localStorage persistence
function createPersistedStore(key, initialValue, showSaveIndicator = false) {
  const { subscribe, set, update } = writable(initialValue);
  
  return {
    subscribe,
    set: (value) => {
      if (browser) {
        // Only show saving indicator for certain stores
        if (showSaveIndicator && typeof isSaving !== 'undefined') {
          isSaving.set(true);
          setTimeout(() => isSaving.set(false), 300);
        }
        localStorage.setItem(key, JSON.stringify(value));
        console.log(`Saved ${key} to localStorage:`, value);
      }
      set(value);
    },
    update: (fn) => {
      update((currentValue) => {
        const newValue = fn(currentValue);
        if (browser) {
          // Only show saving indicator for certain stores
          if (showSaveIndicator && typeof isSaving !== 'undefined') {
            isSaving.set(true);
            setTimeout(() => isSaving.set(false), 300);
          }
          localStorage.setItem(key, JSON.stringify(newValue));
          console.log(`Updated ${key} in localStorage:`, newValue);
        }
        return newValue;
      });
    },
    // Load from localStorage
    load: () => {
      if (browser) {
        const stored = localStorage.getItem(key);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            console.log(`Loaded ${key} from localStorage:`, parsed);
            set(parsed);
            return parsed;
          } catch (e) {
            console.warn(`Failed to parse stored ${key}:`, e);
          }
        }
      }
      return initialValue;
    }
  };
}

// Create non-persisted stores first
export const isLoading = writable(false);
export const error = writable('');
export const isSaving = writable(false);

// Revision history stores
export const revisionHistory = writable([]);
export const currentRevisionIndex = writable(-1);

// Create stores with persistence
export const description = createPersistedStore('svg-studio-description', '', false); // No save indicator for description
export const svgCode = createPersistedStore('svg-studio-code', '', true); // Show save indicator only for SVG code

// Initialize stores from localStorage on startup
export function initializeStores() {
  if (browser) {
    description.load();
    svgCode.load();
    
    // Load revision history
    const storedRevisions = localStorage.getItem('svg-studio-revisions');
    const storedIndex = localStorage.getItem('svg-studio-revision-index');
    
    if (storedRevisions) {
      try {
        const revisions = JSON.parse(storedRevisions);
        revisionHistory.set(revisions);
      } catch (e) {
        console.warn('Failed to parse stored revisions:', e);
      }
    }
    
    if (storedIndex) {
      try {
        const index = JSON.parse(storedIndex);
        currentRevisionIndex.set(index);
      } catch (e) {
        console.warn('Failed to parse stored revision index:', e);
      }
    }
  }
}

// Revision history management - simplified and more reliable
export function addRevision(svgContent, prompt, forceBranch = false) {
  if (!svgContent || !svgContent.trim()) return;
  
  const newRevision = {
    id: Date.now(),
    svgCode: svgContent,
    prompt: prompt,
    timestamp: new Date().toISOString(),
    title: prompt.length > 50 ? prompt.substring(0, 50) + '...' : prompt
  };
  
  // Get current state
  let currentIndex = -1;
  let history = [];
  
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  revisionHistory.subscribe(h => history = [...h])();
  
  console.log(`Adding revision. Current index: ${currentIndex}, History length: ${history.length}, Force branch: ${forceBranch}`);
  
  // If we're generating new content from a historical position, create a branch
  if (forceBranch && currentIndex >= 0 && currentIndex < history.length - 1) {
    console.log('Creating branch - removing future revisions');
    history = history.slice(0, currentIndex + 1);
  }
  
  // Check for duplicates
  const lastRevision = history[history.length - 1];
  if (lastRevision && lastRevision.svgCode === svgContent) {
    console.log('Skipping duplicate revision');
    return;
  }
  
  // Add new revision
  history.push(newRevision);
  
  // Keep only last 10 revisions
  if (history.length > 10) {
    history = history.slice(-10);
  }
  
  const newIndex = history.length - 1;
  
  console.log(`Setting new revision. New index: ${newIndex}, New history length: ${history.length}`);
  
  // Update stores
  revisionHistory.set(history);
  currentRevisionIndex.set(newIndex);
  
  // Persist to localStorage
  if (browser) {
    localStorage.setItem('svg-studio-revisions', JSON.stringify(history));
    localStorage.setItem('svg-studio-revision-index', JSON.stringify(newIndex));
  }
}

export function navigateToRevision(index) {
  let history = [];
  revisionHistory.subscribe(h => history = h)();
  
  console.log(`Navigating to revision ${index} of ${history.length} total revisions`);
  
  if (index >= 0 && index < history.length) {
    const revision = history[index];
    console.log(`Loading revision: "${revision.title}" with SVG length: ${revision.svgCode.length}`);
    
    // Update current index first
    currentRevisionIndex.set(index);
    
    // Update SVG code directly without triggering additional processing
    // We need to temporarily disable the save indicator for navigation
    const { subscribe, set, update } = svgCode;
    set(revision.svgCode);
    
    // Persist both the SVG code and current index
    if (browser) {
      localStorage.setItem('svg-studio-code', JSON.stringify(revision.svgCode));
      localStorage.setItem('svg-studio-revision-index', JSON.stringify(index));
    }
    
    console.log(`Successfully navigated to revision ${index}`);
  } else {
    console.warn(`Invalid revision index: ${index}, history length: ${history.length}`);
  }
}

export function canNavigateBack() {
  let currentIndex = -1;
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  const canGoBack = currentIndex > 0;
  console.log(`Can navigate back: ${canGoBack} (current: ${currentIndex})`);
  return canGoBack;
}

export function canNavigateForward() {
  let currentIndex = -1;
  let historyLength = 0;
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  revisionHistory.subscribe(history => historyLength = history.length)();
  const canGoForward = currentIndex >= 0 && currentIndex < historyLength - 1;
  console.log(`Can navigate forward: ${canGoForward} (current: ${currentIndex}, total: ${historyLength})`);
  return canGoForward;
}

export function navigateBack() {
  let currentIndex = -1;
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  console.log(`Navigate back called. Current index: ${currentIndex}`);
  
  if (currentIndex > 0) {
    navigateToRevision(currentIndex - 1);
  } else {
    console.log('Cannot navigate back - already at beginning');
  }
}

export function navigateForward() {
  let currentIndex = -1;
  let historyLength = 0;
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  revisionHistory.subscribe(history => historyLength = history.length)();
  console.log(`Navigate forward called. Current index: ${currentIndex}, History length: ${historyLength}`);
  
  if (currentIndex >= 0 && currentIndex < historyLength - 1) {
    navigateToRevision(currentIndex + 1);
  } else {
    console.log('Cannot navigate forward - already at end or invalid state');
  }
}

// Simple undo/redo functions for clearer semantics
export function undo() {
  navigateBack();
}

export function redo() {
  console.log('Redo called');
  navigateForward();
}

export function canUndo() {
  return canNavigateBack();
}

export function canRedo() {
  return canNavigateForward();
}

export function getCurrentRevision() {
  let currentIndex, history;
  currentRevisionIndex.subscribe(index => currentIndex = index)();
  revisionHistory.subscribe(h => history = h)();
  
  if (currentIndex >= 0 && currentIndex < history.length) {
    return history[currentIndex];
  }
  return null;
}

export function clearAll() {
  description.set('');
  svgCode.set('');
  error.set('');
  revisionHistory.set([]);
  currentRevisionIndex.set(-1);
  
  // Clear from localStorage as well
  if (browser) {
    localStorage.removeItem('svg-studio-description');
    localStorage.removeItem('svg-studio-code');
    localStorage.removeItem('svg-studio-revisions');
    localStorage.removeItem('svg-studio-revision-index');
  }
}