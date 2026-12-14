import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NeuralProvider } from './context/NeuralContext';
import { applyThemeToDocument, getInitialThemeId, getThemeById } from './data/themes';
import './index.css';

applyThemeToDocument(getThemeById(getInitialThemeId()));

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <NeuralProvider>
          <App />
        </NeuralProvider>
      </ErrorBoundary>
    </StrictMode>
  );
}

