<script>
  import { description, svgCode, isLoading, clearAll, revisionHistory, currentRevisionIndex } from '../stores/svgStore.js';
  import { generateSVG, generateTestSVG } from '../api/openai.js';

  // Check if we're in iteration mode (have existing SVG)
  $: isIterationMode = $svgCode && $svgCode.trim();

  async function handleGenerate() {
    if (!$description.trim()) return;
    
    // Pass current SVG if in iteration mode
    await generateSVG($description, isIterationMode ? $svgCode : null);
  }

  function handleTestGenerate() {
    const testDescription = $description.trim() || 'blue circle';
    generateTestSVG(testDescription);
  }

  function handleClear() {
    clearAll();
  }

  function handleNewSVG() {
    // Clear existing SVG to start fresh, but keep revision history
    svgCode.set('');
    description.set('');
    currentRevisionIndex.set(-1);
  }

  function handleKeydown(event) {
    // Allow Shift+Enter for line breaks, but Enter alone triggers generation
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if ($description.trim() && !$isLoading) {
        handleGenerate();
      }
    }
  }
</script>

<div class="input-section">
  <div class="input-header">
    {#if isIterationMode}
      <div class="mode-indicator">
        <span class="mode-badge">Editing Mode</span>
      </div>
      <h2>Refine your SVG</h2>
      <p>Describe changes you'd like to make to your current SVG</p>
    {:else}
      <h2>Describe your SVG</h2>
      <p>Tell AI what you want to create and watch it come to life</p>
    {/if}
  </div>
  
  <div class="input-container">
    <textarea 
      id="description-input"
      bind:value={$description}
      placeholder={isIterationMode ? 
        "e.g., 'Make it red', 'Add a star', 'Make it bigger', 'Change the background to blue'..." :
        "A minimalist icon of a mountain with a sun behind it, using geometric shapes..."
      }
      rows="4"
      disabled={$isLoading}
      class="input-textarea"
      on:keydown={handleKeydown}
    ></textarea>
    
    <div class="input-footer">
      <div class="input-stats">
        <span class="char-count">{$description.length}/500</span>
        <span class="shortcut-hint">Press Enter to generate</span>
      </div>
      <div class="controls">
        {#if isIterationMode}
          <button 
            class="btn btn-secondary btn-small" 
            on:click={handleNewSVG}
            disabled={$isLoading}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1,4 1,10 7,10"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
            Start New
          </button>
        {:else}
          <button 
            class="btn btn-secondary btn-small" 
            on:click={handleClear}
            disabled={$isLoading}
          >
            Clear
          </button>
        {/if}
        <button 
          class="btn btn-accent" 
          on:click={handleGenerate}
          disabled={$isLoading || !$description.trim()}
        >
          {#if $isLoading}
            <div class="spinner"></div>
            {isIterationMode ? 'Updating...' : 'Generating...'}
          {:else}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              {#if isIterationMode}
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              {:else}
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              {/if}
            </svg>
            {isIterationMode ? 'Update SVG' : 'Generate SVG'}
          {/if}
        </button>
      </div>
    </div>
  </div>
</div>

<style>
  .input-section {
    padding: 2rem;
    background-color: var(--surface);
    border-bottom: 1px solid var(--border-light);
  }

  .input-header {
    margin-bottom: 1.5rem;
  }

  .mode-indicator {
    margin-bottom: 0.75rem;
  }

  .mode-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    background-color: var(--accent-color);
    color: white;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 9999px;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .input-header h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.5rem 0;
    line-height: 1.3;
  }

  .input-header p {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.4;
  }

  .input-container {
    background: var(--surface-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 1rem;
    box-shadow: var(--shadow-sm);
    transition: all 0.15s ease-in-out;
  }

  .input-container:focus-within {
    border-color: var(--accent-color);
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
  }

  .input-textarea {
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    font-family: inherit;
    font-size: 0.875rem;
    line-height: 1.5;
    resize: none;
    min-height: 80px;
    outline: none;
    color: var(--text-primary);
  }

  .input-textarea::placeholder {
    color: var(--text-muted);
  }

  .input-textarea:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .input-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border-light);
  }

  .input-stats {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .char-count {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .shortcut-hint {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-style: italic;
  }

  .controls {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .spinner {
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
</style>