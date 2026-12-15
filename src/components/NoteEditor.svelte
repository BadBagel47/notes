<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import type { Editor } from '@tiptap/core';
  import { store } from '../lib/store.svelte';
  import { router } from '../lib/router.svelte';
  import { itemsToMarkdown, markdownToItems } from '../lib/convert';
  import { sortItems } from '../lib/sort';
  import { NOTE_COLORS, type Note } from '../lib/types';
  import Icon from './Icon.svelte';
  import Menu from './Menu.svelte';
  import ChecklistEditor from './ChecklistEditor.svelte';
  import FormatBar from './FormatBar.svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';

  let { note, wide }: { note: Note; wide: boolean } = $props();

  // The editor is re-created for each note, so these are read once.
  const id = untrack(() => note.id);
  const isNew = untrack(() => store.isEmpty(note));
  const inTrash = $derived(note.trashedAt !== null);
  const readonly = $derived(inTrash);

  let editor = $state<Editor | null>(null);
  let editorFocused = $state(false);
  let editorVersion = $state(0);
  let linkOpen = $state(false);
  let colorsOpen = $state(false);
  let confirmDelete = $state(false);
  // Changing between text and checklist rebuilds the body editor.
  let bodyKey = $state(0);
  let dialog = $state<HTMLElement>();

  const formatting = $derived(!wide && note.kind === 'text' && !readonly && (editorFocused || linkOpen));
  const previous = document.activeElement as HTMLElement | null;

  const edited = $derived.by(() => {
    const d = new Date(note.updatedAt);
    const sameDay = d.toDateString() === new Date().toDateString();
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return sameDay ? `Edited ${time}` : `Edited ${d.toLocaleDateString([], { day: 'numeric', month: 'short' })}`;
  });

  onMount(() => {
    if (!isNew) dialog?.focus();
  });

  onDestroy(() => {
    store.flush(id);
    store.discardIfEmpty(id);
    previous?.focus?.();
  });

  function close() {
    router.closeNote();
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && !confirmDelete) {
      if (colorsOpen) colorsOpen = false;
      else close();
    }
  }

  function convert() {
    if (note.kind === 'text') {
      store.edit(id, { kind: 'list', items: markdownToItems(note.body), body: '' });
    } else {
      store.edit(id, { kind: 'text', body: itemsToMarkdown(note.items), items: [] });
    }
    bodyKey++;
  }

  function archiveToggle() {
    if (note.archived) store.unarchive(id);
    else store.archive(id);
    close();
  }

  type MoreAction = 'copy' | 'delete';
  function onMore(action: MoreAction) {
    if (action === 'copy') {
      const copy = store.duplicate(id);
      if (copy) router.openNote(copy.id);
    } else {
      store.trash(id);
      close();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" class:wide role="presentation" onclick={close} transition:fade={{ duration: 200 }}></div>

<div
  class="editor"
  class:wide
  style:--note-bg={`var(--note-${note.color})`}
  role="dialog"
  aria-modal="true"
  aria-label={note.title || (note.kind === 'list' ? 'Checklist' : 'Note')}
  tabindex="-1"
  bind:this={dialog}
  in:fly|global={wide ? { y: 0, duration: 0 } : { y: 24, duration: 250, opacity: 0 }}
  out:fade|global={{ duration: 150 }}
>
  <div class="inner" in:scale|global={wide ? { start: 0.96, duration: 200 } : { start: 1, duration: 0 }}>
    <header>
      <button class="icon-btn" aria-label={wide ? 'Close' : 'Back'} onclick={close}>
        <Icon name={wide ? 'close' : 'back'} />
      </button>
      <span class="spacer"></span>
      {#if inTrash}
        <button class="btn btn-quiet" onclick={() => (store.restore(id), close())}>
          <Icon name="restore" size={20} /> Restore
        </button>
        <button class="btn btn-danger" onclick={() => (confirmDelete = true)}>Delete forever</button>
      {:else}
        {#if note.kind === 'list'}
          <button class="icon-btn" aria-label="Sort items A to Ö" title="Sort items A–Ö" onclick={() => store.edit(id, { items: sortItems($state.snapshot(note.items)) })}>
            <Icon name="sortAz" />
          </button>
        {/if}
        {#if !note.archived}
          <button class="icon-btn" aria-label={note.pinned ? 'Unpin' : 'Pin'} aria-pressed={note.pinned} onclick={() => store.togglePin(id)}>
            <Icon name={note.pinned ? 'pinFilled' : 'pin'} />
          </button>
        {/if}
        <button class="icon-btn" aria-label={note.archived ? 'Unarchive' : 'Archive'} onclick={archiveToggle}>
          <Icon name={note.archived ? 'unarchive' : 'archive'} />
        </button>
      {/if}
    </header>

    <div class="scroll">
      <label class="visually-hidden" for="note-title">Title</label>
      <input
        id="note-title"
        class="title"
        placeholder="Title"
        value={note.title}
        readonly={readonly}
        autocomplete="off"
        enterkeyhint="next"
        oninput={(e) => store.edit(id, { title: e.currentTarget.value })}
        onkeydown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (note.kind === 'text') editor?.commands.focus('start');
            else dialog?.querySelector<HTMLTextAreaElement>('.checklist textarea')?.focus();
          }
        }}
      />
      {#key bodyKey}
        {#if note.kind === 'text'}
          {#await import('./RichEditor.svelte') then { default: RichEditor }}
          <RichEditor
            content={note.body}
            {readonly}
            autofocus={isNew || bodyKey > 0}
            floatingMenu={wide}
            onChange={(body) => store.edit(id, { body })}
            bind:editor
            bind:focused={editorFocused}
            bind:version={editorVersion}
            bind:linkOpen
          />
          {/await}
        {:else}
          <ChecklistEditor items={note.items} {readonly} autofocus={isNew || bodyKey > 0} onChange={(items) => store.edit(id, { items })} />
        {/if}
      {/key}
    </div>

    {#if formatting && editor}
      <div class="footer format">
        <FormatBar {editor} version={editorVersion} bind:linkOpen />
      </div>
    {:else if !inTrash}
      {#if colorsOpen}
        <div class="colors" role="radiogroup" aria-label="Note colour" transition:fly={{ y: 8, duration: 150 }}>
          {#each NOTE_COLORS as color (color.id)}
            <button
              role="radio"
              class="swatch"
              style:--swatch={`var(--note-${color.id})`}
              aria-checked={note.color === color.id}
              aria-label={color.label}
              title={color.label}
              onclick={() => store.setColor(id, color.id)}
            >
              {#if note.color === color.id}<Icon name="check" size={18} />{/if}
            </button>
          {/each}
        </div>
      {/if}
      <footer class="footer">
        <button class="icon-btn" aria-label="Note colour" aria-expanded={colorsOpen} onclick={() => (colorsOpen = !colorsOpen)}>
          <Icon name="palette" />
        </button>
        <button
          class="icon-btn"
          aria-label={note.kind === 'text' ? 'Change to checklist' : 'Change to text note'}
          title={note.kind === 'text' ? 'Change to checklist' : 'Change to text note'}
          onclick={convert}
        >
          <Icon name={note.kind === 'text' ? 'checklist' : 'note'} />
        </button>
        {#if wide && note.kind === 'text'}
          <span class="tip">Select text to format it</span>
        {/if}
        <span class="edited tabular">{isNew && store.isEmpty(note) ? '' : edited}</span>
        <Menu
          label="More"
          align="end"
          placement="above"
          options={[
            { id: 'copy' as const, label: 'Make a copy' },
            { id: 'delete' as const, label: 'Delete', danger: true },
          ]}
          onSelect={onMore}
        >
          {#snippet trigger()}<Icon name="more" />{/snippet}
        </Menu>
      </footer>
    {:else}
      <footer class="footer trash-note">In trash. Restore the note to edit it.</footer>
    {/if}
  </div>
</div>

{#if confirmDelete}
  <ConfirmDialog
    title="Delete forever?"
    message="This note will be deleted permanently. This can’t be undone."
    confirmLabel="Delete forever"
    onConfirm={() => {
      confirmDelete = false;
      store.deleteForever(id);
      close();
    }}
    onCancel={() => (confirmDelete = false)}
  />
{/if}

<style>
  .scrim {
    position: fixed;
    inset: 0;
    background: var(--scrim);
    z-index: 50;
    display: none;
  }
  .scrim.wide {
    display: block;
  }
  .editor {
    position: fixed;
    inset: 0;
    z-index: 51;
    display: flex;
    outline: none;
  }
  .editor.wide {
    inset: auto;
    left: 50%;
    top: 8vh;
    translate: -50% 0;
    width: min(640px, calc(100vw - 48px));
    max-height: 84vh;
    max-height: 84dvh;
  }
  .inner {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    min-height: 0;
    background: var(--note-bg);
    transition: background-color 200ms var(--ease-out);
    padding-top: env(safe-area-inset-top);
  }
  .wide .inner {
    border-radius: 18px;
    box-shadow: var(--shadow-lg);
    border: 1px solid var(--note-border);
    padding-top: 0;
    overflow: hidden;
  }
  header {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 56px;
    padding: 6px max(8px, env(safe-area-inset-right)) 0 max(6px, env(safe-area-inset-left));
  }
  .spacer {
    flex: 1;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px max(20px, env(safe-area-inset-right)) 24px max(20px, env(safe-area-inset-left));
  }
  .title {
    width: 100%;
    border: 0;
    background: none;
    padding: 4px 0 12px;
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .title:focus-visible {
    outline: none;
  }
  .title::placeholder {
    color: var(--text-3);
  }
  .footer {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 56px;
    padding: 0 max(8px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(8px, env(safe-area-inset-left));
    border-top: 1px solid var(--note-border);
  }
  .footer.format {
    padding-left: 0;
    padding-right: 0;
    overflow: hidden;
  }
  .footer.format :global(.bar) {
    flex: 1;
  }
  .tip {
    font-size: 12.5px;
    color: var(--text-3);
    margin-left: 6px;
  }
  .edited {
    flex: 1;
    text-align: right;
    font-size: 12.5px;
    color: var(--text-2);
    padding-right: 4px;
  }
  .trash-note {
    justify-content: center;
    font-size: 13px;
    color: var(--text-3);
  }
  .colors {
    display: flex;
    gap: 10px;
    padding: 10px 16px;
    border-top: 1px solid var(--note-border);
  }
  .swatch {
    width: 40px;
    height: 40px;
    border-radius: 20px;
    background: var(--swatch);
    border: 2px solid var(--border-strong);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text);
    transition: transform 150ms var(--ease-out);
  }
  .swatch:active {
    transform: scale(0.92);
  }
  .swatch[aria-checked='true'] {
    border-color: var(--accent);
  }
</style>
