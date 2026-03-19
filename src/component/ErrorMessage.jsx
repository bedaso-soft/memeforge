import React from 'react';

const ErrorMessage = ({ message, onDismiss }) => {
  return (
    <div className="fixed top-4 right-4 z-50 animate-slideIn">
      <div className="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3">
        <span className="text-xl">⚠️</span>
        <p className="flex-1">{message}</p>
        <button 
          onClick={onDismiss}
          className="hover:bg-red-600 rounded-full p-1 transition"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default ErrorMessage;