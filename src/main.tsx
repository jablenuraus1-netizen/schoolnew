import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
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
        <AuthProvider>
          <ErrorBoundary>
            <NeuralProvider>
              <App />
            </NeuralProvider>
          </ErrorBoundary>
        </AuthProvider>
      </LanguageProvider>
    </StrictMode>
  );
}
