<script lang="ts" generics="T extends string">
  import { scale } from 'svelte/transition';
  import { tick } from 'svelte';
  import type { Snippet } from 'svelte';

  interface Option {
    id: T;
    label: string;
    danger?: boolean;
  }

  let {
    options,
    selected,
    onSelect,
    label,
    trigger,
    triggerClass = 'icon-btn',
    align = 'end',
    placement = 'below',
  }: {
    options: Option[];
    /** Set for a choice menu (radio items); leave out for an action menu. */
    selected?: T;
    onSelect: (id: T) => void;
    label: string;
    trigger: Snippet;
    triggerClass?: string;
    align?: 'start' | 'end';
    placement?: 'below' | 'above';
  } = $props();

  let open = $state(false);
  let root = $state<HTMLElement>();
  let list = $state<HTMLElement>();
  let button = $state<HTMLButtonElement>();

  async function toggle() {
    open = !open;
    if (open) {
      await tick();
      const items = list?.querySelectorAll<HTMLElement>('[role^="menuitem"]');
      const current = list?.querySelector<HTMLElement>('[aria-checked="true"]');
      (current ?? items?.[0])?.focus();
    }
  }

  function close(refocus = true) {
    open = false;
    if (refocus) button?.focus();
  }

  function choose(id: T) {
    close();
    onSelect(id);
  }

  function onKeydown(e: KeyboardEvent) {
    if (!open) return;
    const items = [...(list?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Tab') {
      close(false);
    }
  }

  function onWindowPointer(e: PointerEvent) {
    if (open && root && !root.contains(e.target as Node)) close(false);
  }
</script>

<svelte:window onpointerdown={onWindowPointer} />

<div class="menu-root" bind:this={root} onkeydown={onKeydown} role="presentation">
  <button
    bind:this={button}
    class={triggerClass}
    aria-label={label}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={toggle}
  >
    {@render trigger()}
  </button>
  {#if open}
    <div
      class="menu {align} {placement}"
      role="menu"
      aria-label={label}
      bind:this={list}
      transition:scale={{ start: 0.95, duration: 150, opacity: 0 }}
    >
      {#each options as option (option.id)}
        <button
          role={selected === undefined ? 'menuitem' : 'menuitemradio'}
          aria-checked={selected === undefined ? undefined : selected === option.id}
          class:danger={option.danger}
          tabindex="-1"
          onclick={() => choose(option.id)}
        >
          <span>{option.label}</span>
          {#if selected === option.id}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .menu-root {
    position: relative;
    display: inline-flex;
  }
  .menu {
    position: absolute;
    z-index: 30;
    min-width: 200px;
    padding: 6px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
  }
  .below {
    top: calc(100% + 4px);
    transform-origin: top;
  }
  .above {
    bottom: calc(100% + 4px);
    transform-origin: bottom;
  }
  .end {
    right: 0;
  }
  .start {
    left: 0;
  }
  .menu button {
    min-height: 44px;
    padding: 0 12px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    text-align: left;
    font-size: 15px;
    color: var(--text);
    white-space: nowrap;
  }
  .menu button[aria-checked='true'] {
    color: var(--accent-text);
    font-weight: 600;
  }
  .menu button.danger {
    color: var(--danger);
  }
  .menu button:active {
    background: var(--surface-press);
  }
  .menu button:focus-visible {
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .menu button:hover {
      background: var(--surface-hover);
    }
  }
</style>
