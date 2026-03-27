import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ValidationStateProvider } from '@/state/validation-store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ValidationStateProvider>
      <App />
    </ValidationStateProvider>
  </StrictMode>,
)
