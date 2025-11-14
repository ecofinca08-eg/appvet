
import React, { Fragment } from 'react';

interface ConfirmationModalProps {
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
             onClick={onCancel}>
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full text-right transform transition-all duration-300 scale-95 animate-scale-in"
                 onClick={(e) => e.stopPropagation()}>
                <style>{`
                    @keyframes scale-in {
                        from { transform: scale(0.95); opacity: 0; }
                        to { transform: scale(1); opacity: 1; }
                    }
                    .animate-scale-in { animation: scale-in 0.2s ease-out forwards; }
                `}</style>
                <p className="text-lg text-slate-800 mb-6">{message}</p>
                <div className="flex justify-start gap-3">
                    <button
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        onClick={onConfirm}>
                        نعم، حذف
                    </button>
                    <button
                        className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                        onClick={onCancel}>
                        إلغاء
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
