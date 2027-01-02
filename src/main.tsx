import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ui/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary
    showReloadButton
    fallbackMessage="AiAxis could not load right now. Please reload the page."
  >
    <App />
  </ErrorBoundary>
);
