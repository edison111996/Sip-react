import React from "react"
import { createRoot } from 'react-dom/client'
import App from "./App"
import { BrowserRouter } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import './index.css'

// Asegurar que el elemento root existe
const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
