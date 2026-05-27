import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Import env config and catch any validation errors
(async () => {
  try {
    const { env } = await import('./config/env');
    const App = (await import('./App')).default;
    
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error('Failed to initialize app:', error);
    root.render(
      <div style={{ padding: '20px', fontFamily: 'monospace', color: 'red' }}>
        <h1>Application Error</h1>
        <p>{error instanceof Error ? error.message : String(error)}</p>
        <details style={{ marginTop: '20px', whiteSpace: 'pre-wrap' }}>
          <summary>Details</summary>
          {error instanceof Error ? error.stack : String(error)}
        </details>
      </div>
    );
  }
})();