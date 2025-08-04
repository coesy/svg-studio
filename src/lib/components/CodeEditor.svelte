<script>
  import { onMount } from 'svelte';
  import { svgCode } from '../stores/svgStore.js';

  let codeElement;
  let isEditing = false;
  let editableCode = '';

  function copyToClipboard() {
    if (!$svgCode) return;
    
    navigator.clipboard.writeText($svgCode).then(() => {
      console.log('SVG code copied to clipboard');
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  }

  function toggleEdit() {
    if (isEditing) {
      // Save changes and exit edit mode
      svgCode.set(editableCode);
      isEditing = false;
    } else {
      // Enter edit mode
      editableCode = $svgCode;
      isEditing = true;
    }
  }

  function cancelEdit() {
    isEditing = false;
    editableCode = $svgCode;
  }

  // Handle auto-save while editing
  function handleInput() {
    if (isEditing) {
      // Auto-save with debounce
      clearTimeout(handleInput.timeout);
      handleInput.timeout = setTimeout(() => {
        svgCode.set(editableCode);
      }, 1000); // Save after 1 second of no typing
    }
  }

  // Re-highlight code when svgCode changes and not editing
  $: if (codeElement && $svgCode && window.Prism && !isEditing) {
    codeElement.textContent = $svgCode;
    window.Prism.highlightElement(codeElement);
  }

  // Update editableCode when svgCode changes from external sources
  $: if (!isEditing) {
    editableCode = $svgCode;
  }

  onMount(() => {
    if (window.Prism) {
      window.Prism.highlightAll();
    }
  });
</script>

<div class="code-section">
  <div class="code-header">
    <div class="code-title">
      <h3>SVG Code</h3>
      <p>View and edit the generated SVG markup</p>
    </div>
    {#if $svgCode}
      <div class="code-actions">
        <button class="btn btn-secondary btn-small" on:click={toggleEdit}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          {isEditing ? 'Save' : 'Edit'}
        </button>
        {#if isEditing}
          <button class="btn btn-secondary btn-small" on:click={cancelEdit}>
            Cancel
          </button>
        {/if}
        <button class="btn btn-secondary btn-small" on:click={copyToClipboard}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Copy
        </button>
      </div>
    {/if}
  </div>
  
  <div class="code-container">
    {#if $svgCode}
      {#if isEditing}
        <textarea 
          bind:value={editableCode}
          on:input={handleInput}
          class="code-editor"
          placeholder="Edit your SVG code here..."
          spellcheck="false"
        ></textarea>
      {:else}
        <pre><code 
          bind:this={codeElement}
          class="language-html"
        >{$svgCode}</code></pre>
      {/if}
    {:else}
      <div class="code-placeholder">
        <div class="placeholder-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="16,18 22,12 16,6"/>
            <polyline points="8,6 2,12 8,18"/>
          </svg>
        </div>
        <h4>No code generated</h4>
        <p>Generate an SVG to see the code here</p>
      </div>
    {/if}
  </div>
</div>

<style>
  .code-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 2rem;
    background-color: var(--surface);
    border-bottom: 1px solid var(--border-light);
  }

  .code-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .code-title h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.5rem 0;
    line-height: 1.3;
  }

  .code-title p {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.4;
  }

  .code-actions {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .code-container {
    flex: 1;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: auto;
    background-color: #1a1a1a;
    min-height: 300px;
    box-shadow: var(--shadow-sm);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  pre {
    margin: 0;
    padding: 1.5rem;
    font-size: 0.875rem;
    line-height: 1.6;
    white-space: pre-wrap;
    word-wrap: break-word;
    width: 100%;
    height: 100%;
    overflow: auto;
  }

  code {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  }

  /* Fallback styles when Prism isn't loaded */
  pre:not(.prism) code {
    color: #e2e8f0;
  }

  .code-editor {
    width: 100%;
    height: 100%;
    padding: 1.5rem;
    border: none;
    background-color: #1a1a1a;
    color: #e2e8f0;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 0.875rem;
    line-height: 1.6;
    resize: none;
    outline: none;
    white-space: pre;
    overflow-wrap: normal;
    overflow: auto;
  }

  .code-editor:focus {
    background-color: #0f0f0f;
  }

  .code-placeholder {
    text-align: center;
    color: var(--text-secondary);
    padding: 3rem 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .code-placeholder .placeholder-icon {
    margin-bottom: 1.5rem;
    opacity: 0.5;
    color: var(--text-muted);
  }

  .code-placeholder h4 {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.5rem 0;
  }

  .code-placeholder p {
    font-size: 0.875rem;
    margin: 0;
    line-height: 1.4;
  }
</style>