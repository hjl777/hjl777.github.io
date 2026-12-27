import './index.css'; // first, so that home.css can override it
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './App';
import { initRouteDirection } from './lib/motion';
import { initTheme } from './lib/theme';

initRouteDirection();
initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
