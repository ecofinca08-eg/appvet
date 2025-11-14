
import React, { useState, useEffect, useCallback, Fragment } from 'react';
import type { Village, Farmer, Cow } from './types';
import * as db from './services/db';
import TabButton from './components/TabButton';
import DataEntryPage from './pages/DataEntryPage';
import ReportPage from './pages/ReportPage';
import SearchPage from './pages/SearchPage';
import ManageVillagesPage from './pages/ManageVillagesPage';
import ManageFarmersPage from './pages/ManageFarmersPage';
import ConfirmationModal from './components/ConfirmationModal';
import Icon from './components/Icon';

type Tab = 'entry' | 'report' | 'search' | 'villages' | 'farmers';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('entry');
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [villages, setVillages] = useState<Village[]>([]);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [cows, setCows] = useState<Cow[]>([]);

    const [confirmState, setConfirmState] = useState<{ isOpen: boolean, message: string, onConfirm: () => void }>({
        isOpen: false,
        message: '',
        onConfirm: () => {},
    });

    const openConfirmation = (message: string, onConfirm: () => void) => {
        setConfirmState({ isOpen: true, message, onConfirm });
    };

    const closeConfirmation = () => {
        setConfirmState({ isOpen: false, message: '', onConfirm: () => {} });
    };

    const handleConfirm = () => {
        confirmState.onConfirm();
        closeConfirmation();
    };

    const fetchData = useCallback(async () => {
        try {
            const { villages, farmers, cows } = await db.getAllData();
            setVillages(villages);
            setFarmers(farmers);
            setCows(cows);
        } catch (err) {
            console.error("Failed to fetch data:", err);
            setError("فشل في تحميل البيانات من قاعدة البيانات المحلية.");
        }
    }, []);

    useEffect(() => {
        const initialize = async () => {
            setLoading(true);
            try {
                await db.initializeDB();
                await fetchData();
            } catch (err) {
                console.error("Failed to initialize database:", err);
                setError("فشل في تهيئة قاعدة البيانات المحلية.");
            } finally {
                setLoading(false);
            }
        };
        initialize();
    }, [fetchData]);

    // Data mutation handlers
    const handleAddVillage = async (name: string) => { await db.addVillage(name); await fetchData(); };
    const handleUpdateVillage = async (id: number, name: string) => { await db.updateVillage(id, name); await fetchData(); };
    const handleDeleteVillage = (id: number) => {
        openConfirmation(
            "هل أنت متأكد؟ سيتم حذف القرية فقط وليس الفلاحين بداخلها.",
            async () => { await db.deleteVillage(id); await fetchData(); }
        );
    };

    const handleAddFarmer = async (farmer: Omit<Farmer, 'id'>) => { await db.addFarmer(farmer); await fetchData(); };
    const handleUpdateFarmer = async (id: number, updates: Partial<Farmer>) => { await db.updateFarmer(id, updates); await fetchData(); };
    const handleDeleteFarmer = (id: number) => {
        openConfirmation(
            "هل أنت متأكد؟ سيتم حذف الفلاح فقط وليس بدجاته.",
            async () => { await db.deleteFarmer(id); await fetchData(); }
        );
    };

    const handleAddCow = async (cow: Omit<Cow, 'id'>) => { await db.addCow(cow); await fetchData(); };
    const handleUpdateCow = async (id: number, badgeNumber: string) => { await db.updateCow(id, badgeNumber); await fetchData(); };
    const handleDeleteCow = async (id: number) => { await db.deleteCow(id); await fetchData(); };

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-slate-100 text-slate-700">
                <Icon name="server-outline" className="text-5xl animate-pulse text-green-600 mb-4" />
                <h1 className="text-2xl font-bold">لوحة تحكم إدارة الماشية</h1>
                <p className="text-lg mt-2">جاري تحميل قاعدة البيانات المحلية...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-red-50 text-red-700">
                <Icon name="cloud-offline-outline" className="text-5xl mb-4" />
                <h1 className="text-2xl font-bold">حدث خطأ</h1>
                <p className="text-lg mt-2">{error}</p>
            </div>
        );
    }

    return (
        <Fragment>
            <ConfirmationModal 
                isOpen={confirmState.isOpen}
                message={confirmState.message}
                onConfirm={handleConfirm}
                onCancel={closeConfirmation}
            />
            <div className="min-h-screen">
                <header className="bg-white/80 backdrop-blur-lg shadow-md w-full p-4 fixed top-0 right-0 z-20 border-b border-slate-200">
                    <div className="max-w-7xl mx-auto flex justify-center items-center gap-1 md:gap-2 flex-wrap">
                        <TabButton icon="home-outline" label="الرئيسية (إدخال)" isActive={activeTab === 'entry'} onClick={() => setActiveTab('entry')} />
                        <TabButton icon="document-text-outline" label="التقارير (PDF)" isActive={activeTab === 'report'} onClick={() => setActiveTab('report')} />
                        <TabButton icon="search-outline" label="البحث" isActive={activeTab === 'search'} onClick={() => setActiveTab('search')} />
                        <TabButton icon="map-outline" label="إدارة القرى" isActive={activeTab === 'villages'} onClick={() => setActiveTab('villages')} />
                        <TabButton icon="people-outline" label="إدارة الفلاحين" isActive={activeTab === 'farmers'} onClick={() => setActiveTab('farmers')} />
                    </div>
                </header>

                <main className="max-w-7xl mx-auto pt-32 sm:pt-24 pb-10 px-4">
                    {activeTab === 'entry' && (
                        <DataEntryPage
                            villages={villages}
                            farmers={farmers}
                            cows={cows}
                            onAddCow={handleAddCow}
                            onUpdateCow={handleUpdateCow}
                            onDeleteCow={handleDeleteCow}
                        />
                    )}
                    {activeTab === 'report' && <ReportPage villages={villages} farmers={farmers} cows={cows} />}
                    {activeTab === 'search' && <SearchPage villages={villages} farmers={farmers} cows={cows} />}
                    {activeTab === 'villages' && (
                        <ManageVillagesPage
                            villages={villages}
                            farmers={farmers}
                            cows={cows}
                            onAddVillage={handleAddVillage}
                            onUpdateVillage={handleUpdateVillage}
                            onDeleteVillage={handleDeleteVillage}
                        />
                    )}
                    {activeTab === 'farmers' && (
                        <ManageFarmersPage
                            villages={villages}
                            farmers={farmers}
                            cows={cows}
                            onAddFarmer={handleAddFarmer}
                            onUpdateFarmer={handleUpdateFarmer}
                            onDeleteFarmer={handleDeleteFarmer}
                        />
                    )}
                </main>
            </div>
        </Fragment>
    );
};

export default App;
