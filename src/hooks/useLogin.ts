/**
 * useLogin - Custom Hook para la lógica del Login
 * 
 * Este hook encapsula toda la lógica de estado, validación y
 * manejo de errores del formulario de login, manteniendo el
 * componente UI limpio y enfocado en la presentación.
 */

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './useToast';
import { authService, AuthenticationError } from '../services/authService';

/**
 * Interface para el estado del formulario de login
 */
interface LoginFormState {
  username: string;
  password: string;
  usernameError: string | null;
  passwordError: string | null;
  isSubmitting: boolean;
}

/**
 * Interface para los métodos del hook
 */
interface UseLoginReturn {
  // Estado del formulario
  formState: LoginFormState;
  
  // Handlers de cambio
  handleUsernameChange: (value: string) => void;
  handlePasswordChange: (value: string) => void;
  
  // Handler de submit
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  
  // Toast
  toasts: Array<{ id: number; message: string; type: 'success' | 'error' | 'info' | 'warning' }>;
  removeToast: (id: number) => void;
}

/**
 * Custom Hook para manejar la lógica del Login
 * 
 * @returns Objeto con el estado y métodos del formulario
 * 
 * @example
 * function LoginPage() {
 *   const { formState, handleSubmit, handleUsernameChange } = useLogin();
 *   
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <input value={formState.username} onChange={e => handleUsernameChange(e.target.value)} />
 *     </form>
 *   );
 * }
 */
export const useLogin = (): UseLoginReturn => {
  // Estado del formulario
  const [formState, setFormState] = useState<LoginFormState>({
    username: '',
    password: '',
    usernameError: null,
    passwordError: null,
    isSubmitting: false,
  });

  // Hooks externos
  const { login: authLogin } = useAuth();
  const { toasts, removeToast, error: showError, success } = useToast();

  /**
   * Maneja el cambio en el campo de usuario
   * Limpia los errores cuando el usuario empieza a escribir
   */
  const handleUsernameChange = useCallback((value: string) => {
    setFormState(prev => ({
      ...prev,
      username: value,
      usernameError: null,
    }));
  }, []);

  /**
   * Maneja el cambio en el campo de contraseña
   * Limpia los errores cuando el usuario empieza a escribir
   */
  const handlePasswordChange = useCallback((value: string) => {
    setFormState(prev => ({
      ...prev,
      password: value,
      passwordError: null,
    }));
  }, []);

  /**
   * Valida el formulario completo (solo campos no vacíos para LOGIN)
   * Las validaciones de formato son solo para REGISTRO
   * 
   * @returns true si el formulario es válido, false si no
   */
  const validateForm = useCallback((): boolean => {
    let isValid = true;
    const newState: Partial<LoginFormState> = {};

    // Validar que el username no esté vacío
    if (!formState.username || !formState.username.trim()) {
      newState.usernameError = 'El nombre de usuario es requerido';
      showError('Por favor ingresa tu usuario');
      isValid = false;
    } else if (formState.username.trim().length < 3) {
      newState.usernameError = 'El usuario debe tener al menos 3 caracteres';
      showError('Usuario demasiado corto');
      isValid = false;
    }

    // Validar que la contraseña no esté vacía
    // NO validamos formato porque puede tener cualquier formato
    if (!formState.password || !formState.password.trim()) {
      newState.passwordError = 'La contraseña es requerida';
      showError('Por favor ingresa tu contraseña');
      isValid = false;
    }

    if (!isValid) {
      setFormState(prev => ({ ...prev, ...newState }));
    }

    return isValid;
  }, [formState.username, formState.password, showError]);

  /**
   * Maneja el submit del formulario
   * 
   * 1. Previene el comportamiento por defecto
   * 2. Valida los campos
   * 3. Intenta hacer login usando el service
   * 4. Maneja errores específicos del backend
   * 5. Muestra notificaciones al usuario
   */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validar formulario
    if (!validateForm()) {
      return;
    }

    // 2. Iniciar proceso de login
    setFormState(prev => ({ ...prev, isSubmitting: true }));

    try {
      // 3. Validar credenciales primero con el servicio
      await authService.login({
        username: formState.username,
        password: formState.password,
      });

      // 4. Si la validación pasó, usar el método login del AuthContext
      // (esto guarda el token y maneja el navigate automáticamente)
      const loginSuccess = await authLogin(formState.username, formState.password);
      
      if (loginSuccess) {
        // 5. Mostrar mensaje de éxito
        success('¡Inicio de sesión exitoso! Redirigiendo...');
      }

      // El navigate se maneja en AuthContext
    } catch (error) {
      // 6. Manejar errores específicos
      if (error instanceof AuthenticationError) {
        // Mostrar el error en el campo correspondiente
        setFormState(prev => ({
          ...prev,
          usernameError: error.field === 'username' ? error.message : null,
          passwordError: error.field === 'password' ? error.message : null,
        }));

        // Mostrar notificación toast
        showError(error.message);
      } else {
        // Error genérico
        showError('Error inesperado. Por favor intenta de nuevo.');
      }

      console.error('Login error:', error);
    } finally {
      // 7. Finalizar proceso de login
      setFormState(prev => ({ ...prev, isSubmitting: false }));
    }
  }, [formState.username, formState.password, validateForm, authLogin, success, showError]);

  /**
   * Limpia los errores cuando el usuario cambia cualquier campo
   */
  useEffect(() => {
    // Este efecto se ejecuta cuando username o password cambian
    // No hace nada activamente, pero podrías agregar lógica aquí si necesitas
  }, [formState.username, formState.password]);

  return {
    formState,
    handleUsernameChange,
    handlePasswordChange,
    handleSubmit,
    toasts,
    removeToast,
  };
};
