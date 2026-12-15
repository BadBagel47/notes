<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import { onMount } from 'svelte';
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import type { View } from '../lib/types';
  import type { IconName } from '../lib/icons';
  import Icon from './Icon.svelte';

  let { drawer = false, onClose }: { drawer?: boolean; onClose?: () => void } = $props();

  const items: { view: View; label: string; icon: IconName }[] = [
    { view: 'notes', label: 'Notes', icon: 'note' },
    { view: 'archive', label: 'Archive', icon: 'archive' },
    { view: 'trash', label: 'Trash', icon: 'trash' },
    { view: 'settings', label: 'Settings', icon: 'settings' },
  ];

  const trashCount = $derived(store.inView('trash').length);
  let panel = $state<HTMLElement>();

  onMount(() => {
    if (drawer) panel?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
  });

  function onKey(e: KeyboardEvent) {
    if (drawer && e.key === 'Escape') onClose?.();
  }
</script>

<svelte:window onkeydown={onKey} />

{#snippet content()}
  <div class="brand">
    <span class="logo"><Icon name="note" size={17} /></span>
    Notes
  </div>
  <ul>
    {#each items as item (item.view)}
      <li>
        <a
          href={`#/${item.view}`}
          class="nav-item"
          aria-current={router.view === item.view ? 'page' : undefined}
          onclick={() => onClose?.()}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {#if item.view === 'trash' && trashCount}
            <span class="count tabular">{trashCount}</span>
          {/if}
        </a>
      </li>
    {/each}
  </ul>
  <p class="status">
    <Icon name="device" size={16} />
    <span><b>Stored on this device</b><br />Sync and encryption are coming next.</span>
  </p>
{/snippet}

{#if drawer}
  <div class="scrim" role="presentation" transition:fade={{ duration: 200 }} onclick={onClose}></div>
  <nav
    class="panel drawer"
    aria-label="Main"
    bind:this={panel}
    in:fly={{ x: -300, duration: 250, opacity: 1 }}
    out:fly={{ x: -300, duration: 180, opacity: 1 }}
  >
    {@render content()}
  </nav>
{:else}
  <nav class="panel" aria-label="Main">
    {@render content()}
  </nav>
{/if}

<style>
  .panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 20px 12px calc(20px + env(safe-area-inset-bottom));
  }
  .drawer {
    position: fixed;
    inset: 0 auto 0 0;
    width: min(300px, 84vw);
    background: var(--surface-2);
    z-index: 40;
    box-shadow: var(--shadow-lg);
    padding-top: calc(20px + env(safe-area-inset-top));
  }
  .scrim {
    position: fixed;
    inset: 0;
    background: var(--scrim);
    z-index: 39;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 14px 18px;
    font-size: 17px;
    font-weight: 700;
  }
  .logo {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: var(--accent);
    color: var(--on-accent);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 46px;
    padding: 0 14px;
    border-radius: 12px;
    font-size: 15px;
    color: var(--text-2);
    text-decoration: none;
    transition: background-color 150ms var(--ease-out);
  }
  .nav-item:active {
    background: var(--surface-press);
  }
  .nav-item[aria-current='page'] {
    background: var(--accent-soft);
    color: var(--accent-text);
    font-weight: 600;
  }
  .count {
    margin-left: auto;
    font-size: 12px;
    color: var(--text-3);
  }
  .status {
    margin: auto 0 0;
    padding: 14px;
    border-radius: 12px;
    background: var(--surface-hover);
    color: var(--text-2);
    font-size: 12.5px;
    line-height: 1.45;
    display: flex;
    gap: 9px;
  }
  .status :global(svg) {
    margin-top: 1px;
  }
  .status b {
    font-weight: 600;
    color: var(--text);
  }
  @media (hover: hover) {
    .nav-item:not([aria-current='page']):hover {
      background: var(--surface-hover);
    }
  }
</style>
