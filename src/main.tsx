import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/bodoni-moda/latin-600-italic.css';
import '@fontsource/barlow-condensed/latin-800.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
