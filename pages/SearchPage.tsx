
import React, { useState, useMemo } from 'react';
import type { Village, Farmer, Cow } from '../types';
import Section from '../components/Section';
import FormInput from '../components/FormInput';

interface SearchPageProps {
    villages: Village[];
    farmers: Farmer[];
    cows: Cow[];
}

const SearchPage: React.FC<SearchPageProps> = ({ villages, farmers, cows }) => {
    const [searchQuery, setSearchQuery] = useState("");

    const { farmerResults, cowResults } = useMemo(() => {
        if (searchQuery.length < 2) return { farmerResults: [], cowResults: [] };
        const searchLower = searchQuery.toLowerCase();
        
        const fr = farmers.filter(f => 
            f.name.toLowerCase().includes(searchLower) ||
            (f.idCard || "").toLowerCase().includes(searchLower)
        );
        
        const cr = cows.filter(c => 
            c.badgeNumber.toLowerCase().includes(searchLower)
        );
        return { farmerResults: fr, cowResults: cr };
    }, [searchQuery, farmers, cows]);

    const getVillageName = (id: number) => villages.find(v => v.id === id)?.name || "غير محدد";
    const getFarmer = (id: number) => farmers.find(f => f.id === id);

    return (
        <Section title="بحث شامل">
            <FormInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم، الرقم التعريفي للفلاح، أو رقم البدج..."
                autoFocus
            />
            
            <div className="space-y-8 pt-4">
                {farmerResults.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-slate-700 border-b pb-2">نتائج مطابقة لبيانات الفلاح:</h3>
                        {farmerResults.map(farmer => {
                            const farmerCows = cows.filter(c => c.farmerId === farmer.id);
                            return (
                                <div key={farmer.id} className="p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
                                    <h4 className="font-semibold text-xl text-green-700">{farmer.name} <span className="text-lg font-normal text-slate-600 mr-2">({farmer.idCard || 'لا يوجد رقم'})</span></h4>
                                    <p className="text-sm text-slate-500 mb-3">القرية: {getVillageName(farmer.villageId)}</p>
                                    <h5 className="font-semibold text-slate-800 mb-2">البدجات المسجلة ({farmerCows.length}):</h5>
                                    {farmerCows.length > 0 ? (
                                        <ul className="list-disc list-inside space-y-1 pr-2">
                                            {farmerCows.map(cow => <li key={cow.id} className="font-mono text-slate-700">{cow.badgeNumber}</li>)}
                                        </ul>
                                    ) : <p className="text-slate-500 italic">لا توجد بدجات.</p>}
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {cowResults.length > 0 && (
                     <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-slate-700 border-b pb-2">نتائج مطابقة لرقم البدج:</h3>
                        {cowResults.map(cow => {
                            const farmer = getFarmer(cow.farmerId);
                            return (
                                <div key={cow.id} className="p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
                                    <h4 className="font-semibold text-xl text-green-700 font-mono">{cow.badgeNumber}</h4>
                                    {farmer ? (
                                        <>
                                            <p className="text-slate-700">الفلاح: {farmer.name} ({farmer.idCard || 'لا يوجد رقم'})</p>
                                            <p className="text-sm text-slate-500">القرية: {getVillageName(farmer.villageId)}</p>
                                        </>
                                    ) : <p className="text-slate-700">الفلاح: غير محدد</p>}
                                </div>
                            );
                        })}
                    </div>
                )}
                
                {searchQuery.length > 1 && farmerResults.length === 0 && cowResults.length === 0 && (
                    <p className="text-slate-500 text-center py-4">لا توجد نتائج مطابقة للبحث.</p>
                )}
            </div>
        </Section>
    );
};

export default SearchPage;
