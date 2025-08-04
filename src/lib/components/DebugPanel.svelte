<script>
  import { revisionHistory, currentRevisionIndex, svgCode } from '../stores/svgStore.js';
  
  let showDebug = false;
  
  function toggleDebug() {
    showDebug = !showDebug;
  }
  
  function clearHistory() {
    revisionHistory.set([]);
    currentRevisionIndex.set(-1);
    svgCode.set('');
  }
</script>

<div class="debug-panel">
  <button class="debug-toggle btn btn-secondary btn-small" on:click={toggleDebug}>
    🐛 Debug
  </button>

  {#if showDebug}
    <div class="debug-content">
      <div class="debug-info">
        <h4>Revision Debug Info</h4>
        <p><strong>Current Index:</strong> {$currentRevisionIndex}</p>
        <p><strong>Total Revisions:</strong> {$revisionHistory.length}</p>
        <p><strong>SVG Length:</strong> {$svgCode?.length || 0}</p>
        
        <button class="btn btn-secondary btn-small" on:click={clearHistory}>
          Clear History
        </button>
      </div>
      
      {#if $revisionHistory.length > 0}
        <div class="revision-list">
          <h5>Revision History:</h5>
          {#each $revisionHistory as revision, index}
            <div class="revision-item" class:current={index === $currentRevisionIndex}>
              <span class="revision-index">{index}</span>
              <span class="revision-title">{revision.title}</span>
              <span class="revision-length">{revision.svgCode.length}chars</span>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .debug-panel {
    position: relative;
  }

  .debug-content {
    position: absolute;
    top: 100%;
    right: 0;
    background-color: var(--surface-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 1rem;
    min-width: 300px;
    z-index: 100;
    box-shadow: var(--shadow-md);
    margin-top: 0.5rem;
  }

  .debug-info {
    margin-bottom: 1rem;
  }

  .debug-info h4 {
    margin: 0 0 0.5rem 0;
    font-size: 0.875rem;
    color: var(--text-primary);
  }

  .debug-info p {
    margin: 0.25rem 0;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }

  .revision-list {
    border-top: 1px solid var(--border-light);
    padding-top: 1rem;
  }

  .revision-list h5 {
    margin: 0 0 0.5rem 0;
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
  }

  .revision-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem;
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
  }

  .revision-item.current {
    background-color: var(--accent-color);
    color: white;
  }

  .revision-index {
    width: 20px;
    text-align: center;
    font-weight: 500;
  }

  .revision-title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .revision-length {
    font-size: 0.625rem;
    opacity: 0.7;
  }
</style>