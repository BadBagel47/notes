<script lang="ts">
  import { onMount } from 'svelte';
  import { Editor } from '@tiptap/core';
  import StarterKit from '@tiptap/starter-kit';
  import { TaskItem, TaskList } from '@tiptap/extension-list';
  import { Placeholder } from '@tiptap/extensions';
  import { Markdown } from '@tiptap/markdown';
  import BubbleMenu from '@tiptap/extension-bubble-menu';
  import FormatBar from './FormatBar.svelte';

  let {
    content,
    readonly = false,
    autofocus = false,
    floatingMenu = false,
    onChange,
    editor = $bindable(null),
    focused = $bindable(false),
    version = $bindable(0),
    linkOpen = $bindable(false),
  }: {
    content: string;
    readonly?: boolean;
    autofocus?: boolean;
    /** Show the formatting toolbar floating at the selection (computers) instead of in the note's bottom bar. */
    floatingMenu?: boolean;
    onChange: (markdown: string) => void;
    editor?: Editor | null;
    focused?: boolean;
    version?: number;
    linkOpen?: boolean;
  } = $props();

  let element = $state<HTMLElement>();
  let bubble = $state<HTMLElement>();

  onMount(() => {
    const instance = new Editor({
      element: element!,
      editable: !readonly,
      content,
      contentType: 'markdown',
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2] },
          codeBlock: false,
          code: false,
          underline: false,
          link: {
            openOnClick: false,
            autolink: true,
            linkOnPaste: true,
            defaultProtocol: 'https',
            protocols: ['mailto'],
            HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' },
          },
        }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Placeholder.configure({ placeholder: 'Note' }),
        Markdown,
        ...(floatingMenu && bubble
          ? [
              BubbleMenu.configure({
                element: bubble,
                shouldShow: ({ editor: ed, state }) => ed.isEditable && (!state.selection.empty || linkOpen),
                options: { placement: 'top', offset: 8, flip: true, shift: { padding: 8 } },
              }),
            ]
          : []),
      ],
      editorProps: {
        attributes: { 'aria-label': 'Note text', 'aria-multiline': 'true', role: 'textbox', class: 'prose' },
      },
      onUpdate: ({ editor: ed }) => onChange(ed.getMarkdown()),
      onTransaction: () => version++,
      onFocus: () => (focused = true),
      onBlur: () => (focused = false),
    });
    editor = instance;
    if (autofocus && !readonly) instance.commands.focus('end');
    return () => {
      editor = null;
      instance.destroy();
    };
  });
</script>

<div class="rich" bind:this={element}></div>

{#if floatingMenu}
  <div class="bubble" bind:this={bubble}>
    {#if editor}
      <FormatBar {editor} {version} compact bind:linkOpen />
    {/if}
  </div>
{/if}

<style>
  .rich {
    min-height: 120px;
  }
  .bubble {
    z-index: 55;
  }
  .rich :global(.prose) {
    outline: none;
    min-height: 120px;
    font-size: 16px;
    line-height: 1.55;
    color: var(--text);
    hyphens: auto;
    -webkit-hyphens: auto;
  }
  .rich :global(.prose > :first-child) {
    margin-top: 0;
  }
  .rich :global(.prose p) {
    margin: 0 0 6px;
  }
  .rich :global(.prose h1) {
    font-size: 22px;
    line-height: 1.3;
    font-weight: 650;
    margin: 16px 0 6px;
  }
  .rich :global(.prose h2) {
    font-size: 18px;
    line-height: 1.35;
    font-weight: 600;
    margin: 14px 0 6px;
  }
  .rich :global(.prose ul),
  .rich :global(.prose ol) {
    margin: 0 0 6px;
    padding-left: 24px;
  }
  .rich :global(.prose li > p) {
    margin: 0 0 2px;
  }
  .rich :global(.prose blockquote) {
    margin: 0 0 6px;
    padding-left: 12px;
    border-left: 3px solid var(--border-strong);
    color: var(--text-2);
  }
  .rich :global(.prose a) {
    color: var(--accent-text);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .rich :global(.prose ul[data-type='taskList']) {
    list-style: none;
    padding-left: 0;
  }
  .rich :global(.prose ul[data-type='taskList'] li) {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .rich :global(.prose ul[data-type='taskList'] li > label) {
    flex: none;
    display: flex;
    align-items: center;
    height: 1.55em;
  }
  .rich :global(.prose ul[data-type='taskList'] li > div) {
    flex: 1;
    min-width: 0;
  }
  .rich :global(.prose ul[data-type='taskList'] li[data-checked='true'] > div) {
    color: var(--text-3);
    text-decoration: line-through;
  }
  .rich :global(.prose input[type='checkbox']) {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--accent);
  }
  .rich :global(.prose p.is-editor-empty:first-child::before) {
    content: attr(data-placeholder);
    float: left;
    height: 0;
    color: var(--text-3);
    pointer-events: none;
  }
</style>
