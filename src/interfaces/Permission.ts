// src/interfaces/Permission.ts

export interface Permission {
  idPermission: string;
  name: string;
  description?: string;
  moduleId?: string;
}

export interface Module {
  idModule: string;
  name: string;
  description?: string;
  permissions?: Permission[];
}

export interface RolePermission {
  idRolePermission: string;
  roleId: string;  // Backend usa roleId, no idRole
  roleName?: string;
  permissionId: string;  // Backend usa permissionId, no idPermission
  permissionName?: string;
  permission?: Permission;
}

export interface PermissionsCache {
  [roleKey: string]: {
    permissions: Permission[];
    modules: Module[];
    rolePermissions: RolePermission[];
    timestamp: number;
    loading?: boolean;
  };
}

export interface Role {
  idRole: string;
  name: string;
}
