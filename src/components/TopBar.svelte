<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { router } from '../lib/router.svelte';
  import Icon from './Icon.svelte';

  let { wide, onMenu }: { wide: boolean; onMenu: () => void } = $props();
  let input = $state<HTMLInputElement>();

  const placeholder = $derived(
    router.view === 'archive' ? 'Search archive' : router.view === 'trash' ? 'Search trash' : 'Search notes',
  );
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  function onKey(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (router.view === 'settings') router.go('notes');
      input?.focus();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<header class:wide>
  <div class="bar" role="search">
    {#if !wide}
      <button class="icon-btn" aria-label="Menu" onclick={onMenu}><Icon name="menu" /></button>
    {:else}
      <span class="lead"><Icon name="search" size={20} /></span>
    {/if}
    <label class="visually-hidden" for="search">{placeholder}</label>
    <input
      id="search"
      bind:this={input}
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      {placeholder}
      bind:value={store.query}
      onfocus={() => router.view === 'settings' && router.go('notes')}
      onkeydown={(e) => e.key === 'Escape' && ((store.query = ''), input?.blur())}
    />
    {#if store.query}
      <button class="icon-btn" aria-label="Clear search" onclick={() => ((store.query = ''), input?.focus())}>
        <Icon name="close" size={20} />
      </button>
    {:else if wide}
      <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
    {/if}
  </div>
</header>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 5;
    padding: calc(12px + env(safe-area-inset-top)) 12px 8px;
    background: var(--bg);
  }
  header.wide {
    padding: 20px 32px 12px;
  }
  .bar {
    height: 52px;
    max-width: 640px;
    margin: 0 auto;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 26px;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 4px;
    transition: border-color 150ms var(--ease-out), box-shadow 150ms var(--ease-out);
  }
  .bar:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
  .lead {
    display: flex;
    padding: 0 6px 0 14px;
    color: var(--text-3);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    background: none;
    padding: 0 6px;
  }
  input:focus-visible {
    outline: none;
  }
  input::placeholder {
    color: var(--text-3);
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
  kbd {
    font-family: inherit;
    font-size: 12px;
    color: var(--text-3);
    border: 1px solid var(--border-strong);
    border-radius: 6px;
    padding: 2px 7px;
    margin-right: 12px;
    white-space: nowrap;
  }
</style>
