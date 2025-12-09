// src/components/ConfirmationModal.js

import React from "react";
import { BsExclamationTriangleFill } from "react-icons/bs";

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "ยืนยัน",
  cancelText = "ยกเลิก",
  confirmColor = "blue",'red', 'green', 'yellow', 'blue'
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const colorClasses = {
    red: {
      bg: "bg-red-600",
      hover: "hover:bg-red-700",
      iconBg: "bg-red-100",
      iconText: "text-red-600",
    },
    green: {
      bg: "bg-green-600",
      hover: "hover:bg-green-700",
      iconBg: "bg-green-100",
      iconText: "text-green-600",
    },
    yellow: {
      bg: "bg-yellow-500",
      hover: "hover:bg-yellow-600",
      iconBg: "bg-yellow-100",
      iconText: "text-yellow-600",
    },
    blue: {
      bg: "bg-blue-600",
      hover: "hover:bg-blue-700",
      iconBg: "bg-blue-100",
      iconText: "text-blue-600",
    },
  };

  const selectedColor = colorClasses[confirmColor] || colorClasses.blue;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-center z-[99999]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md m-4 p-8 text-center transform transition-all duration-300 ease-out animate-slideInModal"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${selectedColor.iconBg}`}
        >
          <BsExclamationTriangleFill
            className={`h-8 w-8 ${selectedColor.iconText}`}
            aria-hidden="true"
          />
        </div>

        <h3 className="text-2xl font-bold text-gray-900 mt-6 font-body">
          {title}
        </h3>

        <div className="mt-3">
          <p className="text-md text-gray-600 font-body">{message}</p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row-reverse gap-4">
          <button
            type="button"
            className={`w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-6 py-3 text-base font-semibold text-white transition-colors duration-300 ${selectedColor.bg} ${selectedColor.hover} focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              confirmText
            )}
          </button>
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-6 py-3 bg-white text-base font-semibold text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelText}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes slideInModal {
          from {
            opacity: 0;
            transform: translateY(-30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slideInModal {
          animation: slideInModal 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
      `}</style>
    </div>
  );
};

export default ConfirmationModal;
