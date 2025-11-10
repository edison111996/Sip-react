import { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/userService';
import type { Usuario, NewUserData } from '../interfaces/User';

interface UseUsersReturn {
  users: Usuario[];
  loading: boolean;
  error: string | null;
  createUser: (userData: NewUserData) => Promise<Usuario>;
  updateUser: (id: string, userData: Partial<NewUserData>) => Promise<Usuario>;
  deleteUser: (id: string) => Promise<void>;
  getUserById: (id: string) => Promise<Usuario>;
  refetch: () => Promise<void>;
}

export const useUsers = (): UseUsersReturn => {
  const [users, setUsers] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const usersData = await userService.getUsers();
      setUsers(usersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar usuarios');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData: NewUserData): Promise<Usuario> => {
    try {
      const newUser = await userService.createUser(userData);
      setUsers(prev => [...prev, newUser]);
      return newUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear usuario';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const updateUser = useCallback(async (id: string, userData: Partial<NewUserData>): Promise<Usuario> => {
    try {
      const updatedUser = await userService.updateUser(id, userData);
      setUsers(prev => prev.map(user => 
        user.idUser === id ? updatedUser : user
      ));
      return updatedUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar usuario';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const deleteUser = useCallback(async (id: string): Promise<void> => {
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(user => user.idUser !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar usuario';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const getUserById = useCallback(async (id: string): Promise<Usuario> => {
    try {
      return await userService.getUserById(id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al obtener usuario';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    refetch: fetchUsers,
  };
};