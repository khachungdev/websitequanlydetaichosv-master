import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import setupGlobalErrorHandlers from './utils/errorHandlers';

// Thiết lập global error handlers
setupGlobalErrorHandlers();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

