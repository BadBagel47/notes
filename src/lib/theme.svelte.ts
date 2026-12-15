import { store } from './store.svelte';

const dark = matchMedia('(prefers-color-scheme: dark)');
const COLORS = { light: '#F4F5F7', dark: '#121417' };

function apply() {
  const pref = store.settings.theme;
  const theme = pref === 'dark' || (pref === 'auto' && dark.matches) ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    // With a fixed theme, both tags get that theme's colour; with Auto they follow the system.
    const forScheme = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = pref === 'auto' ? COLORS[forScheme] : COLORS[theme];
  }
}

export function initTheme() {
  dark.addEventListener('change', apply);
  $effect.root(() => {
    $effect(() => {
      void store.settings.theme;
      apply();
    });
  });
}
