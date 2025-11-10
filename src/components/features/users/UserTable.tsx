import React from 'react';
import type { UserTableProps } from '../../../types';
import { Button } from '../../ui/Button';
import { PermissionGate } from '../../security/RequirePermission';



export const UserTable: React.FC<UserTableProps> = ({ 
  usuarios, 
  onEdit, 
  onDelete,
  currentUserId 
}) => {
  const getRoleBadgeColor = (roleOrId: string | undefined) => {
    // Si es un GUID, necesitamos el nombre del rol
    // Por ahora usamos un color por defecto
    if (!roleOrId) return 'bg-gray-100 text-gray-800 border-gray-200';
    
    const role = roleOrId;
    switch (role) {
      case 'Admin':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'SuperAdmin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Manager':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-left text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Usuario
            </th>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-left text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Rol
            </th>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-right text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {usuarios.map((usuario) => (
            <tr 
              key={usuario.idUser}
              className="hover:bg-gray-50 transition-colors"
            >
              <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10 xl:h-12 xl:w-12 2xl:h-14 2xl:w-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm xl:text-base 2xl:text-lg">
                      {usuario.username.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="ml-4 xl:ml-5 2xl:ml-6">
                    <div className="text-sm xl:text-base 2xl:text-lg font-medium text-gray-900">
                      {usuario.username}
                      {usuario.idUser === currentUserId && (
                        <span className="ml-2 text-xs xl:text-sm 2xl:text-base text-blue-600 font-semibold">
                          (Tú)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6 whitespace-nowrap">
                <span className={`px-3 xl:px-4 2xl:px-5 py-1 xl:py-1.5 2xl:py-2 inline-flex text-xs xl:text-sm 2xl:text-base leading-5 font-semibold rounded-full border ${getRoleBadgeColor(usuario.role)}`}>
                  {usuario.role}
                </span>
              </td>
              <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6 whitespace-nowrap text-right text-sm xl:text-base 2xl:text-lg font-medium space-x-2 xl:space-x-3 2xl:space-x-4">
                {/* Solo mostrar botón Editar si tiene permiso */}
                <PermissionGate permissions={["usuarios.edit", "Editar Usuario"]}>
                  <Button
                    variant="secondary"
                    onClick={() => onEdit(usuario)}
                    className="inline-flex items-center"
                  >
                    ✏️ Editar
                  </Button>
                </PermissionGate>
                
                {/* Solo mostrar botón Eliminar si tiene permiso y no es el usuario actual */}
                {usuario.idUser !== currentUserId && (
                  <PermissionGate permission="usuarios.delete">
                    <Button
                      variant="danger"
                      onClick={() => onDelete(usuario.idUser)}
                      className="inline-flex items-center"
                    >
                      🗑️ Eliminar
                    </Button>
                  </PermissionGate>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};