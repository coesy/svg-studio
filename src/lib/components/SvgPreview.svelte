<script>
  import { svgCode, description } from '../stores/svgStore.js';
  import { onMount } from 'svelte';
  import RevisionHistory from './RevisionHistory.svelte';
  
  // Check if we're in iteration mode
  $: isIterationMode = $svgCode && $svgCode.trim();

  let svgContainer;
  let renderError = '';

  function downloadSVG() {
    if (!$svgCode) return;
    
    const blob = new Blob([$svgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-svg.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // For testing - add a sample SVG
  function addTestSVG() {
    svgCode.set('<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="80" fill="#3b82f6" stroke="#1d4ed8" stroke-width="4"/><text x="100" y="110" text-anchor="middle" fill="white" font-size="16" font-family="Arial">Test SVG</text></svg>');
  }

  // Test the user's exact SVG
  function addUserSVG() {
    svgCode.set(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <filter id="glow">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="glow"/>
      <feMerge>
        <feMergeNode in="glow"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <circle cx="50" cy="50" r="20" fill="yellow" filter="url(#glow)"/>
</svg>`);
  }

  // Force refresh rendering
  function forceRefresh() {
    if ($svgCode) {
      renderSVGDirectly($svgCode);
    }
  }

  // Alternative rendering method using DOM manipulation
  function renderSVGDirectly(svgCode) {
    if (!svgContainer) return;
    
    try {
      renderError = '';
      console.log('Attempting to render SVG:', svgCode);
      
      // Clear container
      svgContainer.innerHTML = '';
      
      // Create a temporary div to parse the SVG
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = svgCode.trim();
      
      // Find the SVG element
      const svgElement = tempDiv.querySelector('svg');
      if (svgElement) {
        console.log('SVG element found, appending to container');
        
        // Ensure SVG fills the container
        svgElement.style.width = '100%';
        svgElement.style.height = '100%';
        svgElement.style.display = 'block';
        
        // Preserve aspect ratio if no viewBox exists
        if (!svgElement.getAttribute('viewBox') && svgElement.getAttribute('width') && svgElement.getAttribute('height')) {
          const width = svgElement.getAttribute('width');
          const height = svgElement.getAttribute('height');
          svgElement.setAttribute('viewBox', `0 0 ${width} ${height}`);
        }
        
        svgContainer.appendChild(svgElement.cloneNode(true));
      } else {
        console.error('No SVG element found in code');
        renderError = 'No SVG element found';
      }
    } catch (error) {
      console.error('Error rendering SVG:', error);
      renderError = error.message;
    }
  }

  // Debug logging and render when SVG code changes
  $: {
    console.log('SvgPreview: svgCode changed:', $svgCode);
    console.log('SvgPreview: svgCode length:', $svgCode?.length || 0);
    console.log('SvgPreview: svgCode type:', typeof $svgCode);
    
    if ($svgCode && $svgCode.trim() && svgContainer) {
      // Try direct rendering method
      renderSVGDirectly($svgCode);
    }
  }
</script>

<div class="preview-section">
  <div class="preview-header">
    <div class="preview-title">
      {#if isIterationMode}
        <div class="preview-mode-indicator">
          <span class="mode-badge-small">Iterating</span>
        </div>
      {/if}
      <h3>Preview</h3>
      <p>{isIterationMode ? 'Live SVG ready for modifications' : 'Your generated SVG will appear here'}</p>
    </div>
    <div class="header-actions">
      {#if $svgCode}
        <button class="btn btn-secondary btn-small" on:click={downloadSVG}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download
        </button>
      {/if}
    </div>
  </div>
  
  <!-- Revision History Navigation -->
  <RevisionHistory />
  
  <div class="preview-container">
    {#if $svgCode && $svgCode.trim()}
      <div class="svg-wrapper">
        <!-- Method 1: Direct DOM manipulation -->
        <div class="svg-content" bind:this={svgContainer}>
          <!-- SVG will be rendered here via DOM manipulation -->
        </div>
        
        <!-- Method 2: Fallback using @html -->
        <div class="svg-content-fallback" style="display: none;">
          {@html $svgCode}
        </div>
      </div>
    {:else}
      <div class="preview-placeholder">
        <div class="placeholder-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21,15 16,10 5,21"/>
          </svg>
        </div>
        <h4>No SVG generated yet</h4>
        <p>Describe what you want to create above and click "Generate SVG"</p>
      </div>
    {/if}
  </div>
</div>

<style>
  .preview-section {
    padding: 1.5rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: var(--surface);
  }

  .preview-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
    flex-shrink: 0;
  }

  .preview-title h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.5rem 0;
    line-height: 1.3;
  }

  .preview-title p {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.4;
  }

  .preview-mode-indicator {
    margin-bottom: 0.5rem;
  }

  .mode-badge-small {
    display: inline-flex;
    align-items: center;
    padding: 0.125rem 0.5rem;
    background-color: var(--success);
    color: white;
    font-size: 0.625rem;
    font-weight: 500;
    border-radius: 9999px;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .preview-container {
    flex: 1;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background-color: var(--surface-elevated);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    min-height: 400px;
    position: relative;
    box-shadow: var(--shadow-sm);
  }

  .svg-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    overflow: hidden;
  }

  .svg-content {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .svg-content :global(svg) {
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    display: block;
  }

  /* Fallback for malformed SVG */
  .svg-content:empty::after {
    content: "SVG rendering failed";
    color: #ef4444;
    font-size: 0.875rem;
    padding: 1rem;
  }

  .preview-placeholder {
    text-align: center;
    color: var(--text-secondary);
    padding: 3rem 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .placeholder-icon {
    margin-bottom: 1.5rem;
    opacity: 0.5;
    color: var(--text-muted);
  }

  .preview-placeholder h4 {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 0.5rem 0;
  }

  .preview-placeholder p {
    font-size: 0.875rem;
    margin: 0;
    line-height: 1.4;
    max-width: 280px;
  }
</style>