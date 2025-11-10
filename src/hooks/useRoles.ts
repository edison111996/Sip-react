import { useState, useEffect } from 'react';
import { roleService } from '../services/rolesService';
import type { Roles } from '../types';

interface UseRolesReturn {
  roles: Roles[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setRoles: React.Dispatch<React.SetStateAction<Roles[]>>;
}

export const useRoles = (): UseRolesReturn => {
  const [roles, setRoles] = useState<Roles[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      const rolesData = await roleService.getRoles();
      setRoles(rolesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar roles');
      console.error('Error fetching roles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  return {
    roles,
    loading,
    error,
    refetch: fetchRoles,
    setRoles,
  };
};