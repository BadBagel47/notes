<script lang="ts">
  import { store } from '../lib/store.svelte';
  import { matches } from '../lib/search';
  import { sortNotes } from '../lib/sort';
  import { SORT_LABELS, TRASH_DAYS, type NoteKind, type SortMode, type View } from '../lib/types';
  import NoteGrid from './NoteGrid.svelte';
  import Menu from './Menu.svelte';
  import Icon from './Icon.svelte';
  import ConfirmDialog from './ConfirmDialog.svelte';

  let { view, wide, onNew }: { view: Exclude<View, 'settings'>; wide: boolean; onNew: (kind: NoteKind) => void } = $props();

  let confirmEmpty = $state(false);

  const searching = $derived(store.query.trim().length > 0);
  const visible = $derived(
    sortNotes(
      store.inView(view).filter((n) => !store.isEmpty(n) && matches(n, store.query)),
      store.settings.sort,
    ),
  );
  const pinned = $derived(view === 'notes' ? visible.filter((n) => n.pinned) : []);
  const others = $derived(view === 'notes' ? visible.filter((n) => !n.pinned) : visible);
  const manual = $derived(store.settings.sort === 'manual' && !searching && view !== 'trash');

  const sortOptions = (Object.keys(SORT_LABELS) as SortMode[]).map((id) => ({ id, label: SORT_LABELS[id] }));

  const empty = $derived.by(() => {
    if (searching) return { icon: 'search' as const, text: 'No matching notes' };
    if (view === 'archive') return { icon: 'archive' as const, text: 'Archived notes appear here' };
    if (view === 'trash') return { icon: 'trash' as const, text: 'No notes in trash' };
    return { icon: 'note' as const, text: 'Notes you add appear here' };
  });
</script>

{#if view === 'notes' && wide}
  <div class="composer">
    <button class="composer-text" onclick={() => onNew('text')}>Take a note…</button>
    <button class="icon-btn" aria-label="New checklist" onclick={() => onNew('list')}>
      <Icon name="checklist" />
    </button>
  </div>
{/if}

<div class="wrap">
  {#if view === 'trash'}
    <div class="trash-info">
      <p>Notes in trash are deleted after {TRASH_DAYS}&nbsp;days.</p>
      {#if visible.length && !searching}
        <button class="btn btn-quiet" onclick={() => (confirmEmpty = true)}>Empty trash</button>
      {/if}
    </div>
  {/if}

  {#if store.loaded && visible.length === 0}
    <div class="empty">
      <Icon name={empty.icon} size={56} />
      <p>{empty.text}</p>
    </div>
  {:else if store.loaded}
    <div class="section-head">
      <h2 class="label">{pinned.length ? 'Pinned' : view === 'notes' ? 'Notes' : view === 'archive' ? 'Archive' : 'Trash'}</h2>
      <Menu
        label={`Sort notes: ${SORT_LABELS[store.settings.sort]}`}
        options={sortOptions}
        selected={store.settings.sort}
        onSelect={(sort) => store.saveSettings({ sort })}
        triggerClass="sort-btn"
      >
        {#snippet trigger()}
          <Icon name="sort" size={17} />
          <span>{SORT_LABELS[store.settings.sort]}</span>
        {/snippet}
      </Menu>
    </div>

    {#if pinned.length}
      <NoteGrid notes={pinned} sortable={manual} onReorder={(ids) => store.reorder(ids)} />
      {#if others.length}
        <h2 class="label others">Others</h2>
      {/if}
    {/if}
    {#if others.length}
      <NoteGrid notes={others} sortable={manual} onReorder={(ids) => store.reorder(ids)} />
    {/if}
    {#if manual}
      <p class="hint">{wide ? 'Drag notes to reorder them.' : 'Touch and hold a note to move it.'}</p>
    {/if}
  {/if}
</div>

{#if confirmEmpty}
  <ConfirmDialog
    title="Empty trash?"
    message="All notes in trash will be deleted permanently. This can’t be undone."
    confirmLabel="Empty trash"
    onConfirm={() => {
      confirmEmpty = false;
      store.emptyTrash();
    }}
    onCancel={() => (confirmEmpty = false)}
  />
{/if}

<style>
  .wrap {
    max-width: 1200px;
    margin: 0 auto;
  }
  .composer {
    max-width: 640px;
    margin: 8px auto 28px;
    height: 54px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    box-shadow: var(--shadow);
    display: flex;
    align-items: center;
    padding: 0 6px 0 0;
  }
  .composer-text {
    flex: 1;
    height: 100%;
    text-align: left;
    padding: 0 18px;
    color: var(--text-3);
    font-size: 15px;
    border-radius: 14px 0 0 14px;
  }
  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 4px 0 8px;
  }
  .label {
    margin: 0;
    padding: 0 4px;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-3);
  }
  .label.others {
    margin: 24px 0 10px;
  }
  .section-head :global(.sort-btn) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-2);
    transition: background-color 150ms var(--ease-out);
  }
  .section-head :global(.sort-btn:active) {
    background: var(--surface-press);
  }
  .trash-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    margin: 4px 0 12px;
    padding: 4px 4px 4px 16px;
    border-radius: 12px;
    background: var(--surface-hover);
    font-size: 14px;
    color: var(--text-2);
  }
  .trash-info p {
    margin: 0;
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 96px 16px;
    color: var(--text-3);
    animation: fade-in 250ms var(--ease-out);
  }
  .empty :global(svg) {
    opacity: 0.5;
  }
  .empty p {
    margin: 0;
    font-size: 16px;
  }
  .hint {
    margin: 16px 0 0;
    text-align: center;
    font-size: 13px;
    color: var(--text-3);
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  @media (hover: hover) {
    .composer-text:hover {
      color: var(--text-2);
    }
    .section-head :global(.sort-btn:hover) {
      background: var(--surface-hover);
    }
  }
</style>
