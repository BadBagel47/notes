<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { slide } from 'svelte/transition';
  import Sortable from 'sortablejs';
  import { newId, splitPastedLines } from '../lib/convert';
  import type { ChecklistItem } from '../lib/types';
  import Icon from './Icon.svelte';

  let {
    items,
    readonly = false,
    autofocus = false,
    onChange,
  }: { items: ChecklistItem[]; readonly?: boolean; autofocus?: boolean; onChange: (items: ChecklistItem[]) => void } =
    $props();

  let showChecked = $state(true);
  let openList = $state<HTMLElement>();
  let root = $state<HTMLElement>();

  const open = $derived(items.filter((i) => !i.checked));
  const done = $derived(items.filter((i) => i.checked));

  function plain(): ChecklistItem[] {
    return items.map((i) => ({ ...i }));
  }

  async function focusItem(id: string, at: 'start' | 'end' | number = 'end') {
    await tick();
    const field = root?.querySelector<HTMLTextAreaElement>(`[data-item="${id}"] textarea`);
    if (!field) return;
    field.focus();
    const pos = at === 'start' ? 0 : at === 'end' ? field.value.length : at;
    field.setSelectionRange(pos, pos);
  }

  function setText(id: string, text: string) {
    onChange(plain().map((i) => (i.id === id ? { ...i, text } : i)));
  }

  function toggle(id: string) {
    onChange(plain().map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)));
  }

  function remove(id: string) {
    const list = plain();
    const index = list.findIndex((i) => i.id === id);
    const prev = list.slice(0, index).reverse().find((i) => i.checked === list[index].checked);
    onChange(list.filter((i) => i.id !== id));
    if (prev) focusItem(prev.id);
  }

  function insertAfter(id: string | null, texts: string[], focusAt: 'start' | 'end' = 'end') {
    const list = plain();
    const created = texts.map((text) => ({ id: newId(), text, checked: false }));
    const index = id ? list.findIndex((i) => i.id === id) : -1;
    // New items go after the given item, or at the end of the unchecked items.
    const at = index >= 0 ? index + 1 : list.filter((i) => !i.checked).length === list.length ? list.length : list.findIndex((i) => i.checked);
    list.splice(at, 0, ...created);
    onChange(list);
    const last = created[created.length - 1];
    if (last) focusItem(last.id, focusAt);
  }

  function onKeydown(e: KeyboardEvent, item: ChecklistItem) {
    const field = e.currentTarget as HTMLTextAreaElement;
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      // Split the item at the cursor, like pressing Enter in a list.
      const before = field.value.slice(0, field.selectionStart);
      const after = field.value.slice(field.selectionEnd);
      const list = plain().map((i) => (i.id === item.id ? { ...i, text: before } : i));
      const created = { id: newId(), text: after, checked: item.checked };
      list.splice(list.findIndex((i) => i.id === item.id) + 1, 0, created);
      onChange(list);
      focusItem(created.id, 'start');
    } else if (e.key === 'Backspace' && field.selectionStart === 0 && field.selectionEnd === 0 && !field.value) {
      e.preventDefault();
      remove(item.id);
    }
  }

  function onPaste(e: ClipboardEvent, item: ChecklistItem) {
    const text = e.clipboardData?.getData('text/plain') ?? '';
    const lines = splitPastedLines(text);
    if (lines.length < 2) return;
    e.preventDefault();
    const field = e.currentTarget as HTMLTextAreaElement;
    const merged = field.value.slice(0, field.selectionStart) + lines[0] + field.value.slice(field.selectionEnd);
    const list = plain().map((i) => (i.id === item.id ? { ...i, text: merged } : i));
    const created = lines.slice(1).map((t) => ({ id: newId(), text: t, checked: false }));
    list.splice(list.findIndex((i) => i.id === item.id) + 1, 0, ...created);
    onChange(list);
    focusItem(created[created.length - 1].id);
  }

  // Grow each text field with its text, so long items wrap instead of scrolling.
  function autosize(node: HTMLTextAreaElement) {
    const resize = () => {
      node.style.height = 'auto';
      node.style.height = `${node.scrollHeight}px`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    node.addEventListener('input', resize);
    return {
      update: resize,
      destroy() {
        observer.disconnect();
        node.removeEventListener('input', resize);
      },
    };
  }

  $effect(() => {
    if (!openList || readonly) return;
    const sortable = Sortable.create(openList, {
      handle: '.grip',
      animation: 160,
      draggable: '.item',
      ghostClass: 'drag-ghost',
      onEnd(evt) {
        const { oldIndex, newIndex, item, from } = evt;
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return;
        // Undo Sortable's DOM move and apply the new order through state instead.
        from.insertBefore(item, from.children[oldIndex + (oldIndex > newIndex ? 1 : 0)] ?? null);
        const reordered = open.map((i) => ({ ...i }));
        const [moved] = reordered.splice(oldIndex, 1);
        reordered.splice(newIndex, 0, moved);
        onChange([...reordered, ...done.map((i) => ({ ...i }))]);
      },
    });
    return () => sortable.destroy();
  });

  onMount(() => {
    if (autofocus && !readonly && open[0]) focusItem(open[0].id);
  });
</script>

{#snippet row(item: ChecklistItem, checked: boolean)}
  <div class="item" class:checked data-item={item.id}>
    {#if !checked && !readonly}
      <span class="grip" aria-hidden="true"><Icon name="grip" size={18} /></span>
    {/if}
    <input
      type="checkbox"
      class="box"
      checked={item.checked}
      disabled={readonly}
      aria-label={item.text ? `${item.text}, done` : 'Done'}
      onchange={() => toggle(item.id)}
    />
    <textarea
      rows="1"
      value={item.text}
      readonly={readonly}
      aria-label="List item"
      placeholder={checked ? '' : 'List item'}
      enterkeyhint="next"
      use:autosize
      oninput={(e) => setText(item.id, e.currentTarget.value)}
      onkeydown={(e) => onKeydown(e, item)}
      onpaste={(e) => onPaste(e, item)}
    ></textarea>
    {#if !readonly}
      <button class="icon-btn remove" aria-label={`Remove ${item.text || 'item'}`} onclick={() => remove(item.id)}>
        <Icon name="close" size={18} />
      </button>
    {/if}
  </div>
{/snippet}

<div class="checklist" bind:this={root}>
  <div class="open-items" bind:this={openList}>
    {#each open as item (item.id)}
      {@render row(item, false)}
    {/each}
  </div>

  {#if !readonly}
    <button class="add" onclick={() => insertAfter(null, [''])}>
      <Icon name="plus" size={20} />
      List item
    </button>
  {/if}

  {#if done.length}
    <div class="divider"></div>
    <button class="toggle" aria-expanded={showChecked} onclick={() => (showChecked = !showChecked)}>
      <span class="chev" class:closed={!showChecked}><Icon name="chevronDown" size={18} /></span>
      <span class="tabular">{done.length}&nbsp;checked {done.length === 1 ? 'item' : 'items'}</span>
    </button>
    {#if showChecked}
      <div transition:slide={{ duration: 200 }}>
        {#each done as item (item.id)}
          {@render row(item, true)}
        {/each}
      </div>
    {/if}
  {/if}
</div>

<style>
  .checklist {
    display: flex;
    flex-direction: column;
  }
  .item {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    min-height: 44px;
    margin: 0 -8px;
    padding: 0 0 0 8px;
    border-radius: 10px;
    transition: background-color 150ms var(--ease-out);
  }
  .item:focus-within {
    background: var(--surface-hover);
  }
  .grip {
    flex: none;
    width: 22px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-3);
    cursor: grab;
    touch-action: none;
    opacity: 0.6;
  }
  .item.checked {
    padding-left: 36px;
  }
  .box {
    flex: none;
    appearance: none;
    -webkit-appearance: none;
    width: 20px;
    height: 20px;
    margin: 12px 4px 0 0;
    border: 1.8px solid var(--text-3);
    border-radius: 5px;
    display: grid;
    place-content: center;
    cursor: pointer;
    transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out);
    position: relative;
  }
  /* A larger invisible hit area for the small box. */
  .box::after {
    content: '';
    position: absolute;
    inset: -12px;
  }
  .box:checked {
    background: var(--accent);
    border-color: var(--accent);
  }
  .box:checked::before {
    content: '';
    width: 10px;
    height: 6px;
    border: solid var(--on-accent);
    border-width: 0 0 2px 2px;
    transform: translateY(-1px) rotate(-45deg);
  }
  textarea {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    resize: none;
    padding: 10px 0;
    line-height: 1.5;
    overflow: hidden;
    color: var(--text);
  }
  textarea:focus-visible {
    outline: none;
  }
  textarea::placeholder {
    color: var(--text-3);
  }
  .checked textarea {
    color: var(--text-3);
    text-decoration: line-through;
  }
  .remove {
    opacity: 0;
    color: var(--text-3);
  }
  .item:focus-within .remove {
    opacity: 1;
  }
  .add {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding-left: 30px;
    color: var(--text-2);
    font-size: 16px;
    text-align: left;
  }
  .divider {
    height: 1px;
    background: var(--note-border);
    margin: 10px 0 4px;
  }
  .toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    font-size: 14px;
    color: var(--text-2);
  }
  .chev {
    display: flex;
    transition: transform 200ms var(--ease-out);
  }
  .chev.closed {
    transform: rotate(-90deg);
  }
  @media (hover: hover) {
    .item:hover .remove {
      opacity: 1;
    }
    .item:hover .grip {
      opacity: 1;
    }
  }
</style>
