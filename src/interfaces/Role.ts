// src/interfaces/Role.ts

export interface PermissionWithModule {
  idPermission: string;
  name: string;
  description?: string;
  moduleId?: string;
  moduleName?: string;
}

export interface Roles {
  idRole: string;
  name: string;
  description?: string;
  isSystem?: boolean;
  createdAt?: string;
  updatedAt?: string;
  permissions?: PermissionWithModule[];
}

export interface NewRoleData {
  name: string;
}

export interface RolePermission {
  idRolePermission: string;
  idRole: string;
  idPermission: string;
}

export interface RolesTableProps {
  roles: Roles[];
  onEdit: (role: Roles) => void;
}
