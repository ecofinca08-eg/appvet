
import React from 'react';

type Option = {
    id: number | string;
    name: string;
    [key: string]: any;
};

interface DropdownProps {
    label: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: Option[];
    placeholder: string;
    disabled?: boolean;
    showSelectAll?: boolean;
    selectAllText?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
    label, value, onChange, options, placeholder,
    disabled = false, showSelectAll = false, selectAllText = "الكل"
}) => {
    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full p-2.5 border border-slate-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed transition duration-150"
            >
                <option value="">{placeholder}</option>
                {showSelectAll && <option value="__ALL__">{selectAllText}</option>}
                
                {options.map(option => (
                    <option key={option.id} value={option.id}>
                        {option.name} 
                        {option.idCard && ` (${option.idCard})`}
                        {option.count !== undefined && ` [${option.count}]`}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default Dropdown;
