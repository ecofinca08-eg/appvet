
import React from 'react';

interface SectionProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

const Section: React.FC<SectionProps> = ({ title, children, className = '' }) => {
    return (
        <section className={`w-full p-4 sm:p-6 bg-white rounded-xl shadow-lg border border-slate-200 ${className}`}>
            <h2 className="text-xl font-bold mb-4 text-slate-800 pb-3 border-b border-slate-200">
                {title}
            </h2>
            <div className="space-y-4">
                {children}
            </div>
        </section>
    );
};

export default Section;
