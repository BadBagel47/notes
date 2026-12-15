<script lang="ts">
  import { onMount } from 'svelte';
  import { store } from './lib/store.svelte';
  import { router } from './lib/router.svelte';
  import type { NoteKind } from './lib/types';
  import Nav from './components/Nav.svelte';
  import TopBar from './components/TopBar.svelte';
  import NotesView from './components/NotesView.svelte';
  import SettingsView from './components/SettingsView.svelte';
  import NoteEditor from './components/NoteEditor.svelte';
  import Toast from './components/Toast.svelte';
  import Icon from './components/Icon.svelte';

  const wideQuery = matchMedia('(min-width: 900px)');
  let wide = $state(wideQuery.matches);
  let drawerOpen = $state(false);

  onMount(() => {
    store.load();
    const onChange = () => (wide = wideQuery.matches);
    wideQuery.addEventListener('change', onChange);
    return () => wideQuery.removeEventListener('change', onChange);
  });

  const openNote = $derived(router.noteId && store.loaded ? store.get(router.noteId) : undefined);

  // A link to a note that no longer exists goes back to the list.
  $effect(() => {
    if (router.noteId && store.loaded && !openNote) router.closeNote();
  });

  $effect(() => {
    void router.view;
    drawerOpen = false;
  });

  function newNote(kind: NoteKind) {
    const note = store.create(kind);
    router.openNote(note.id, 'notes');
  }
</script>

<div class="app" class:wide inert={!!openNote || (drawerOpen && !wide)}>
  {#if wide}
    <aside class="sidebar"><Nav /></aside>
  {/if}

  <div class="main">
    <TopBar {wide} onMenu={() => (drawerOpen = true)} />
    <main class="content">
      {#if router.view === 'settings'}
        <SettingsView />
      {:else}
        <NotesView view={router.view} {wide} onNew={newNote} />
      {/if}
    </main>
  </div>

  {#if !wide && router.view === 'notes'}
    <nav class="bottom-bar" aria-label="New note">
      <button class="icon-btn" aria-label="New checklist" onclick={() => newNote('list')}>
        <Icon name="checklist" />
      </button>
      <button class="fab" aria-label="New note" onclick={() => newNote('text')}>
        <Icon name="plus" size={26} />
      </button>
    </nav>
  {/if}
</div>

{#if drawerOpen && !wide}
  <Nav drawer onClose={() => (drawerOpen = false)} />
{/if}

{#if openNote}
  {#key openNote.id}
    <NoteEditor note={openNote} {wide} />
  {/key}
{/if}

<Toast />

<style>
  .app {
    min-height: 100vh;
    min-height: 100dvh;
  }
  .app.wide {
    display: grid;
    grid-template-columns: 264px minmax(0, 1fr);
  }
  .sidebar {
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    border-right: 1px solid var(--border);
    background: var(--surface-2);
  }
  .main {
    min-width: 0;
  }
  .content {
    padding: 0 12px calc(120px + env(safe-area-inset-bottom));
  }
  .wide .content {
    padding: 0 32px 64px;
  }
  .bottom-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: calc(68px + env(safe-area-inset-bottom));
    padding: 0 max(12px, env(safe-area-inset-right)) env(safe-area-inset-bottom) max(10px, env(safe-area-inset-left));
    background: var(--surface);
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 4px;
    z-index: 10;
  }
  .fab {
    margin-left: auto;
    width: 60px;
    height: 60px;
    border-radius: 20px;
    background: var(--accent);
    color: var(--on-accent);
    display: flex;
    align-items: center;
    justify-content: center;
    transform: translateY(-22px);
    box-shadow: 0 6px 16px rgba(35, 80, 200, 0.3);
    transition: transform 150ms var(--ease-out), background-color 150ms var(--ease-out);
  }
  .fab:active {
    transform: translateY(-22px) scale(0.94);
    background: var(--accent-press);
  }
</style>
