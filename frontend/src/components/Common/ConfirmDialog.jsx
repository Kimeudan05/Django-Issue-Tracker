import React from 'react';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
    open,
    onClose,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'danger', // 'danger', 'warning', 'info'
}) => {
    if (!open) return null;

    const typeClasses = {
        danger: 'bg-red-100 border-red-200',
        warning: 'bg-yellow-100 border-yellow-200',
        info: 'bg-blue-100 border-blue-200',
    };

    const buttonClasses = {
        danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
        warning: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
        info: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
                <div className="p-6">
                    <div className="flex items-start">
                        <div className={`flex-shrink-0 h-12 w-12 rounded-lg ${typeClasses[type]} border flex items-center justify-center`}>
                            <AlertTriangle className={`h-6 w-6 ${type === 'danger' ? 'text-red-600' :
                                type === 'warning' ? 'text-yellow-600' :
                                    'text-blue-600'
                                }`} />
                        </div>
                        <div className="ml-4">
                            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                            <div className="mt-2">
                                <p className="text-sm text-gray-600">{message}</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary"
                        >
                            {cancelText}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className={`btn ${buttonClasses[type]} text-white`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;