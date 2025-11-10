import React from "react";

const NoAccessPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold text-red-600 mb-4">Acceso Denegado</h1>
      <p className="text-lg text-gray-700 mb-8">No tienes permisos para acceder a este módulo.</p>
      <a href="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 font-semibold transition">Volver al inicio</a>
    </div>
  );
};

export default NoAccessPage;
