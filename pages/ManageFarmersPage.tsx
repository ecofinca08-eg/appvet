
import React, { useState, useMemo } from 'react';
import type { Village, Farmer, Cow } from '../types';
import Section from '../components/Section';
import Dropdown from '../components/Dropdown';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import Icon from '../components/Icon';

interface ManageFarmersPageProps {
    villages: Village[];
    farmers: Farmer[];
    cows: Cow[];
    onAddFarmer: (farmer: Omit<Farmer, 'id'>) => Promise<void>;
    onUpdateFarmer: (id: number, updates: Partial<Farmer>) => Promise<void>;
    onDeleteFarmer: (id: number) => void;
}

const ManageFarmersPage: React.FC<ManageFarmersPageProps> = ({
    villages, farmers, cows, onAddFarmer, onUpdateFarmer, onDeleteFarmer
}) => {
    const [selectedVillage, setSelectedVillage] = useState<string>("");
    const [newFarmerName, setNewFarmerName] = useState("");
    const [newFarmerIdCard, setNewFarmerIdCard] = useState("");
    const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null);

    const filteredFarmers = useMemo(() => 
        selectedVillage ? farmers.filter(f => f.villageId === parseInt(selectedVillage)) : [],
        [farmers, selectedVillage]
    );

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFarmerName || !selectedVillage) return;
        onAddFarmer({ name: newFarmerName, idCard: newFarmerIdCard, villageId: parseInt(selectedVillage) });
        setNewFarmerName("");
        setNewFarmerIdCard("");
    };

    const handleUpdate = () => {
        if (!editingFarmer) return;
        onUpdateFarmer(editingFarmer.id, { name: editingFarmer.name, idCard: editingFarmer.idCard });
        setEditingFarmer(null);
    };

    const toggleEdit = (farmer: Farmer) => {
        if (editingFarmer && editingFarmer.id === farmer.id) {
            handleUpdate();
        } else {
            setEditingFarmer({ ...farmer });
        }
    };
    
    return (
        <Section title="إدارة الفلاحين">
            <Dropdown
                label="اختر قرية لإضافة الفلاحين أو عرضهم:"
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                options={villages}
                placeholder="اختر قرية..."
            />
            
            {selectedVillage && (
                <>
                    <form onSubmit={handleAdd} className="grid md:grid-cols-3 gap-3 pt-4 border-t border-slate-200 mt-4">
                        <FormInput value={newFarmerName} onChange={(e) => setNewFarmerName(e.target.value)} placeholder="اسم الفلاح الجديد" />
                        <FormInput value={newFarmerIdCard} onChange={(e) => setNewFarmerIdCard(e.target.value)} placeholder="رقم بطاقة التعريف" />
                        <PrimaryButton type="submit">إضافة فلاح</PrimaryButton>
                    </form>
                    
                    <ul className="space-y-3 pt-4">
                        <h3 className="font-semibold text-slate-700">الفلاحون المسجلون في هذه القرية:</h3>
                        {filteredFarmers.length === 0 ? (
                            <li className="text-slate-500 text-center py-4 border border-dashed rounded-lg">لا يوجد فلاحون مسجلون في هذه القرية.</li>
                        ) : (
                            filteredFarmers.map(farmer => {
                                const cowCount = cows.filter(c => c.farmerId === farmer.id).length;
                                return (
                                    <li key={farmer.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm gap-3">
                                        <div className="flex-grow w-full">
                                            {editingFarmer && editingFarmer.id === farmer.id ? (
                                                <div className="flex-grow space-y-2 md:space-y-0 md:flex md:gap-2">
                                                    <FormInput value={editingFarmer.name} onChange={(e) => setEditingFarmer({ ...editingFarmer, name: e.target.value })} autoFocus />
                                                    <FormInput value={editingFarmer.idCard || ''} onChange={(e) => setEditingFarmer({ ...editingFarmer, idCard: e.target.value })} placeholder="رقم بطاقة التعريف" />
                                                </div>
                                            ) : (
                                                <div className="flex justify-between items-center w-full">
                                                    <span className="text-base font-medium text-slate-800">{farmer.name} <span className="text-sm text-slate-500 mx-2">({farmer.idCard || 'لا يوجد رقم'})</span></span>
                                                    <span className="text-sm font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{cowCount} بدج</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2 mr-auto md:mr-0"> 
                                            <button onClick={() => toggleEdit(farmer)} className={`p-2 text-xl rounded-lg text-white shadow-sm transition-colors duration-150 focus:outline-none ${editingFarmer && editingFarmer.id === farmer.id ? 'bg-green-600 hover:bg-green-700' : 'bg-yellow-500 hover:bg-yellow-600'}`}>
                                                <Icon name={editingFarmer && editingFarmer.id === farmer.id ? 'save-outline' : 'pencil-outline'} />
                                            </button>
                                            <button onClick={() => onDeleteFarmer(farmer.id)} className="p-2 text-xl bg-red-600 text-white rounded-lg shadow-sm hover:bg-red-700 transition-colors duration-150 focus:outline-none">
                                                <Icon name="trash-outline" />
                                            </button>
                                        </div>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </>
            )}
        </Section>
    );
};

export default ManageFarmersPage;
