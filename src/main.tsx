import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initSecureKey } from './ai/secureKey';
void initSecureKey().then(() => window.dispatchEvent(new Event('mql-ai-key')));
import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource-variable/source-serif-4';
import 'katex/dist/katex.min.css';
import './ui/styles.css';
import './ui/design.css';
import './ui/themes.css';
import './ui/shell.css';
import './ui/fin.css';
import './ui/game.css';
import './ui/readability.css';
import './ui/lab.css';
import './ui/refined.css';
import './ui/tv.css';
import './ui/tt.css';
import './ui/desk.css';
import App from './ui/App';
import { hydrateDurable } from './core/store';
import { initZoom } from './core/zoom';
initZoom();
import { registerServiceWorker } from './platform';

// the durable IndexedDB copy is checked before the first render (newest progress always wins)
void hydrateDurable().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
registerServiceWorker();
