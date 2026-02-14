import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: 'var(--color-bg-card)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border-light)',
          borderRadius: '14px',
          fontFamily: 'var(--font-body)',
          fontWeight: 500,
          boxShadow: '0 8px 30px rgba(40, 54, 24, 0.08)',
        },
      }}
    />
  </React.StrictMode>
);
