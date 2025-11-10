// src/services/userService.ts
import { api } from '../api/api';

export const userService = {
  // Get all users
  getUsers: async () => {
    const response = await api.get('/User');
    if (!response.ok) {
      throw new Error('Error al obtener usuarios');
    }
    return response.json();
  },

  // Get user by ID
  getUserById: async (id: string) => {
    const response = await api.get(`/User/${id}`);
    if (!response.ok) {
      throw new Error('Error al obtener usuario');
    }
    return response.json();
  },

  // Create new user
  createUser: async (userData: any) => {
    const response = await api.post('/User', userData);
    if (!response.ok) {
      throw new Error('Error al crear usuario');
    }
    return response.json();
  },

  // Update user
  updateUser: async (id: string, userData: any) => {
    const response = await api.put(`/User/${id}`, userData);
    if (!response.ok) {
      throw new Error('Error al actualizar usuario');
    }
    return response.json();
  },

  // Delete user
  deleteUser: async (id: string) => {
    const response = await api.delete(`/User/${id}`);
    if (!response.ok) {
      throw new Error('Error al eliminar usuario');
    }
    return response.json();
  },

  // Get roles for select dropdown
  getRolesForSelect: async () => {
    const response = await api.get('/Roles');
    if (!response.ok) {
      throw new Error('Error al obtener roles');
    }
    const roles = await response.json();
    return roles.map((role: any) => ({
      id: role.idRole,
      name: role.name
    }));
  }
};
