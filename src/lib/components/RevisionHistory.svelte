<script>
  import { onMount } from 'svelte';
  import { 
    revisionHistory, 
    currentRevisionIndex, 
    undo, 
    redo, 
    canUndo, 
    canRedo,
    getCurrentRevision
  } from '../stores/svgStore.js';

  $: canGoBack = canUndo();
  $: canGoForward = canRedo();
  $: currentRevision = getCurrentRevision();
  $: totalRevisions = $revisionHistory.length;
  $: currentPosition = $currentRevisionIndex + 1;

  // Keyboard shortcuts for revision navigation
  onMount(() => {
    function handleKeydown(event) {
      // Alt + Left Arrow for undo
      if (event.altKey && event.key === 'ArrowLeft' && canGoBack) {
        event.preventDefault();
        undo();
      }
      // Alt + Right Arrow for redo
      if (event.altKey && event.key === 'ArrowRight' && canGoForward) {
        event.preventDefault();
        redo();
      }
    }

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

{#if totalRevisions > 0}
  <div class="revision-controls">
    <div class="revision-info">
      <span class="revision-counter">{currentPosition} of {totalRevisions}</span>
      {#if currentRevision}
        <span class="revision-title" title={currentRevision.prompt}>
          {currentRevision.title}
        </span>
      {/if}
    </div>
    
    <div class="revision-buttons">
      <button 
        class="btn-revision" 
        on:click={undo}
        disabled={!canGoBack}
        title="Undo (Alt + ←)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15,18 9,12 15,6"/>
        </svg>
      </button>
      
      <button 
        class="btn-revision" 
        on:click={redo}
        disabled={!canGoForward}
        title="Redo (Alt + →)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9,18 15,12 9,6"/>
        </svg>
      </button>
    </div>
  </div>
{/if}

<style>
  .revision-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 0.75rem;
    background-color: var(--surface-elevated);
    border: 1px solid var(--border-light);
    border-radius: var(--radius-md);
    margin-bottom: 0.75rem;
    font-size: 0.75rem;
    min-height: 40px;
  }

  .revision-info {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    flex: 1;
    min-width: 0;
  }

  .revision-counter {
    font-weight: 500;
    color: var(--text-secondary);
    font-size: 0.625rem;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .revision-title {
    color: var(--text-primary);
    font-size: 0.75rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 200px;
  }

  .revision-buttons {
    display: flex;
    gap: 0.25rem;
    flex-shrink: 0;
  }

  .btn-revision {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.15s ease-in-out;
    padding: 0;
  }

  .btn-revision:hover:not(:disabled) {
    background-color: var(--surface-elevated);
    border-color: var(--accent-color);
    color: var(--accent-color);
  }

  .btn-revision:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .btn-revision:active:not(:disabled) {
    transform: scale(0.95);
  }
</style>