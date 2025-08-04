<script>
  import { PROMPT_CONFIG, updatePromptConfig } from '../config/prompts.js';
  
  let showConfig = false;
  let localConfig = { ...PROMPT_CONFIG };
  
  function toggleConfig() {
    showConfig = !showConfig;
    if (showConfig) {
      // Refresh local config when opening
      localConfig = { ...PROMPT_CONFIG };
    }
  }
  
  function saveConfig() {
    updatePromptConfig(localConfig);
    showConfig = false;
    console.log('Prompt configuration updated:', localConfig);
  }
  
  function resetToDefaults() {
    localConfig = {
      model: 'gpt-3.5-turbo',
      maxTokens: 1000,
      temperature: 0.7,
      includeSystemMessage: true,
      validateSvgOutput: true,
      extractSvgFromResponse: true
    };
  }
</script>

<div class="prompt-config">
  <button class="config-toggle btn btn-secondary btn-small" on:click={toggleConfig}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/>
    </svg>
    AI Config
  </button>

  {#if showConfig}
    <div class="config-overlay" on:click={() => showConfig = false}>
      <div class="config-panel" on:click|stopPropagation>
        <div class="config-header">
          <h3>AI Prompt Configuration</h3>
          <button class="close-btn" on:click={() => showConfig = false}>&times;</button>
        </div>
        
        <div class="config-content">
          <div class="config-section">
            <h4>Model Settings</h4>
            
            <div class="config-row">
              <label for="model">Model:</label>
              <select id="model" bind:value={localConfig.model}>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
              </select>
            </div>
            
            <div class="config-row">
              <label for="maxTokens">Max Tokens:</label>
              <input id="maxTokens" type="number" bind:value={localConfig.maxTokens} min="100" max="4000" />
            </div>
            
            <div class="config-row">
              <label for="temperature">Temperature:</label>
              <input id="temperature" type="number" bind:value={localConfig.temperature} min="0" max="2" step="0.1" />
            </div>
          </div>
          
          <div class="config-section">
            <h4>Features</h4>
            
            <div class="config-row">
              <label>
                <input type="checkbox" bind:checked={localConfig.includeSystemMessage} />
                Include system context message
              </label>
            </div>
            
            <div class="config-row">
              <label>
                <input type="checkbox" bind:checked={localConfig.validateSvgOutput} />
                Validate SVG output
              </label>
            </div>
            
            <div class="config-row">
              <label>
                <input type="checkbox" bind:checked={localConfig.extractSvgFromResponse} />
                Auto-extract SVG from response
              </label>
            </div>
          </div>
          
          <div class="config-section">
            <h4>Prompts</h4>
            <p class="config-note">Edit these prompts to customize AI behavior:</p>
            
            <div class="config-textarea-group">
              <label for="systemContext">System Context:</label>
              <textarea id="systemContext" bind:value={localConfig.systemContext} rows="4"></textarea>
            </div>
            
            <div class="config-textarea-group">
              <label for="generationTemplate">Generation Template:</label>
              <textarea id="generationTemplate" bind:value={localConfig.generationTemplate} rows="6"></textarea>
            </div>
            
            <div class="config-textarea-group">
              <label for="modificationTemplate">Modification Template:</label>
              <textarea id="modificationTemplate" bind:value={localConfig.modificationTemplate} rows="6"></textarea>
            </div>
          </div>
        </div>
        
        <div class="config-footer">
          <button class="btn btn-secondary" on:click={resetToDefaults}>Reset to Defaults</button>
          <div class="config-actions">
            <button class="btn btn-secondary" on:click={() => showConfig = false}>Cancel</button>
            <button class="btn btn-accent" on:click={saveConfig}>Save Configuration</button>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .prompt-config {
    position: relative;
  }

  .config-toggle {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .config-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 2rem;
  }

  .config-panel {
    background-color: var(--surface-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    width: 100%;
    max-width: 800px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-shadow: var(--shadow-lg);
  }

  .config-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 1.5rem 0 1.5rem;
    border-bottom: 1px solid var(--border-light);
    margin-bottom: 1.5rem;
  }

  .config-header h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: var(--text-secondary);
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-sm);
  }

  .close-btn:hover {
    background-color: var(--surface);
    color: var(--text-primary);
  }

  .config-content {
    flex: 1;
    overflow-y: auto;
    padding: 0 1.5rem;
  }

  .config-section {
    margin-bottom: 2rem;
  }

  .config-section h4 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 1rem 0;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--border-light);
  }

  .config-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .config-row label {
    font-size: 0.875rem;
    color: var(--text-secondary);
    min-width: 120px;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .config-row input,
  .config-row select {
    flex: 1;
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    color: var(--text-primary);
    font-size: 0.875rem;
  }

  .config-row input[type="checkbox"] {
    flex: none;
    width: auto;
  }

  .config-textarea-group {
    margin-bottom: 1.5rem;
  }

  .config-textarea-group label {
    display: block;
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
    font-weight: 500;
  }

  .config-textarea-group textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    color: var(--text-primary);
    font-size: 0.875rem;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    line-height: 1.4;
    resize: vertical;
  }

  .config-note {
    font-size: 0.75rem;
    color: var(--text-muted);
    margin-bottom: 1rem;
    font-style: italic;
  }

  .config-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-top: 1px solid var(--border-light);
    gap: 1rem;
  }

  .config-actions {
    display: flex;
    gap: 0.75rem;
  }
</style>