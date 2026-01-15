// components/Select.jsx
import React from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = React.forwardRef(({ 
  className = '', 
  children, 
  icon: Icon,
  error = null,
  ...props 
}, ref) => {
  return (
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 dark:text-gray-500">
          <Icon className="h-5 w-5" />
        </div>
      )}

      <select 
        ref={ref}
        className={`
          appearance-none
          w-full rounded-md border border-gray-300 dark:border-gray-700 
          bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm
          focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400
          disabled:cursor-not-allowed disabled:opacity-50
          ${Icon ? 'pl-10' : 'pl-4'} pr-10 py-2
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
          ${className}
        `}
        {...props}
      >
        {children}
      </select>
      
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 dark:text-gray-500">
        <ChevronDown className="h-5 w-5" />
      </div>
      
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
