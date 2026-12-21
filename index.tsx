import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import { DataProvider } from './contexts/DataContext';
import { AuthProvider } from './contexts/AuthContext';
import { XRayProvider } from './contexts/XRayContext';
import { EraProvider } from './contexts/EraContext';
import { LabProvider } from './contexts/LabContext';
import { SoundProvider } from './contexts/SoundContext';
import './styles/xray.css';
import './styles/eras.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <XRayProvider>
            <EraProvider>
              <LabProvider>
                <SoundProvider>
                  <App />
                </SoundProvider>
              </LabProvider>
            </EraProvider>
          </XRayProvider>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);