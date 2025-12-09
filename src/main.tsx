import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import ErrorBoundary from './ErrorBoundary';

// StrictMode can cause hydration warnings — remove for now
ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
);



ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);