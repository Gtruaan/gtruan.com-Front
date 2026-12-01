import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../assets/index.css';
import TruanTron from './TruanTron';

const root = document.getElementById('root');

if (!root) {
    throw new Error('Missing Truan Tron root element');
}

createRoot(root).render(
    <StrictMode>
        <TruanTron />
    </StrictMode>,
);
