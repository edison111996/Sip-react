import React from 'react';

interface ButtonProps {
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'warning' | 'danger';
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;

}

export const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  variant = 'primary', 
  children, 
  className = '',
  disabled = false,
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500 text-white shadow-md',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-700',
    warning: 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-sm',
    danger: 'bg-gradient-to-r from-red-600 to-red-400 hover:from-red-700 hover:to-red-500 text-white shadow-md'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 xl:px-6 2xl:px-8 py-2 xl:py-2.5 2xl:py-3 text-sm xl:text-base 2xl:text-lg rounded-lg font-semibold transition-all duration-200 ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};