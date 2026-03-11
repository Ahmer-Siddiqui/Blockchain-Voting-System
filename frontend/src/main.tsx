import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import 'swiper/swiper-bundle.css';
import 'simplebar-react/dist/simplebar.min.css';
import 'flatpickr/dist/flatpickr.min.css';
import App from './App.tsx';
import { AppWrapper } from './components/common/PageMeta.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { UserProvider } from '@context/UserContext.tsx';
import { ToastContainer } from 'react-toastify';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <UserProvider>
        <AppWrapper>
          <App />
          <ToastContainer limit={3} />
        </AppWrapper>
      </UserProvider>
    </ThemeProvider>
  </StrictMode>
);
