
import React, { useState, useMemo } from 'react';
import type { Village, Farmer, Cow } from '../types';
import Section from '../components/Section';
import Dropdown from '../components/Dropdown';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import Icon from '../components/Icon';

// Access jsPDF and html2canvas from the global scope
const { jsPDF } = (window as any).jspdf;
const html2canvas = (window as any).html2canvas;

interface ReportPageProps {
    villages: Village[];
    farmers: Farmer[];
    cows: Cow[];
}

const ReportPage: React.FC<ReportPageProps> = ({ villages, farmers, cows }) => {
    const [selectedVillage, setSelectedVillage] = useState<string>("");
    const [reportSearch, setReportSearch] = useState<string>("");
    const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

    const handleDownloadPDF = () => {
        const input = document.getElementById('report-content');
        if (!input) return;

        setIsGeneratingPdf(true);
        const selectedVillageName = selectedVillage === "__ALL__" 
            ? "all-villages" 
            : villages.find(v => v.id === parseInt(selectedVillage))?.name || "report";

        html2canvas(input, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
            .then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const canvasWidth = canvas.width;
                const canvasHeight = canvas.height;
                const ratio = canvasWidth / canvasHeight;
                const pdfHeight = pdfWidth / ratio;

                pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth - 20, pdfHeight - 20);
                pdf.save(`report-${selectedVillageName.replace(/ /g, '_')}.pdf`);
            })
            .finally(() => {
                setIsGeneratingPdf(false);
            });
    };

    const reportContent = useMemo(() => {
        const villagesToRender = selectedVillage === "__ALL__" 
            ? villages 
            : (selectedVillage ? villages.filter(v => v.id === parseInt(selectedVillage)) : []);
        
        if (villagesToRender.length === 0) return null;

        const searchLower = reportSearch.toLowerCase();

        return villagesToRender.map(village => {
            const farmersForReport = farmers.filter(f => f.villageId === village.id);
            const farmerIdsForReport = farmersForReport.map(f => f.id);
            const totalCowsInVillage = cows.filter(c => farmerIdsForReport.includes(c.farmerId)).length;

            const filteredFarmers = !searchLower ? farmersForReport : farmersForReport.filter(farmer => {
                const farmerMatch = farmer.name.toLowerCase().includes(searchLower) || (farmer.idCard || "").toLowerCase().includes(searchLower);
                if (farmerMatch) return true;
                const cowMatch = cows.some(cow => cow.farmerId === farmer.id && cow.badgeNumber.toLowerCase().includes(searchLower));
                return cowMatch;
            });
            
            return (
                <div key={village.id} className="pt-8 first:pt-0">
                    <div className="flex justify-between items-center pb-4 border-b-2 border-slate-300 mb-4">
                        <h2 className="text-2xl font-bold text-slate-800">{village.name}</h2>
                        <span className="text-xl font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full">
                            {totalCowsInVillage}
                        </span>
                    </div>

                    {filteredFarmers.length === 0 ? (
                        <p className="text-slate-500 text-center py-4">{reportSearch ? "لا توجد نتائج مطابقة في هذه القرية." : "لا يوجد فلاحون مسجلون."}</p>
                    ) : (
                        filteredFarmers.map(farmer => {
                            const farmerCows = cows.filter(cow => cow.farmerId === farmer.id);
                            const cowsToShow = !searchLower ? farmerCows : farmerCows.filter(c => c.badgeNumber.toLowerCase().includes(searchLower));
                            if (reportSearch && !farmer.name.toLowerCase().includes(searchLower) && !(farmer.idCard || "").toLowerCase().includes(searchLower) && cowsToShow.length === 0) {
                                return null;
                            }
                            return (
                                <div key={farmer.id} className="pt-4 pb-6 border-b border-slate-200 last:border-b-0 break-inside-avoid">
                                    <h3 className="text-xl font-semibold text-green-800 mb-4 flex justify-between items-center">
                                        <span>{`الفلاح: ${farmer.name}`} <span className="text-lg font-normal text-slate-600 mr-2">({farmer.idCard || 'لا يوجد رقم'})</span></span>
                                        <span className="text-base font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{farmerCows.length}</span>
                                    </h3>
                                    {cowsToShow.length > 0 ? (
                                        <ul className="space-y-2 mr-4">
                                            {cowsToShow.map(cow => (
                                                <li key={cow.id} className="font-mono text-base text-slate-800 bg-slate-100 border-r-4 border-slate-400 rounded-sm px-3 py-2">{cow.badgeNumber}</li>
                                            ))}
                                        </ul>
                                    ) : <p className="text-sm text-slate-500 italic mr-4">لا توجد بدجات مسجلة.</p>}
                                </div>
                            );
                        })
                    )}
                </div>
            );
        });
    }, [villages, farmers, cows, selectedVillage, reportSearch]);

    const reportTitle = selectedVillage === "__ALL__" 
        ? "تقرير شامل لجميع القرى" 
        : (villages.find(v => v.id === parseInt(selectedVillage))?.name || "التقارير");

    return (
        <div className="space-y-6">
            <Section title="1. اختر قرية لعرض التقرير">
                <div className="grid md:grid-cols-4 gap-6 items-end">
                    <div className="md:col-span-2">
                        <Dropdown
                            label="اختر القرية:"
                            value={selectedVillage}
                            onChange={(e) => {
                                setSelectedVillage(e.target.value);
                                setReportSearch("");
                            }}
                            options={villages}
                            placeholder="اختر قرية..."
                            showSelectAll={true}
                            selectAllText="--- عرض جميع القرى ---"
                        />
                    </div>
                    <div className="md:col-span-1">
                         <label className="block text-sm font-medium text-slate-700 mb-1">ابحث في التقرير:</label>
                        <FormInput
                            value={reportSearch}
                            onChange={(e) => setReportSearch(e.target.value)}
                            placeholder="اسم، رقم، بدج..."
                            disabled={!selectedVillage}
                        />
                    </div>
                    <PrimaryButton onClick={handleDownloadPDF} disabled={!selectedVillage || isGeneratingPdf} className="md:col-span-1">
                        <Icon name={isGeneratingPdf ? "sync-outline" : "download-outline"} className={`text-xl ${isGeneratingPdf ? 'animate-spin' : ''}`} />
                        {isGeneratingPdf ? "جاري الإنشاء..." : "تحميل PDF"}
                    </PrimaryButton>
                </div>
            </Section>

            {selectedVillage && (
                <Section title={reportTitle}>
                    <div id="report-content" className="p-2 sm:p-4">
                        {reportContent}
                    </div>
                </Section>
            )}
        </div>
    );
};

export default ReportPage;
