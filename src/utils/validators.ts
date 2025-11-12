/**
 * Utilidades de validación para formularios
 * 
 * Este archivo contiene funciones reutilizables para validar
 * diferentes tipos de datos en formularios
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Valida que una contraseña cumpla con los requisitos de seguridad
 * 
 * Requisitos:
 * - Mínimo 8 caracteres
 * - Al menos un número (0-9)
 * - Al menos un carácter especial (!@#$%^&*)
 * 
 * @param password - La contraseña a validar
 * @returns Objeto con isValid y mensaje de error si aplica
 * 
 * @example
 * const result = validatePassword("MiPass123!");
 * if (!result.isValid) {
 *   console.log(result.error); // Muestra el error
 * }
 */
export const validatePassword = (password: string): ValidationResult => {
  // Verificar que no esté vacío
  if (!password || !password.trim()) {
    return { 
      isValid: false, 
      error: 'La contraseña es requerida' 
    };
  }
  
  // Verificar longitud mínima
  if (password.length < 8) {
    return { 
      isValid: false, 
      error: 'La contraseña debe tener al menos 8 caracteres' 
    };
  }
  
  // Verificar que contenga al menos un número
  if (!/\d/.test(password)) {
    return { 
      isValid: false, 
      error: 'La contraseña debe contener al menos un número' 
    };
  }
  
  // Verificar que contenga al menos un carácter especial
  if (!/[!@#$%^&*]/.test(password)) {
    return { 
      isValid: false, 
      error: 'La contraseña debe contener al menos un carácter especial (!@#$%^&*)' 
    };
  }
  
  // Si pasa todas las validaciones
  return { isValid: true };
};

/**
 * Valida que un nombre de usuario cumpla con los requisitos básicos
 * 
 * Requisitos:
 * - No puede estar vacío
 * - Mínimo 3 caracteres
 * 
 * @param username - El nombre de usuario a validar
 * @returns Objeto con isValid y mensaje de error si aplica
 */
export const validateUsername = (username: string): ValidationResult => {
  // Verificar que no esté vacío
  if (!username || !username.trim()) {
    return { 
      isValid: false, 
      error: 'El nombre de usuario es requerido' 
    };
  }
  
  // Verificar longitud mínima
  if (username.trim().length < 3) {
    return { 
      isValid: false, 
      error: 'El usuario debe tener al menos 3 caracteres' 
    };
  }
  
  // Si pasa todas las validaciones
  return { isValid: true };
};

/**
 * Interpreta los códigos de error HTTP y devuelve mensajes amigables
 * 
 * @param status - Código de estado HTTP
 * @param defaultMessage - Mensaje por defecto si no hay uno específico
 * @returns Mensaje de error amigable para el usuario
 */
export const getErrorMessage = (status: number, defaultMessage: string): string => {
  const errorMessages: Record<number, string> = {
    400: 'Los datos proporcionados no son válidos',
    401: 'Usuario o contraseña incorrectos',
    403: 'No tienes permisos para acceder',
    404: 'Usuario no encontrado',
    500: 'Error en el servidor. Intenta más tarde',
    503: 'Servicio no disponible. Intenta más tarde',
  };
  
  return errorMessages[status] || defaultMessage;
};
