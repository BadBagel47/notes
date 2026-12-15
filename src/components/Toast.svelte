<script lang="ts">
  import { fly } from 'svelte/transition';
  import { store } from '../lib/store.svelte';
  import { router } from '../lib/router.svelte';

  const lifted = $derived(router.view === 'notes' && !router.noteId);
</script>

<div class="region" class:lifted aria-live="polite">
  {#if store.toast}
    {#key store.toast.id}
      <div class="toast" role="status" in:fly={{ y: 16, duration: 200 }} out:fly={{ y: 16, duration: 150 }}>
        <span>{store.toast.message}</span>
        {#if store.toast.action}
          <button
            onclick={() => {
              store.toast?.action?.();
              store.dismissToast();
            }}>{store.toast.actionLabel}</button
          >
        {/if}
      </div>
    {/key}
  {/if}
</div>

<style>
  .region {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    z-index: 70;
    display: flex;
    justify-content: center;
    pointer-events: none;
  }
  .region.lifted {
    bottom: calc(108px + env(safe-area-inset-bottom));
  }
  @media (min-width: 900px) {
    .region,
    .region.lifted {
      bottom: 24px;
      justify-content: flex-start;
      left: 288px;
    }
  }
  .toast {
    pointer-events: auto;
    min-height: 52px;
    width: min(100%, 440px);
    border-radius: 14px;
    background: var(--toast-bg);
    color: var(--toast-text);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 6px 0 16px;
    font-size: 14px;
    box-shadow: var(--shadow-lg);
  }
  .toast span {
    flex: 1;
  }
  button {
    min-height: 44px;
    padding: 0 14px;
    border-radius: 10px;
    color: var(--toast-action);
    font-weight: 600;
    font-size: 14px;
  }
  button:active {
    background: rgba(127, 127, 127, 0.2);
  }
</style>
