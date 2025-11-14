
import React from 'react';
import Icon from './Icon';

interface TabButtonProps {
    label: string;
    icon: string;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick }) => {
    const activeClasses = 'bg-green-600 text-white shadow-lg';
    const inactiveClasses = 'bg-slate-200 text-slate-700 hover:bg-slate-300';
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 ${isActive ? activeClasses : inactiveClasses}`}
        >
            <Icon name={icon} />
            <span className="hidden sm:inline">{label}</span>
        </button>
    );
};

export default TabButton;
