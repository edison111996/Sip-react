import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { RolesTable } from '../../components/features/Roles/RolesTable';
import { useRoles } from '../../hooks/useRoles';
import { useAllPermissions } from '../../hooks/useAllPermissions';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import type { Roles } from '../../types';
import { roleService } from '../../services/rolesService';
import { RoleFormWithPermissions } from '../../components/features/Roles/RoleFormWithPermissions';
import { Button } from '../../components/ui/Button';
import { PermissionGate } from '../../components/security/RequirePermission';

const RolePage: React.FC = () => {
  const { roles, loading, error, refetch, setRoles } = useRoles();
  const { permissions, modules, loading: loadingPermissions } = useAllPermissions();
  const { toasts, removeToast, success, error: errorToast, info } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editRole, setEditRole] = useState<Roles | null>(null);
  const [roleName, setRoleName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const openModal = async (role?: Roles) => {
    setEditRole(role || null);
    setRoleName(role?.name || '');
    
    // Si estamos editando, cargar los permisos del rol
    if (role) {
      try {
        // Obtener los IDs de permisos desde el rol directamente
        if (role.permissions && role.permissions.length > 0) {
          const rolePermissionIds = role.permissions.map(p => p.idPermission);
          setSelectedPermissions(rolePermissionIds);
        } else {
          setSelectedPermissions([]);
        }
      } catch (err) {
        console.error('Error al cargar permisos del rol:', err);
        setSelectedPermissions([]);
      }
    } else {
      setSelectedPermissions([]);
    }
    
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditRole(null);
    setRoleName('');
    setSelectedPermissions([]);
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (!roleName.trim()) {
      setErrorMessage('El nombre del rol es requerido');
      errorToast('El nombre del rol es requerido');
      return;
    }

    // Eliminar duplicados de permisos seleccionados
    const uniquePermissions = [...new Set(selectedPermissions)];
    
    setIsSaving(true);
    setErrorMessage(null);
    
    try {
      if (editRole) {
        // Actualizar rol con permisos usando el nuevo DTO
        info('Actualizando rol...');
        const updated = await roleService.updateRole(
          editRole.idRole, 
          { name: roleName.trim() }, 
          uniquePermissions
        );
        
        // Actualizar el estado local inmediatamente (optimistic update)
        setRoles(prev => prev.map(r => {
          if (r.idRole === editRole.idRole) {
            return { 
              ...updated, 
              permissions: r.permissions // Mantener permisos del cache temporalmente
            };
          }
          return r;
        }));
        
        success(`Rol "${roleName}" actualizado exitosamente`);
        closeModal();
        
        // Recargar en segundo plano para asegurar datos actualizados
        refetch();
      } else {
        // Crear rol con permisos usando el nuevo DTO
        info('Creando rol...');
        const created = await roleService.createRole(
          { name: roleName.trim() }, 
          uniquePermissions
        );
        
        // Agregar al estado local inmediatamente
        setRoles(prev => [...prev, created]);
        
        success(`Rol "${roleName}" creado exitosamente`);
        closeModal();
        
        // Recargar en segundo plano para asegurar datos actualizados
        refetch();
      }
    } catch (err: any) {
      console.error('Error saving role:', err);
      
      // Manejo específico de errores mejorado
      if (err.message?.includes('DbUpdateConcurrencyException') || 
          err.message?.includes('concurrency') ||
          err.message?.includes('modified or deleted')) {
        const msg = 'El rol fue modificado o eliminado por otro usuario. Recargando...';
        setErrorMessage(msg);
        errorToast(msg);
        setTimeout(() => {
          refetch();
          closeModal();
        }, 2000);
      } else if (err.message?.includes('404') || err.message?.includes('not found') || err.message?.includes('Role not found')) {
        const msg = 'El rol no existe. Recargando lista...';
        setErrorMessage(msg);
        errorToast(msg);
        setTimeout(() => {
          refetch();
          closeModal();
        }, 2000);
      } else if (err.message?.includes('name already exists')) {
        const msg = 'Ya existe un rol con ese nombre. Por favor, elige otro nombre.';
        setErrorMessage(msg);
        errorToast(msg);
      } else if (err.message?.includes('invalid permissions')) {
        const msg = 'Algunos permisos seleccionados no son válidos. Recargando...';
        setErrorMessage(msg);
        errorToast(msg);
        setTimeout(() => {
          refetch();
          closeModal();
        }, 2000);
      } else if (err.message?.includes('400')) {
        const msg = 'Error de validación: Verifica que el nombre del rol sea único y que todos los permisos sean válidos.';
        setErrorMessage(msg);
        errorToast(msg);
      } else {
        const msg = err.message || 'Error al guardar el rol';
        setErrorMessage(msg);
        errorToast(msg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || loadingPermissions) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-4">
        <div className="w-full mx-auto"> {/* Cambio aquí: w-full en lugar de max-w-5xl */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h2 className="text-4xl font-extrabold text-gray-800 tracking-tight">
                  Roles
                </h2>
                <p className="text-gray-600 mt-2">Gestiona los Roles del sistema</p>
              </div>
            <PermissionGate permission="roles.create">
              <Button variant="primary" onClick={() => openModal()}>+ Nuevo Rol</Button>
            </PermissionGate>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
              <p className="text-red-700">{error}</p>
              <button className="underline text-sm" onClick={refetch}>Reintentar</button>
            </div>
          )}

          <RolesTable roles={roles} onEdit={openModal} />

          <Modal isOpen={modalOpen} onClose={closeModal} title={editRole ? 'Editar Rol' : 'Nuevo Rol'}>
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-800 text-sm">{errorMessage}</p>
              </div>
            )}
            <RoleFormWithPermissions
              roleName={roleName}
              isEditing={!!editRole}
              modules={modules}
              permissions={permissions}
              selectedPermissions={selectedPermissions}
              onRoleNameChange={(e: React.ChangeEvent<HTMLInputElement>) => setRoleName(e.target.value)}
              onPermissionsChange={setSelectedPermissions}
              onSave={handleSave}
              onCancel={closeModal}
              isSaving={isSaving}
            />
          </Modal>
        </div>
      </div>
      </div>
    </>
  );
};

export default RolePage;
