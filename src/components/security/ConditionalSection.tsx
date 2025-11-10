import React from 'react';
import type { ReactNode } from 'react';
import { usePermissions } from '../../hooks/usePermissions';

interface ConditionalSectionProps {
  children: ReactNode;
  title: string;
  icon: ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}

/**
 * Componente que muestra una sección del menú solo si al menos uno de sus hijos es visible.
 * Verifica los permisos de cada hijo (ProtectedMenuItem) antes de renderizar la sección.
 */
export const ConditionalSection: React.FC<ConditionalSectionProps> = ({
  children,
  title,
  icon,
  isExpanded,
  onToggle,
}) => {
  const { hasAnyPermission, loading } = usePermissions();
  
  console.log(`[ConditionalSection] ${title}: Componente renderizado`);

  // Filtramos los hijos que son ProtectedMenuItem y extraemos sus permisos requeridos
  const hasAnyVisibleChild = React.useMemo(() => {
    if (loading) {
      console.log(`[ConditionalSection] ${title}: Cargando permisos...`);
      return false;
    }

    const visibleChildren = React.Children.toArray(children).filter((child) => {
      // Verificamos si el hijo es un ProtectedMenuItem
      if (React.isValidElement(child) && child.type) {
        const childProps = child.props as any;
        
        // Si el hijo tiene requiredPermissions, verificamos si el usuario tiene al menos uno
        if (childProps.requiredPermissions && Array.isArray(childProps.requiredPermissions)) {
          const hasPermission = hasAnyPermission(childProps.requiredPermissions);
          console.log(`[ConditionalSection] ${title}: Verificando permisos`, {
            permissions: childProps.requiredPermissions,
            hasPermission
          });
          return hasPermission;
        }
        
        // Si no tiene requiredPermissions, lo consideramos visible por defecto
        console.log(`[ConditionalSection] ${title}: Sin permisos requeridos, visible por defecto`);
        return true;
      }
      
      return false;
    });

    console.log(`[ConditionalSection] ${title}: Hijos visibles: ${visibleChildren.length}`);
    return visibleChildren.length > 0;
  }, [children, hasAnyPermission, loading, title]);

  // Si no hay ningún hijo visible, no renderizamos nada
  if (!hasAnyVisibleChild) {
    console.log(`[ConditionalSection] ${title}: Ocultando sección (no hay hijos visibles)`);
    return null;
  }

  console.log(`[ConditionalSection] ${title}: Mostrando sección`);

  return (
    <div className="space-y-1">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full px-3 xl:px-4 2xl:px-5 py-2 xl:py-3 2xl:py-4 text-sm xl:text-base 2xl:text-lg font-medium text-gray-700 rounded-lg hover:bg-gray-100 group"
      >
        <div className="flex items-center">
          <span className="text-gray-400 group-hover:text-gray-500 mr-3 xl:mr-4 2xl:mr-5">
            {icon}
          </span>
          {title}
        </div>
        <svg
          className={`w-4 h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6 transition-transform ${
            isExpanded ? 'transform rotate-90' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="ml-6 xl:ml-8 2xl:ml-10 space-y-1 xl:space-y-2 2xl:space-y-3">
          {children}
        </div>
      )}
    </div>
  );
};
