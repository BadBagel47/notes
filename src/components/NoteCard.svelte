<script lang="ts">
  import { router } from '../lib/router.svelte';
  import { store } from '../lib/store.svelte';
  import { latestLinks, linkLabel } from '../lib/links';
  import { renderMarkdown } from '../lib/markdown';
  import type { Note } from '../lib/types';
  import Icon from './Icon.svelte';

  let { note, draggable = false }: { note: Note; draggable?: boolean } = $props();

  const MAX_ITEMS = 8;
  const openItems = $derived(note.items.filter((i) => !i.checked && i.text.trim()));
  const checkedCount = $derived(note.items.filter((i) => i.checked && i.text.trim()).length);
  const shownItems = $derived(openItems.slice(0, MAX_ITEMS));
  const hiddenOpen = $derived(openItems.length - shownItems.length);
  const links = $derived(latestLinks(note.links));
  const moreLinks = $derived(note.links.length - links.length);
  const bodyHtml = $derived(note.kind === 'text' && note.body.trim() ? renderMarkdown(note.body) : '');
  const label = $derived(note.title.trim() || (note.kind === 'list' ? 'Checklist' : 'Note'));
  const inTrash = $derived(note.trashedAt !== null);

  // Fade out the bottom of long text only when it is actually cut off.
  function clipped(node: HTMLElement, _html: string) {
    const check = () => node.classList.toggle('clipped', node.scrollHeight > node.clientHeight + 1);
    const observer = new ResizeObserver(check);
    observer.observe(node);
    check();
    return { update: check, destroy: () => observer.disconnect() };
  }
</script>

<article class="card" class:draggable style:--note-bg={`var(--note-${note.color})`}>
  <button class="open" aria-label={`Open ${label}`} onclick={() => router.openNote(note.id)}></button>

  {#if !inTrash && !note.archived}
    <button
      class="pin icon-btn"
      class:on={note.pinned}
      aria-label={note.pinned ? 'Unpin' : 'Pin'}
      aria-pressed={note.pinned}
      onclick={() => store.togglePin(note.id)}
    >
      <Icon name={note.pinned ? 'pinFilled' : 'pin'} size={19} />
    </button>
  {/if}

  {#if note.title.trim()}
    <h3>{note.title}</h3>
  {/if}

  {#if note.kind === 'text'}
    {#if bodyHtml}
      <div class="body" use:clipped={bodyHtml}>{@html bodyHtml}</div>
    {/if}
  {:else}
    <ul class="items">
      {#each shownItems as item (item.id)}
        <li><span class="box" aria-hidden="true"></span><span>{item.text}</span></li>
      {/each}
    </ul>
    {#if hiddenOpen > 0 || checkedCount > 0}
      <p class="more tabular">
        {#if hiddenOpen > 0}+&nbsp;{hiddenOpen} more{/if}{#if hiddenOpen > 0 && checkedCount > 0}<span aria-hidden="true"> · </span>{/if}{#if checkedCount > 0}{checkedCount}&nbsp;checked{/if}
      </p>
    {/if}
  {/if}

  {#if links.length}
    <ul class="links">
      {#each links as link (link.url)}
        <li>
          <a href={link.url} target="_blank" rel="noopener noreferrer">
            <Icon name="link" size={14} />
            <span>{linkLabel(link.url)}</span>
          </a>
        </li>
      {/each}
    </ul>
    {#if moreLinks > 0}
      <p class="more tabular">+&nbsp;{moreLinks} more {moreLinks === 1 ? 'link' : 'links'}</p>
    {/if}
  {/if}
</article>

<style>
  .card {
    position: relative;
    background: var(--note-bg);
    border: 1px solid var(--note-border);
    border-radius: var(--radius);
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 56px;
    transition: box-shadow 150ms var(--ease-out), transform 150ms var(--ease-out), background-color 200ms var(--ease-out);
    hyphens: auto;
    -webkit-hyphens: auto;
  }
  .card:has(.open:active) {
    transform: scale(0.985);
  }
  .card.draggable {
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
  }
  /* The whole card opens the note; links and the pin button sit above it. */
  .open {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    z-index: 0;
  }
  .card > :not(.open) {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }
  .card > .pin,
  .links a {
    pointer-events: auto;
  }
  .pin {
    position: absolute !important;
    top: 4px;
    right: 4px;
    opacity: 0;
    transition: opacity 150ms var(--ease-out);
  }
  .pin.on,
  .card:focus-within .pin {
    opacity: 1;
  }
  .pin.on {
    color: var(--text-2);
  }
  h3 {
    margin: 0;
    padding-right: 28px;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
  }
  .body {
    font-size: 14px;
    line-height: 1.45;
    color: var(--text-2);
    max-height: 300px;
    overflow: hidden;
  }
  .body:global(.clipped) {
    mask-image: linear-gradient(to bottom, #000 calc(100% - 40px), transparent);
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 40px), transparent);
  }
  .body :global(> :first-child) {
    margin-top: 0;
  }
  .body :global(> :last-child) {
    margin-bottom: 0;
  }
  .body :global(p),
  .body :global(ul),
  .body :global(ol),
  .body :global(blockquote) {
    margin: 0 0 6px;
  }
  .body :global(h1) {
    font-size: 17px;
    margin: 0 0 4px;
    color: var(--text);
  }
  .body :global(h2) {
    font-size: 15px;
    margin: 0 0 4px;
    color: var(--text);
  }
  .body :global(ul),
  .body :global(ol) {
    padding-left: 20px;
  }
  .body :global(li:has(> .md-check)),
  .body :global(li:has(> p > .md-check)) {
    list-style: none;
    margin-left: -20px;
  }
  .body :global(.md-check) {
    display: inline-block;
    width: 13px;
    height: 13px;
    border: 1.6px solid var(--text-3);
    border-radius: 3px;
    margin-right: 7px;
    vertical-align: -0.1em;
  }
  .body :global(.md-check.is-checked) {
    background: var(--accent);
    border-color: var(--accent);
  }
  .body :global(blockquote) {
    border-left: 3px solid var(--border-strong);
    padding-left: 10px;
    color: var(--text-3);
  }
  .body :global(a) {
    pointer-events: auto;
  }
  .items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .items li {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 14px;
    color: var(--text);
  }
  .box {
    width: 15px;
    height: 15px;
    margin-top: 2.5px;
    border: 1.6px solid var(--text-3);
    border-radius: 4px;
    flex: none;
  }
  .more {
    margin: 0;
    font-size: 12.5px;
    color: var(--text-3);
  }
  .links {
    list-style: none;
    margin: 2px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }
  .links a {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    font-size: 13px;
    font-weight: 500;
    color: var(--accent-text);
    text-decoration: none;
  }
  .links a span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (hover: hover) {
    .card:hover {
      box-shadow: var(--shadow);
    }
    .card:hover .pin {
      opacity: 1;
    }
    .links a:hover span {
      text-decoration: underline;
    }
  }
  @media (hover: none) {
    .pin:not(.on) {
      display: none;
    }
  }
</style>
