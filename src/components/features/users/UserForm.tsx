import React from 'react';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import { useRoles } from '../../../hooks/useRoles';
import type { UserFormProps } from '../../../interfaces/User';



export const UserForm: React.FC<UserFormProps> = ({ 
  nombre,
  password,
  role,
  isEditing = false,
  isSaving = false,
  onNombreChange,
  onPasswordChange,
  onRoleChange,
  onSave,
  onCancel,
}) => {
  const { roles, loading: rolesLoading, error: rolesError } = useRoles();

  return (
    <>
      <Input label="Nombre de usuario" value={nombre} onChange={onNombreChange} />

      <Input
        label={isEditing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
        type="password"
        value={password}
        onChange={onPasswordChange}
        placeholder={isEditing ? 'Dejar en blanco para mantener la contraseña' : undefined}
      />

      <div className="mb-6">
        <label className="block mb-2 font-semibold text-gray-700">Rol</label>
        {rolesError ? (
          <div className="text-red-500 text-sm mb-2">
            Error al cargar roles: {rolesError}
          </div>
        ) : null}
        <select
          value={role}
          onChange={onRoleChange}
          disabled={rolesLoading || isSaving}
          className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">
            {rolesLoading ? 'Cargando roles...' : 'Seleccione un rol'}
          </option>
          {roles.map((roleOption) => (
            <option key={roleOption.idRole} value={roleOption.idRole}>
              {roleOption.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={onSave} disabled={isSaving || rolesLoading}>
          {isSaving ? (isEditing ? 'Guardando...' : 'Creando...') : (isEditing ? 'Guardar' : 'Crear')}
        </Button>
      </div>
    </>
  );
};