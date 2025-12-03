import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { CouncilProvider } from './contexts/CouncilContext';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <CouncilProvider>
          <App />
        </CouncilProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
