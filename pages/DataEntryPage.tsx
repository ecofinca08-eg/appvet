
import React, { useState, Fragment, useMemo } from 'react';
import type { Village, Farmer, Cow } from '../types';
import Section from '../components/Section';
import Dropdown from '../components/Dropdown';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import Icon from '../components/Icon';

interface DataEntryPageProps {
    villages: Village[];
    farmers: Farmer[];
    cows: Cow[];
    onAddCow: (cow: Omit<Cow, 'id'>) => Promise<void>;
    onUpdateCow: (id: number, badgeNumber: string) => Promise<void>;
    onDeleteCow: (id: number) => Promise<void>;
}

const DataEntryPage: React.FC<DataEntryPageProps> = ({
    villages, farmers, cows, onAddCow, onUpdateCow, onDeleteCow
}) => {
    const [selectedVillage, setSelectedVillage] = useState<string>("");
    const [selectedFarmer, setSelectedFarmer] = useState<string>("");
    const [newBadgeNumber, setNewBadgeNumber] = useState<string>("");
    const [editingCow, setEditingCow] = useState<Cow | null>(null);

    const filteredFarmers = useMemo(() => 
        selectedVillage ? farmers.filter(f => f.villageId === parseInt(selectedVillage)) : [],
        [farmers, selectedVillage]
    );

    const filteredCows = useMemo(() =>
        selectedFarmer ? cows.filter(c => c.farmerId === parseInt(selectedFarmer)) : [],
        [cows, selectedFarmer]
    );

    const farmersForDropdown = useMemo(() => filteredFarmers.map(f => ({
        ...f,
        count: cows.filter(c => c.farmerId === f.id).length
    })), [filteredFarmers, cows]);

    const currentFarmer = useMemo(() => 
        selectedFarmer ? farmers.find(f => f.id === parseInt(selectedFarmer)) : null,
        [farmers, selectedFarmer]
    );

    const handleAddCow = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBadgeNumber || !selectedFarmer) return;
        onAddCow({ badgeNumber: newBadgeNumber, farmerId: parseInt(selectedFarmer) });
        setNewBadgeNumber("");
    };

    const handleUpdateCow = () => {
        if (!editingCow) return;
        onUpdateCow(editingCow.id, editingCow.badgeNumber);
        setEditingCow(null);
    };

    const toggleEditCow = (cow: Cow) => {
        if (editingCow && editingCow.id === cow.id) {
            handleUpdateCow();
        } else {
            setEditingCow({ ...cow });
        }
    };
    
    return (
        <div className="space-y-6">
            <Section title="1. اختر القرية والفلاح">
                <div className="grid md:grid-cols-2 gap-6">
                    <Dropdown
                        label="اختر القرية:"
                        value={selectedVillage}
                        onChange={(e) => {
                            setSelectedVillage(e.target.value);
                            setSelectedFarmer("");
                        }}
                        options={villages}
                        placeholder="اختر قرية..."
                    />
                    <Dropdown
                        label="اختر الفلاح:"
                        value={selectedFarmer}
                        onChange={(e) => setSelectedFarmer(e.target.value)}
                        options={farmersForDropdown}
                        placeholder={selectedVillage ? "اختر فلاحاً..." : "اختر قرية أولاً"}
                        disabled={!selectedVillage}
                    />
                </div>
            </Section>

            {selectedFarmer && currentFarmer && (
                <Section title={`2. بدجات الفلاح: ${currentFarmer.name} (${currentFarmer.idCard || 'لا يوجد رقم'})`}>
                    <form onSubmit={handleAddCow} className="flex flex-col sm:flex-row gap-3 pb-4 border-b border-slate-200">
                        <FormInput
                            value={newBadgeNumber}
                            onChange={(e) => setNewBadgeNumber(e.target.value)}
                            placeholder="أدخل رقم البدج الجديد"
                        />
                        <PrimaryButton type="submit">
                            <Icon name="add-outline" className="text-xl" />
                            <span>إضافة بدج</span>
                        </PrimaryButton>
                    </form>

                    <ul className="space-y-3 pt-4">
                        {filteredCows.length === 0 ? (
                            <li className="text-slate-500 text-center py-4 border border-dashed rounded-lg">
                                لا توجد بدجات مسجلة لهذا الفلاح.
                            </li>
                        ) : (
                            filteredCows.map(cow => (
                                <li key={cow.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                    {editingCow && editingCow.id === cow.id ? (
                                        <FormInput
                                            value={editingCow.badgeNumber}
                                            onChange={(e) => setEditingCow({ ...editingCow, badgeNumber: e.target.value })}
                                            autoFocus
                                        />
                                    ) : (
                                        <span className="font-mono text-base font-medium text-slate-800">{`بدج رقم: ${cow.badgeNumber}`}</span>
                                    )}
                                    <div className="flex gap-2">
                                        <button onClick={() => toggleEditCow(cow)} className={`p-2 text-xl rounded-lg text-white shadow-sm transition-colors duration-150 focus:outline-none ${editingCow && editingCow.id === cow.id ? 'bg-green-600 hover:bg-green-700' : 'bg-yellow-500 hover:bg-yellow-600'}`}>
                                            <Icon name={editingCow && editingCow.id === cow.id ? 'save-outline' : 'pencil-outline'} />
                                        </button>
                                        <button onClick={() => onDeleteCow(cow.id)} className="p-2 text-xl bg-red-600 text-white rounded-lg shadow-sm hover:bg-red-700 transition-colors duration-150 focus:outline-none">
                                            <Icon name="trash-outline" />
                                        </button>
                                    </div>
                                </li>
                            ))
                        )}
                    </ul>
                </Section>
            )}
        </div>
    );
};

export default DataEntryPage;
