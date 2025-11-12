/**
 * Login Component - Solo presentación (UI)
 * 
 * Este componente se enfoca únicamente en renderizar la interfaz.
 * Toda la lógica está encapsulada en el custom hook useLogin.
 * 
 * ARQUITECTURA:
 * - Login.tsx (este archivo): Solo UI/presentación
 * - useLogin.ts: Lógica de estado, validación y eventos
 * - authService.ts: Lógica de comunicación con API
 * - validators.ts: Funciones de validación reutilizables
 */

import React from 'react'
import { ToastContainer } from '../components/ui/Toast'
import { useLogin } from '../hooks/useLogin'

const Login: React.FC = () => {
  // Toda la lógica viene del custom hook
  const {
    formState,
    handleUsernameChange,
    handlePasswordChange,
    handleSubmit,
    toasts,
    removeToast,
  } = useLogin()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Contenedor de Toasts - Muestra las notificaciones */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white shadow-md rounded-lg px-8 py-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
            Iniciar Sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* CAMPO DE USUARIO */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre de Usuario
              </label>
              <input
                type="text"
                id="username"
                value={formState.username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                required
                disabled={formState.isSubmitting}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                  formState.usernameError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="tu_usuario"
              />
              {/* Mensaje de error del username */}
              {formState.usernameError && (
                <p className="mt-1 text-sm text-red-600">{formState.usernameError}</p>
              )}
            </div>

            {/* CAMPO DE CONTRASEÑA */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                id="password"
                value={formState.password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                required
                disabled={formState.isSubmitting}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                  formState.passwordError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="••••••••"
              />
              {/* Mensaje de error de la contraseña */}
              {formState.passwordError && (
                <p className="mt-1 text-sm text-red-600">{formState.passwordError}</p>
              )}
            </div>

            {/* BOTÓN DE SUBMIT */}
            <button 
              type="submit" 
              disabled={formState.isSubmitting || !formState.username || !formState.password}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {formState.isSubmitting ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Iniciando sesión...
                </div>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login