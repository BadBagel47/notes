import '@fontsource-variable/inter';
import './app.css';
import { mount } from 'svelte';
import { registerSW } from 'virtual:pwa-register';
import App from './App.svelte';
import { initTheme } from './lib/theme.svelte';

initTheme();
registerSW({ immediate: true });

mount(App, { target: document.getElementById('app')! });

// Load the text editor in the background so the first note opens without a delay.
const preload = () => import('./components/RichEditor.svelte');
if ('requestIdleCallback' in window) requestIdleCallback(preload, { timeout: 3000 });
else setTimeout(preload, 1500);
