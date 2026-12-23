import { createRoot } from 'react-dom/client';
import { SiteConfigProvider } from '@/src/context/SiteConfigContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <SiteConfigProvider>
    <App />
  </SiteConfigProvider>
);
