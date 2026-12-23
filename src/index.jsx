import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Images and SVG art shouldn't be draggable anywhere in the app.
// CSS (-webkit-user-drag) covers Chrome/Safari; this covers Firefox too.
document.addEventListener('dragstart', (e) => {
  const t = e.target;
  if (t instanceof Element && (t.tagName === 'IMG' || t.closest('svg'))) {
    e.preventDefault();
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
