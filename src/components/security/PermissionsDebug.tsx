import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';

/**
 * Componente de debug para mostrar permisos del usuario actual
 * Úsalo temporalmente en Home.tsx para verificar que funciona
 */
export function PermissionsDebug() {
  const { user } = useAuth();
  const { permissions, modules, loading, error } = usePermissions();
  const [expanded, setExpanded] = useState(false);

  if (!user) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setExpanded(!expanded)}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700"
      >
        🔍 Debug Permisos
      </button>

      {expanded && (
        <div className="absolute bottom-16 right-0 w-96 max-h-96 overflow-auto bg-white border border-gray-300 rounded-lg shadow-xl p-4">
          <h3 className="font-bold text-lg mb-2">Usuario Actual</h3>
          <pre className="bg-gray-100 p-2 rounded text-xs mb-4">
            {JSON.stringify(user, null, 2)}
          </pre>

          {loading && <p className="text-blue-600">Cargando permisos...</p>}
          
          {error && (
            <div className="bg-red-50 text-red-800 p-2 rounded mb-4">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <h3 className="font-bold text-lg mb-2">
                Módulos ({modules.length})
              </h3>
              <ul className="list-disc list-inside mb-4">
                {modules.map((m: any) => (
                  <li key={m.idModule} className="text-sm">
                    <strong>{m.name}</strong>
                    <ul className="ml-4 list-circle">
                      {m.permissions?.map((p: any) => (
                        <li key={p.idPermission} className="text-xs text-gray-600">
                          {p.name}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>

              <h3 className="font-bold text-lg mb-2">
                Todos los Permisos ({permissions.length})
              </h3>
              <ul className="list-disc list-inside text-xs text-gray-600">
                {permissions.map((p: any) => (
                  <li key={p.idPermission}>{p.name}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
