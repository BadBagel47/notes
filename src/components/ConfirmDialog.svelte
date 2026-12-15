<script lang="ts">
  import { onMount } from 'svelte';
  import { fade, scale } from 'svelte/transition';

  let {
    title,
    message,
    confirmLabel,
    onConfirm,
    onCancel,
  }: { title: string; message: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void } = $props();

  let cancelBtn = $state<HTMLButtonElement>();
  const previous = document.activeElement as HTMLElement | null;

  onMount(() => {
    cancelBtn?.focus();
    return () => previous?.focus?.();
  });

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onCancel();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" role="presentation" onclick={onCancel} transition:fade={{ duration: 150 }}></div>
<div
  class="dialog"
  role="alertdialog"
  aria-modal="true"
  aria-labelledby="confirm-title"
  aria-describedby="confirm-message"
  transition:scale={{ start: 0.95, duration: 180 }}
>
  <h2 id="confirm-title">{title}</h2>
  <p id="confirm-message">{message}</p>
  <div class="actions">
    <button class="btn btn-quiet" bind:this={cancelBtn} onclick={onCancel}>Cancel</button>
    <button class="btn btn-danger" onclick={onConfirm}>{confirmLabel}</button>
  </div>
</div>

<style>
  .scrim {
    position: fixed;
    inset: 0;
    background: var(--scrim);
    z-index: 60;
  }
  .dialog {
    position: fixed;
    z-index: 61;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    width: min(380px, calc(100vw - 32px));
    background: var(--surface);
    border-radius: 20px;
    padding: 22px 20px 14px;
    box-shadow: var(--shadow-lg);
  }
  h2 {
    margin: 0 0 8px;
    font-size: 18px;
    font-weight: 600;
  }
  p {
    margin: 0 0 18px;
    color: var(--text-2);
    font-size: 15px;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 4px;
  }
</style>
