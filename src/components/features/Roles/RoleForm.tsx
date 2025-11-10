import React from 'react';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';

export interface RoleFormProps {
  roleName: string;
  isEditing?: boolean;
  isSaving?: boolean;
  onRoleNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const RoleForm: React.FC<RoleFormProps> = ({ 
  roleName,
  isEditing = false,
  isSaving = false,
  onRoleNameChange,
  onSave,
  onCancel,
}) => {
  return (
    <>
      <Input 
        label="Nombre del Rol" 
        value={roleName} 
        onChange={onRoleNameChange}
        placeholder="Ingrese el nombre del rol"
      />

      <div className="flex justify-end gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={onSave} disabled={isSaving}>
          {isSaving ? (isEditing ? 'Guardando...' : 'Creando...') : (isEditing ? 'Guardar' : 'Crear')}
        </Button>
      </div>
    </>
  );
};