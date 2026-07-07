import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from '../App';
import DemoBanner from './DemoBanner';
import '../styles/global.css';

// Differs from the real app's entry point (src/main.jsx) in two ways:
// HashRouter instead of BrowserRouter (so it works opened as a plain
// local file — see App.jsx's comment), and the fixed demo banner.
// Everything App itself renders (routes, pages, Shell) is exactly what
// ships to production; only the data layer underneath it is swapped
// out, via the aliases in vite.demo.config.js.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DemoBanner />
    <div style={{ paddingTop: 36 }}>
      <HashRouter>
        <App />
      </HashRouter>
    </div>
  </React.StrictMode>
);
