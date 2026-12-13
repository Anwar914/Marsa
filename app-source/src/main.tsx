import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { App } from './ui/App';
import { FilmView } from './ui/Film';

const film = new URLSearchParams(location.search).get('film');
if (film) (window as any).__film = film;
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode>{film ? <FilmView kind={film} /> : <App />}</React.StrictMode>);
