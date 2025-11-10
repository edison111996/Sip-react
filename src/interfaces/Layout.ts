// src/interfaces/Layout.ts

export interface MenuItem {
  name: string;
  path: string;
  icon?: React.ReactNode;
  permission?: string;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
  icon?: React.ReactNode;
}
