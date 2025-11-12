// src/api/api.ts
import tokenService from '../lib/tokenService';

const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7043/api";

interface RequestOptions extends RequestInit {
  headers?: HeadersInit;
  _retry?: boolean; // Flag interno para evitar loops infinitos
}

class ApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: string) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token!);
      }
    });
    this.failedQueue = [];
  }

  private async refreshAccessToken(): Promise<string> {
    if (this.isRefreshing) {
      // Si ya está refrescando, ponemos esta petición en la cola
      return new Promise((resolve, reject) => {
        this.failedQueue.push({ resolve, reject });
      });
    }

    this.isRefreshing = true;

    try {
      console.log("🔄 API Client: Intentando refrescar token...");
      
      const response = await fetch(`${this.baseUrl}/Auth/refresh-token`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("No se pudo refrescar el token");
      }

      const data = await response.json();
      const newToken = data.accessToken;
      
      tokenService.setAccessToken(newToken);
      
      this.processQueue(null, newToken);
      
      console.log("✅ API Client: Token refrescado");
      return newToken;
    } catch (error) {
      this.processQueue(error, null);
      tokenService.clearAccessToken();
      
      // Redirigir al login
      window.location.href = '/login';
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  private async request(endpoint: string, options: RequestOptions = {}): Promise<Response> {
    const token = tokenService.getAccessToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include',
    };

    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, config);

    // Si recibimos 401 y no hemos reintentado, intentamos refrescar el token
    if (response.status === 401 && !options._retry) {
      try {
        console.log("⚠️ 401 detectado, intentando refrescar token...");
        
        const newToken = await this.refreshAccessToken();
        
        // Reintentamos la petición original con el nuevo token
        const newHeaders = {
          ...headers,
          'Authorization': `Bearer ${newToken}`,
        };

        return fetch(url, {
          ...config,
          headers: newHeaders,
          // Marcamos como retry para evitar loops infinitos
        });
      } catch (error) {
        console.error("❌ No se pudo refrescar el token:", error);
        return response; // Retornamos el 401 original
      }
    }

    return response;
  }

  async get(endpoint: string, options?: RequestOptions): Promise<Response> {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  async post(endpoint: string, data?: any, options?: RequestOptions): Promise<Response> {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: any, options?: RequestOptions): Promise<Response> {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string, options?: RequestOptions): Promise<Response> {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  async patch(endpoint: string, data?: any, options?: RequestOptions): Promise<Response> {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

export const api = new ApiClient(API_URL);
