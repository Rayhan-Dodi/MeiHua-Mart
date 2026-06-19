import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { store } from './store';
import './i18n';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#161B22',
              color: '#E6EDF3',
              border: '1px solid #30363D',
              borderRadius: '8px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#1DB884', secondary: '#161B22' } },
            error:   { iconTheme: { primary: '#D42B2B', secondary: '#161B22' } },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
