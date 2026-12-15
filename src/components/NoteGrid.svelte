<script lang="ts">
  import { flip } from 'svelte/animate';
  import { scale } from 'svelte/transition';
  import Sortable from 'sortablejs';
  import type { Note } from '../lib/types';
  import NoteCard from './NoteCard.svelte';

  let {
    notes,
    sortable = false,
    onReorder,
  }: { notes: Note[]; sortable?: boolean; onReorder?: (ids: string[]) => void } = $props();

  let width = $state(0);
  let columnEls = $state<HTMLElement[]>([]);

  const columnCount = $derived(width < 600 ? 2 : Math.max(2, Math.floor((width + 12) / (240 + 12))));

  // Cards are placed left to right, row by row, so reading order follows the sort order.
  const columns = $derived.by(() => {
    const cols: Note[][] = Array.from({ length: columnCount }, () => []);
    notes.forEach((note, i) => cols[i % columnCount].push(note));
    return cols;
  });

  $effect(() => {
    if (!sortable) return;
    const els = columnEls.slice(0, columnCount).filter(Boolean);
    const group = `grid-${Math.random()}`;
    const instances = els.map((el) =>
      Sortable.create(el, {
        group,
        animation: 180,
        delay: 250,
        delayOnTouchOnly: true,
        draggable: '.cell',
        ghostClass: 'drag-ghost',
        chosenClass: 'drag-chosen',
        forceFallback: true,
        fallbackClass: 'drag-fallback',
        onEnd(evt) {
          // Read the new reading order from the DOM, then undo Sortable's DOM move and let Svelte re-render.
          const cols = els.map((col) => [...col.querySelectorAll<HTMLElement>(':scope > .cell')].map((c) => c.dataset.id!));
          const ids: string[] = [];
          const rows = Math.max(...cols.map((c) => c.length));
          for (let r = 0; r < rows; r++) for (const col of cols) if (col[r]) ids.push(col[r]);
          const { item, from, to, oldIndex = 0, newIndex = 0 } = evt;
          const shift = from === to && oldIndex > newIndex ? 1 : 0;
          from.insertBefore(item, from.children[oldIndex + shift] ?? null);
          onReorder?.(ids);
        },
      }),
    );
    return () => instances.forEach((s) => s.destroy());
  });
</script>

<div class="grid" bind:clientWidth={width} style:--cols={columnCount}>
  {#each columns as column, c (c)}
    <div class="column" bind:this={columnEls[c]}>
      {#each column as note (note.id)}
        <div class="cell" data-id={note.id} animate:flip={{ duration: 220 }} in:scale={{ start: 0.96, duration: 200 }}>
          <NoteCard {note} draggable={sortable} />
        </div>
      {/each}
    </div>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    gap: 10px;
    align-items: start;
  }
  .column {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 40px;
  }
  :global(.drag-ghost) {
    opacity: 0.35;
  }
  :global(.drag-fallback) {
    opacity: 0.95 !important;
    transform: rotate(1.5deg);
    box-shadow: var(--shadow-lg);
    border-radius: var(--radius);
  }
</style>
