<script lang="ts">
  import type { Editor } from '@tiptap/core';
  import { tick } from 'svelte';
  import type { IconName } from '../lib/icons';
  import Icon from './Icon.svelte';

  let {
    editor,
    version,
    compact = false,
    linkOpen = $bindable(false),
  }: { editor: Editor; version: number; compact?: boolean; linkOpen?: boolean } = $props();

  let url = $state('');
  let urlInput = $state<HTMLInputElement>();

  interface Action {
    id: string;
    label: string;
    icon: IconName;
    active: () => boolean;
    run: () => void;
  }

  const actions: Action[] = [
    { id: 'h1', label: 'Heading', icon: 'h1', active: () => editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { id: 'h2', label: 'Subheading', icon: 'h2', active: () => editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { id: 'bold', label: 'Bold', icon: 'bold', active: () => editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { id: 'italic', label: 'Italic', icon: 'italic', active: () => editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { id: 'strike', label: 'Strikethrough', icon: 'strike', active: () => editor.isActive('strike'), run: () => editor.chain().focus().toggleStrike().run() },
    { id: 'bullet', label: 'Bullet list', icon: 'bulletList', active: () => editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { id: 'ordered', label: 'Numbered list', icon: 'numberList', active: () => editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    { id: 'task', label: 'Checklist', icon: 'taskList', active: () => editor.isActive('taskList'), run: () => editor.chain().focus().toggleTaskList().run() },
    { id: 'quote', label: 'Quote', icon: 'quote', active: () => editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
  ];

  // Re-read the active states whenever the editor reports a change.
  const states = $derived.by(() => {
    void version;
    return Object.fromEntries(actions.map((a) => [a.id, a.active()]));
  });
  const onLink = $derived.by(() => {
    void version;
    return editor.isActive('link');
  });

  async function openLink() {
    url = editor.getAttributes('link').href ?? '';
    linkOpen = true;
    await tick();
    urlInput?.focus();
  }

  function normalise(value: string): string {
    const v = value.trim();
    if (!v) return '';
    return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  }

  function saveLink(e: Event) {
    e.preventDefault();
    const href = normalise(url);
    // Only web and mail links; never script URLs.
    if (href && !/^(https?:|mailto:)/i.test(href)) return;
    const chain = editor.chain().focus().extendMarkRange('link');
    if (!href) chain.unsetLink().run();
    else if (editor.state.selection.empty && !editor.isActive('link')) {
      editor.chain().focus().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else chain.setLink({ href }).run();
    linkOpen = false;
  }

  function removeLink() {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    linkOpen = false;
  }

  function cancel() {
    linkOpen = false;
    editor.commands.focus();
  }

  // Keep the text selection: pressing a button must not move focus out of the note.
  function keepFocus(e: PointerEvent) {
    if (!(e.target as HTMLElement).closest('input')) e.preventDefault();
  }
</script>

<div class="bar" class:compact role="toolbar" tabindex="-1" aria-label="Text formatting" onpointerdown={keepFocus}>
  {#if linkOpen}
    <form class="link-form" novalidate onsubmit={saveLink}>
      <label class="visually-hidden" for="link-url">Link address</label>
      <input
        id="link-url"
        bind:this={urlInput}
        bind:value={url}
        type="url"
        inputmode="url"
        enterkeyhint="done"
        placeholder="Paste or type a link"
        autocomplete="off"
        onkeydown={(e) => e.key === 'Escape' && (e.stopPropagation(), cancel())}
      />
      {#if onLink}
        <a class="icon-btn" href={editor.getAttributes('link').href} target="_blank" rel="noopener noreferrer" aria-label="Open link">
          <Icon name="link" size={20} />
        </a>
        <button type="button" class="icon-btn" aria-label="Remove link" onclick={removeLink}><Icon name="unlink" size={20} /></button>
      {/if}
      <button type="submit" class="btn btn-quiet">Save</button>
    </form>
  {:else}
    {#each actions as action (action.id)}
      <button class="icon-btn" aria-label={action.label} title={action.label} aria-pressed={states[action.id]} onclick={action.run}>
        <Icon name={action.icon} size={20} />
      </button>
    {/each}
    <button class="icon-btn" aria-label="Link" title="Link" aria-pressed={onLink} onclick={openLink}>
      <Icon name="link" size={20} />
    </button>
  {/if}
</div>

<style>
  .bar {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 2px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 0 4px;
  }
  .bar::-webkit-scrollbar {
    display: none;
  }
  .bar .icon-btn {
    flex: none;
  }
  .bar .icon-btn[aria-pressed='true'] {
    background: var(--accent-soft);
    color: var(--accent-text);
  }
  .compact {
    padding: 4px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-lg);
  }
  .compact .icon-btn {
    width: 38px;
    height: 38px;
    border-radius: 10px;
  }
  .link-form {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: 1;
    min-width: 260px;
  }
  .link-form input {
    flex: 1;
    min-width: 0;
    height: 40px;
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    background: var(--surface);
    padding: 0 10px;
  }
  .link-form input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 0;
  }
</style>
