import React, { useState, useEffect } from 'react';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';
import type { Permission, Module } from '../../../types';

export interface RoleFormWithPermissionsProps {
  roleName: string;
  isEditing?: boolean;
  isSaving?: boolean;
  modules: Module[];
  permissions: Permission[];
  selectedPermissions: string[]; // Array de IDs de permisos seleccionados
  onRoleNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPermissionsChange: (permissionIds: string[]) => void;
  onSave: () => void;
  onCancel: () => void;
}

interface ModulePermissionGroup {
  module: Module;
  permissions: Permission[];
  selectedCount: number;
  totalCount: number;
  allSelected: boolean;
  someSelected: boolean;
}

export const RoleFormWithPermissions: React.FC<RoleFormWithPermissionsProps> = ({ 
  roleName,
  isEditing = false,
  isSaving = false,
  modules,
  permissions,
  selectedPermissions,
  onRoleNameChange,
  onPermissionsChange,
  onSave,
  onCancel,
}) => {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [moduleGroups, setModuleGroups] = useState<ModulePermissionGroup[]>([]);

  // Agrupar permisos por módulo
  useEffect(() => {
    const groups: ModulePermissionGroup[] = modules.map(module => {
      const modulePermissions = permissions.filter(p => p.moduleId === module.idModule);
      const selectedInModule = modulePermissions.filter(p => 
        selectedPermissions.includes(p.idPermission)
      );
      
      return {
        module,
        permissions: modulePermissions,
        selectedCount: selectedInModule.length,
        totalCount: modulePermissions.length,
        allSelected: selectedInModule.length === modulePermissions.length && modulePermissions.length > 0,
        someSelected: selectedInModule.length > 0 && selectedInModule.length < modulePermissions.length
      };
    });

    // Incluir permisos sin módulo
    const permissionsWithoutModule = permissions.filter(p => !p.moduleId);
    if (permissionsWithoutModule.length > 0) {
      const selectedWithoutModule = permissionsWithoutModule.filter(p => 
        selectedPermissions.includes(p.idPermission)
      );
      
      groups.push({
        module: { idModule: 'no-module', name: 'Sin módulo', description: 'Permisos sin módulo asignado' },
        permissions: permissionsWithoutModule,
        selectedCount: selectedWithoutModule.length,
        totalCount: permissionsWithoutModule.length,
        allSelected: selectedWithoutModule.length === permissionsWithoutModule.length,
        someSelected: selectedWithoutModule.length > 0 && selectedWithoutModule.length < permissionsWithoutModule.length
      });
    }

    setModuleGroups(groups);
  }, [modules, permissions, selectedPermissions]);

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  const handleModuleToggle = (moduleId: string, allSelected: boolean) => {
    const moduleGroup = moduleGroups.find(g => g.module.idModule === moduleId);
    if (!moduleGroup) return;

    const modulePermissionIds = moduleGroup.permissions.map(p => p.idPermission);
    
    if (allSelected) {
      // Deseleccionar todos los permisos del módulo
      const newSelection = selectedPermissions.filter(id => !modulePermissionIds.includes(id));
      onPermissionsChange(newSelection);
    } else {
      // Seleccionar todos los permisos del módulo (eliminar duplicados)
      const newSelection = [...new Set([...selectedPermissions, ...modulePermissionIds])];
      onPermissionsChange(newSelection);
    }
  };

  const handlePermissionToggle = (permissionId: string) => {
    // Verificar que no se duplique
    const currentSelections = [...selectedPermissions];
    
    if (currentSelections.includes(permissionId)) {
      // Remover el permiso
      const newSelection = currentSelections.filter(id => id !== permissionId);
      onPermissionsChange(newSelection);
    } else {
      // Agregar el permiso (verificar que no esté duplicado)
      const newSelection = [...new Set([...currentSelections, permissionId])];
      onPermissionsChange(newSelection);
    }
  };

  const handleSelectAllModules = () => {
    const allPermissionIds = permissions.map(p => p.idPermission);
    onPermissionsChange(allPermissionIds);
  };

  const handleDeselectAllModules = () => {
    onPermissionsChange([]);
  };

  return (
    <div className="space-y-6">
      {/* Nombre del Rol */}
      <div>
        <Input 
          label="Nombre del Rol" 
          value={roleName} 
          onChange={onRoleNameChange}
          placeholder="Ingrese el nombre del rol"
        />
      </div>

      {/* Sección de Módulos y Permisos */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Módulos y Permisos ({selectedPermissions.length} permisos seleccionados)
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSelectAllModules}
              className="text-xs text-blue-600 hover:text-blue-800 underline"
            >
              Seleccionar todos
            </button>
            <button
              type="button"
              onClick={handleDeselectAllModules}
              className="text-xs text-red-600 hover:text-red-800 underline"
            >
              Deseleccionar todos
            </button>
          </div>
        </div>

        {/* Lista de Módulos */}
        <div className="border border-gray-300 rounded-lg max-h-96 overflow-y-auto">
          {moduleGroups.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No hay módulos disponibles
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {moduleGroups.map(group => (
                <div key={group.module.idModule} className="bg-white">
                  {/* Header del Módulo */}
                  <div className="flex items-center p-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={group.allSelected}
                      ref={input => {
                        if (input) input.indeterminate = group.someSelected;
                      }}
                      onChange={() => handleModuleToggle(group.module.idModule, group.allSelected)}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => toggleModule(group.module.idModule)}
                      className="flex-1 flex items-center justify-between ml-3 text-left"
                    >
                      <div>
                        <div className="font-medium text-gray-900">
                          {group.module.name}
                          <span className="ml-2 text-sm text-gray-500">
                            ({group.selectedCount}/{group.totalCount})
                          </span>
                        </div>
                        {group.module.description && (
                          <div className="text-xs text-gray-500 mt-1">
                            {group.module.description}
                          </div>
                        )}
                      </div>
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          expandedModules.has(group.module.idModule) ? 'rotate-90' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* Permisos del Módulo (Expandible) */}
                  {expandedModules.has(group.module.idModule) && (
                    <div className="bg-white">
                      {group.permissions.length === 0 ? (
                        <div className="p-3 text-sm text-gray-500 italic">
                          No hay permisos en este módulo
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {group.permissions.map(permission => (
                            <label
                              key={permission.idPermission}
                              className="flex items-start gap-3 p-3 pl-8 hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={selectedPermissions.includes(permission.idPermission)}
                                onChange={() => handlePermissionToggle(permission.idPermission)}
                                className="mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                              />
                              <div className="flex-1">
                                <div className="font-medium text-gray-900 text-sm">
                                  {permission.name}
                                </div>
                                {permission.description && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    {permission.description}
                                  </div>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={onSave} disabled={isSaving}>
          {isSaving ? (isEditing ? 'Guardando...' : 'Creando...') : (isEditing ? 'Guardar' : 'Crear')}
        </Button>
      </div>
    </div>
  );
};