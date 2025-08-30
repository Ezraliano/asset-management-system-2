
import React from 'react';
import { DownloadIcon } from './icons';
import { useTranslation } from '../hooks/useTranslation';

interface ReportCardProps { 
    title: string;
    description: string;
    onExport: (format: 'CSV' | 'Excel') => void;
}

const ReportCard: React.FC<ReportCardProps> = ({ title, description, onExport }) => {
    const { t } = useTranslation();

    return (
        <div className="bg-white p-6 rounded-xl shadow-md flex flex-col justify-between">
            <div>
                <h3 className="text-xl font-bold text-dark-text">{title}</h3>
                <p className="text-medium-text mt-2">{description}</p>
            </div>
            <div className="mt-6 flex space-x-3">
                <button onClick={() => onExport('CSV')} className="flex-1 flex items-center justify-center bg-secondary text-white px-4 py-2 rounded-lg shadow hover:bg-green-600 transition-colors">
                    <DownloadIcon />
                    <span className="ml-2">{t('reports.export_csv')}</span>
                </button>
                 <button onClick={() => onExport('Excel')} className="flex-1 flex items-center justify-center bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-colors">
                    <DownloadIcon />
                    <span className="ml-2">{t('reports.export_excel')}</span>
                </button>
            </div>
        </div>
    );
};


const ReportView: React.FC = () => {
    const { t } = useTranslation();
    
    const handleExport = (reportTitle: string, format: 'CSV' | 'Excel') => {
        console.log(`Exporting ${reportTitle} report as ${format}...`);
        alert(t('reports.alert_initiated', { reportTitle, format }));
    };

    const reports = [
        {
            key: 'full_asset',
            title: t('reports.cards.full_asset.title'),
            description: t('reports.cards.full_asset.description'),
        },
        {
            key: 'maintenance',
            title: t('reports.cards.maintenance.title'),
            description: t('reports.cards.maintenance.description'),
        },
        {
            key: 'audit',
            title: t('reports.cards.audit.title'),
            description: t('reports.cards.audit.description'),
        },
        {
            key: 'damage_loss',
            title: t('reports.cards.damage_loss.title'),
            description: t('reports.cards.damage_loss.description'),
        },
        {
            key: 'depreciation',
            title: t('reports.cards.depreciation.title'),
            description: t('reports.cards.depreciation.description'),
        },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-4xl font-bold text-dark-text">{t('reports.title')}</h1>
            <p className="text-lg text-medium-text">{t('reports.description')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map(report => (
                    <ReportCard 
                        key={report.key}
                        title={report.title} 
                        description={report.description}
                        onExport={(format) => handleExport(report.title, format)} 
                    />
                ))}
            </div>
        </div>
    );
};

export default ReportView;