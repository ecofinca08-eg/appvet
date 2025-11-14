
import React from 'react';

interface FormInputProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder: string;
    type?: string;
    disabled?: boolean;
    autoFocus?: boolean;
}

const FormInput: React.FC<FormInputProps> = ({ 
    value, onChange, placeholder, type = "text", disabled = false, autoFocus = false 
}) => {
    return (
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            className="flex-grow p-2.5 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-slate-100 w-full transition duration-150"
        />
    );
};

export default FormInput;
