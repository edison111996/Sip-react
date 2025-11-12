/**
 * AuthService - Capa de servicio para autenticación
 * 
 * Esta capa maneja la comunicación con la API de autenticación
 * Separando la lógica de negocio de los componentes UI
 */

const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7043/api";

/**
 * Interface para las credenciales de login
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * Interface para la respuesta de login exitoso
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
}

/**
 * Interface para errores de autenticación
 */
export interface AuthError {
  message: string;
  status: number;
  field?: 'username' | 'password' | 'general';
}

/**
 * Clase de error personalizada para autenticación
 */
export class AuthenticationError extends Error {
  status: number;
  field?: 'username' | 'password' | 'general';

  constructor(message: string, status: number, field?: 'username' | 'password' | 'general') {
    super(message);
    this.name = 'AuthenticationError';
    this.status = status;
    this.field = field;
  }
}

/**
 * Servicio de autenticación
 * Contiene toda la lógica de comunicación con el backend
 */
export const authService = {
  /**
   * Realiza el login del usuario
   * 
   * @param credentials - Credenciales del usuario
   * @returns Promesa con la respuesta de login
   * @throws AuthenticationError si falla
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_URL}/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: credentials.username.trim(),
          password: credentials.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new AuthenticationError(
          this.parseErrorMessage(response.status, data),
          response.status,
          this.getErrorField(response.status)
        );
      }

      return data;
    } catch (error) {
      // Si es un error de red (fetch falló)
      if (error instanceof TypeError) {
        throw new AuthenticationError(
          "No se pudo conectar con el servidor. Verifica tu conexión.",
          0,
          'general'
        );
      }
      
      // Re-lanzar el error si ya es AuthenticationError
      if (error instanceof AuthenticationError) {
        throw error;
      }

      // Error desconocido
      throw new AuthenticationError(
        "Error inesperado. Por favor intenta de nuevo.",
        500,
        'general'
      );
    }
  },

  /**
   * Interpreta el mensaje de error del backend
   * 
   * @param status - Código de estado HTTP
   * @param data - Datos de la respuesta
   * @returns Mensaje amigable para el usuario
   */
  parseErrorMessage(status: number, data: any): string {
    // Si el backend envía un mensaje personalizado, usarlo
    if (data?.message) {
      return data.message;
    }

    // Mensajes por defecto según el código de estado
    switch (status) {
      case 400:
        return "Los datos ingresados no son válidos";
      case 401:
        return "Usuario o contraseña incorrectos";
      case 403:
        return "No tienes permisos para acceder";
      case 404:
        return "Usuario no encontrado";
      case 422:
        return "Los datos no cumplen con los requisitos";
      case 429:
        return "Demasiados intentos. Intenta más tarde";
      case 500:
        return "Error en el servidor. Intenta más tarde";
      case 503:
        return "Servicio temporalmente no disponible";
      default:
        return "Error al iniciar sesión";
    }
  },

  /**
   * Determina qué campo causó el error
   * 
   * @param status - Código de estado HTTP
   * @returns El campo que causó el error
   */
  getErrorField(status: number): 'username' | 'password' | 'general' {
    switch (status) {
      case 401:
        return 'password'; // Credenciales incorrectas -> password
      case 404:
        return 'username'; // Usuario no encontrado -> username
      default:
        return 'general';
    }
  },

  /**
   * Realiza el registro de un nuevo usuario
   * 
   * @param credentials - Credenciales del nuevo usuario
   * @returns Promesa con la respuesta de registro
   */
  async register(credentials: LoginCredentials): Promise<any> {
    const response = await fetch(`${API_URL}/Auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new AuthenticationError(
        this.parseErrorMessage(response.status, data),
        response.status
      );
    }

    return data;
  },

  /**
   * Refresca el token de acceso
   * 
   * @returns Promesa con el nuevo token
   */
  async refreshToken(): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/Auth/refresh-token`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new AuthenticationError(
        "No se pudo renovar la sesión",
        response.status
      );
    }

    return await response.json();
  },

  /**
   * Cierra la sesión del usuario
   */
  async logout(): Promise<void> {
    try {
      await fetch(`${API_URL}/Auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      // No lanzar error, ya que el logout debe completarse en el frontend
    }
  },
};
