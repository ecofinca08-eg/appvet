
import React, { useState } from 'react';
import type { Village, Farmer, Cow } from '../types';
import Section from '../components/Section';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import Icon from '../components/Icon';

interface ManageVillagesPageProps {
    villages: Village[];
    farmers: Farmer[];
    cows: Cow[];
    onAddVillage: (name: string) => Promise<void>;
    onUpdateVillage: (id: number, name: string) => Promise<void>;
    onDeleteVillage: (id: number) => void;
}

const ManageVillagesPage: React.FC<ManageVillagesPageProps> = ({
    villages, farmers, cows, onAddVillage, onUpdateVillage, onDeleteVillage
}) => {
    const [newVillageName, setNewVillageName] = useState("");
    const [editingVillage, setEditingVillage] = useState<Village | null>(null);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newVillageName) return;
        onAddVillage(newVillageName);
        setNewVillageName("");
    };
    
    const handleUpdate = () => {
        if (!editingVillage) return;
        onUpdateVillage(editingVillage.id, editingVillage.name);
        setEditingVillage(null);
    };

    const toggleEdit = (village: Village) => {
        if (editingVillage && editingVillage.id === village.id) {
            handleUpdate();
        } else {
            setEditingVillage({ ...village });
        }
    };

    return (
        <Section title="إدارة القرى">
            <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3 pb-4 border-b border-slate-200">
                <FormInput
                    value={newVillageName}
                    onChange={(e) => setNewVillageName(e.target.value)}
                    placeholder="اسم القرية الجديدة"
                />
                <PrimaryButton type="submit">إضافة قرية</PrimaryButton>
            </form>
            
            <ul className="space-y-3 pt-4">
                <h3 className="font-semibold text-slate-700">القرى المسجلة:</h3>
                {villages.length === 0 ? (
                    <li className="text-slate-500 text-center py-4 border border-dashed rounded-lg">لا توجد قرى مسجلة.</li>
                ) : (
                    villages.map(village => {
                        const farmersInVillage = farmers.filter(f => f.villageId === village.id);
                        const farmerIds = farmersInVillage.map(f => f.id);
                        const cowCount = cows.filter(c => farmerIds.includes(c.farmerId)).length;

                        return (
                            <li key={village.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                                {editingVillage && editingVillage.id === village.id ? (
                                    <FormInput
                                        value={editingVillage.name}
                                        onChange={(e) => setEditingVillage({ ...editingVillage, name: e.target.value })}
                                        autoFocus
                                    />
                                ) : (
                                    <div className="flex-grow flex items-center justify-between">
                                        <span className="text-base font-medium text-slate-800">{village.name}</span>
                                        <span className="text-sm font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full mr-4">
                                            {cowCount} بدج
                                        </span>
                                    </div>
                                )}
                                <div className="flex gap-2 mr-2">
                                    <button onClick={() => toggleEdit(village)} className={`p-2 text-xl rounded-lg text-white shadow-sm transition-colors duration-150 focus:outline-none ${editingVillage && editingVillage.id === village.id ? 'bg-green-600 hover:bg-green-700' : 'bg-yellow-500 hover:bg-yellow-600'}`}>
                                        <Icon name={editingVillage && editingVillage.id === village.id ? 'save-outline' : 'pencil-outline'} />
                                    </button>
                                    <button onClick={() => onDeleteVillage(village.id)} className="p-2 text-xl bg-red-600 text-white rounded-lg shadow-sm hover:bg-red-700 transition-colors duration-150 focus:outline-none">
                                        <Icon name="trash-outline" />
                                    </button>
                                </div>
                            </li>
                        );
                    })
                )}
            </ul>
        </Section>
    );
};

export default ManageVillagesPage;
