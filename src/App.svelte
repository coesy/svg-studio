<script>
  import { onMount } from 'svelte';
  import SplitPane from './lib/components/SplitPane.svelte';
  import PromptConfig from './lib/components/PromptConfig.svelte';
  import DebugPanel from './lib/components/DebugPanel.svelte';
  import { isLoading, error, isSaving, initializeStores } from './lib/stores/svgStore.js';

  onMount(() => {
    // Load persisted data from localStorage
    initializeStores();
  });
</script>

<div class="app">
  <header class="header">
    <div class="header-content">
      <div class="header-left">
        <h1>SVG Craft</h1>
        <p>Generate beautiful SVGs with AI</p>
      </div>
      <div class="header-right">
        <DebugPanel />
        <PromptConfig />
        <button class="btn btn-secondary btn-small">
          About
        </button>
      </div>
    </div>
  </header>

  <SplitPane />

  {#if $isLoading}
    <div class="loading">
      <div class="loading-spinner"></div>
      <p>Generating SVG...</p>
    </div>
  {/if}

  {#if $error}
    <div class="error-message">
      {$error}
      <button on:click={() => error.set('')} style="float: right; background: none; border: none; color: white; cursor: pointer;">&times;</button>
    </div>
  {/if}

  {#if $isSaving}
    <div class="save-indicator">
      <span>💾 Saved to localStorage</span>
    </div>
  {/if}
</div>

<style>
  .app {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .header {
    background: var(--surface-elevated);
    border-bottom: 1px solid var(--border-light);
    padding: 1rem 2rem;
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(8px);
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1400px;
    margin: 0 auto;
  }

  .header-left h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    line-height: 1.2;
  }

  .header-left p {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin: 0.25rem 0 0 0;
    font-weight: 400;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .save-indicator {
    position: fixed;
    top: 1rem;
    left: 1rem;
    background-color: var(--success);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    z-index: 1001;
    font-size: 0.875rem;
    animation: slideIn 0.3s ease-out;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
</style>