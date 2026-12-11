import React from 'react';
import { X } from 'lucide-react';

export const StatCard = ({ title, value, icon: Icon, subtitle }) => (
  <div className="h-full bg-white rounded-xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-amber-300 transition-all p-5 flex items-center justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1 font-sans">{value}</p>
      {subtitle && <p className="text-xs text-amber-800 mt-1 font-medium">{subtitle}</p>}
    </div>
    <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
      <Icon className="h-5 w-5 text-amber-800" />
    </div>
  </div>
);

export const EditModal = ({ title, children, onSave, onCancel }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-stone-50">
        <h3 className="text-lg font-bold text-gray-900 font-sans">{title}</h3>
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto flex-1">{children}</div>
      <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-stone-50">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="px-5 py-2 text-sm font-semibold bg-amber-800 text-white rounded-lg hover:bg-amber-900 transition-colors shadow-sm"
        >
          Save Changes
        </button>
      </div>
    </div>
  </div>
);

export const SectionHeader = ({ title, subtitle, buttonText, onButtonClick, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-gray-200">
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    <div className="flex items-center gap-3">
      {children}
      {buttonText && onButtonClick && (
        <button
          type="button"
          onClick={onButtonClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-800 text-white text-sm font-semibold rounded-lg hover:bg-amber-900 transition-colors shadow-sm"
        >
          {buttonText}
        </button>
      )}
    </div>
  </div>
);