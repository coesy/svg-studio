<script>
  import InputSection from './InputSection.svelte';
  import CodeEditor from './CodeEditor.svelte';
  import SvgPreview from './SvgPreview.svelte';
</script>

<main class="main-content">
  <div class="split-pane">
    <div class="left-panel">
      <InputSection />
      <CodeEditor />
    </div>
    
    <div class="right-panel">
      <SvgPreview />
    </div>
  </div>
</main>

<style>
  .main-content {
    flex: 1;
    display: flex;
    overflow: hidden;
    background-color: var(--surface);
    height: calc(100vh - 80px); /* Account for header height */
  }

  .split-pane {
    display: flex;
    width: 100%;
    height: 100%;
    max-width: 1400px;
    margin: 0 auto;
  }

  .left-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--border-light);
    min-width: 0;
    max-width: 50%;
  }

  .right-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: 100%;
  }

  @media (max-width: 1024px) {
    .split-pane {
      flex-direction: column;
    }
    
    .left-panel {
      border-right: none;
      border-bottom: 1px solid var(--border-light);
      flex: none;
    }

    .right-panel {
      flex: 1;
    }
  }
</style>