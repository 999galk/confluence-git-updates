'use client';
import React from 'react';

type SelectFilterProps = {
  label: string;
  id: string;
  dataLabel: string;
  defaultValue?: string;
  children?: React.ReactNode;
};

export default function SelectFilter({
  label,
  id,
  dataLabel,
  defaultValue,
  children
}: SelectFilterProps) {
  return (
    <div className="w-full sm:w-1/3 px-2">
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={`${id}Filter`} className="text-sm font-medium text-gray-700">
          {label}
        </label>
        <input
          type="checkbox"
          id={`${id}Checkbox`}
          data-label={dataLabel}
          defaultChecked
          className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded ml-2"
        />
      </div>
      <select
        id={`${id}Filter`}
        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        data-label={dataLabel}
        multiple
        defaultValue={defaultValue ? [defaultValue] : undefined}
      >
        {children}
      </select>
    </div>
  );
}
