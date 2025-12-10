import React from 'react';
import { CheckCircle, X } from 'lucide-react';

const SuccessAlert = ({ message, onClose }) => {
    if (!message) return null;

    return (
        <div className="rounded-md bg-green-50 p-4 mb-4">
            <div className="flex">
                <div className="flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3 flex-1">
                    <p className="text-sm font-medium text-green-800">{message}</p>
                </div>
                {onClose && (
                    <div className="ml-auto pl-3">
                        <button
                            type="button"
                            className="inline-flex rounded-md bg-green-50 p-1.5 text-green-500 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 focus:ring-offset-green-50"
                            onClick={onClose}
                        >
                            <span className="sr-only">Dismiss</span>
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SuccessAlert;