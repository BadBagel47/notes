<script lang="ts">
  import { onMount } from 'svelte';
  import { store } from '../lib/store.svelte';
  import { isPersisted, requestPersistence } from '../lib/db';
  import { SORT_LABELS, type SortMode, type ThemePref } from '../lib/types';

  const themes: { id: ThemePref; label: string }[] = [
    { id: 'auto', label: 'Auto' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ];

  let persisted = $state<boolean | null>(null);
  const noteCount = $derived(store.notes.filter((n) => !store.isEmpty(n)).length);

  onMount(async () => {
    persisted = await isPersisted();
  });

  async function protect() {
    persisted = await requestPersistence();
  }
</script>

<div class="settings">
  <h1>Settings</h1>

  <section>
    <h2 id="theme-label">Theme</h2>
    <div class="segmented" role="radiogroup" aria-labelledby="theme-label">
      {#each themes as theme (theme.id)}
        <button
          role="radio"
          aria-checked={store.settings.theme === theme.id}
          onclick={() => store.saveSettings({ theme: theme.id })}>{theme.label}</button
        >
      {/each}
    </div>
    <p class="note">Auto follows your phone or computer.</p>
  </section>

  <section>
    <h2>Notes</h2>
    <div class="group">
      <label class="row" for="sort">
        <span>Sort by</span>
        <select id="sort" value={store.settings.sort} onchange={(e) => store.saveSettings({ sort: e.currentTarget.value as SortMode })}>
          {#each Object.entries(SORT_LABELS) as [id, label] (id)}
            <option value={id}>{label}</option>
          {/each}
        </select>
      </label>
    </div>
  </section>

  <section>
    <h2>Storage</h2>
    <div class="group">
      <div class="row">
        <span>Notes on this device</span>
        <span class="value tabular">{noteCount}</span>
      </div>
      <div class="row">
        <span>
          Protected from clean-up
          <small>Asks the browser to never clear your notes to free up space.</small>
        </span>
        {#if persisted}
          <span class="value ok">On</span>
        {:else if persisted === false}
          <button class="btn btn-quiet" onclick={protect}>Turn on</button>
        {/if}
      </div>
    </div>
    <p class="note">
      Your notes are saved only on this device for now. Encrypted sync between your devices, a recovery key and
      export are coming in the next version.
    </p>
  </section>
</div>

<style>
  .settings {
    max-width: 560px;
    margin: 0 auto;
    padding-top: 8px;
  }
  h1 {
    margin: 4px 4px 8px;
    font-size: 24px;
    font-weight: 600;
  }
  section {
    margin-top: 20px;
  }
  h2 {
    margin: 0 6px 8px;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-3);
  }
  .segmented {
    display: flex;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--surface-hover);
  }
  .segmented button {
    flex: 1;
    min-height: 40px;
    border-radius: 9px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-2);
    transition: background-color 150ms var(--ease-out), color 150ms var(--ease-out);
  }
  .segmented button[aria-checked='true'] {
    background: var(--surface);
    color: var(--accent-text);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(20, 22, 26, 0.15), inset 0 0 0 1.5px var(--accent);
  }
  .group {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 54px;
    padding: 6px 8px 6px 16px;
    font-size: 15px;
  }
  .row + .row {
    border-top: 1px solid var(--border);
  }
  .row small {
    display: block;
    font-size: 12.5px;
    color: var(--text-3);
    margin-top: 2px;
  }
  .row .btn {
    white-space: nowrap;
  }
  .value {
    color: var(--text-3);
    padding-right: 8px;
  }
  .value.ok {
    color: var(--accent-text);
    font-weight: 500;
  }
  select {
    min-height: 44px;
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    background-color: var(--surface);
    padding-left: 12px;
  }
  .note {
    margin: 8px 6px 0;
    font-size: 13px;
    color: var(--text-3);
  }
  @media (hover: hover) {
    .segmented button[aria-checked='false']:hover {
      color: var(--text);
    }
  }
</style>
