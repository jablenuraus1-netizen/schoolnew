import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageProvider } from './context/LanguageContext';
import { NeuralProvider } from './context/NeuralContext';
import { applyThemeToDocument, getInitialThemeId, getThemeById } from './data/themes';
import './index.css';

applyThemeToDocument(getThemeById(getInitialThemeId()));

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <LanguageProvider>
        <ErrorBoundary>
          <NeuralProvider>
            <App />
          </NeuralProvider>
        </ErrorBoundary>
      </LanguageProvider>
    </StrictMode>
  );
}
