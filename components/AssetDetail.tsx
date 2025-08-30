import React, { useState, useEffect, useCallback } from 'react';
import { getAssetById, getAssetHistory, getMaintenanceHistory, getDamageReports, getLossReports } from '../services/api';
import { Asset, AssetMovement, Maintenance, DamageReport, LossReport, View } from '../types';
import { QRCodeCanvas } from 'qrcode.react';
import { BackIcon, HistoryIcon, MaintenanceIcon, DamageIcon, DepreciationIcon, MoveIcon, DownloadIcon } from './icons';
import { formatToRupiah } from '../utils/formatters';
import Modal from './Modal';
import MoveAssetForm from './MoveAssetForm';
import ReportIssueForm from './ReportIssueForm';
import AddMaintenanceForm from './AddMaintenanceForm';
import { useTranslation } from '../hooks/useTranslation';

interface AssetDetailProps {
  assetId: string;
  navigateTo: (view: View) => void;
}

type Tab = 'details' | 'history' | 'maintenance' | 'damage_loss' | 'depreciation';

const DepreciationView: React.FC<{ asset: Asset }> = ({ asset }) => {
    const { t } = useTranslation();

    // Straight-line depreciation calculation
    const salvageValue = asset.value * 0.10; // Assume 10% salvage value
    const depreciableBase = asset.value - salvageValue;
    const annualDepreciation = asset.usefulLife > 0 ? depreciableBase / asset.usefulLife : 0;
    
    // Calculate current value
    const purchaseDate = new Date(asset.purchaseDate);
    const ageInMillis = new Date().getTime() - purchaseDate.getTime();
    const ageInYears = ageInMillis / (1000 * 60 * 60 * 24 * 365.25);
    const accumulatedDepreciation = Math.min(depreciableBase, annualDepreciation * ageInYears);
    const currentBookValue = asset.value - accumulatedDepreciation;

    // Generate projections for the next 5 years or until end of useful life
    const projections = [];
    const currentYear = new Date().getFullYear();
    const endOfLifeYear = purchaseDate.getFullYear() + asset.usefulLife;

    for (let i = 0; i < 5; i++) {
        const projectionYear = currentYear + i;
        if (projectionYear > endOfLifeYear) break;

        const yearsSincePurchase = projectionYear - purchaseDate.getFullYear() + 1; // End of year value
        const yearEndAccumulatedDep = Math.min(depreciableBase, annualDepreciation * yearsSincePurchase);
        const bookValue = asset.value - yearEndAccumulatedDep;
        
        projections.push({
            year: projectionYear,
            bookValue: bookValue
        });
    }

    const DetailRow: React.FC<{label: string, value: string | number}> = ({label, value}) => (
        <div className="flex justify-between py-2 border-b">
            <span className="font-medium text-gray-600">{label}</span>
            <span className="font-semibold text-gray-800">{value}</span>
        </div>
    );

    return (
        <div>
            <h3 className="text-xl font-semibold mb-2">{t('asset_detail.depreciation.title')}</h3>
            <p className="text-sm text-gray-500 mb-4">{t('asset_detail.depreciation.method')}</p>
            
            <div className="space-y-2 mb-6">
                <DetailRow label={t('asset_detail.depreciation.initial_cost')} value={formatToRupiah(asset.value)} />
                <DetailRow label={t('asset_detail.depreciation.salvage_value')} value={formatToRupiah(salvageValue)} />
                <DetailRow label={t('asset_detail.depreciation.useful_life')} value={t('asset_detail.labels.useful_life_years', { years: asset.usefulLife })} />
                <DetailRow label={t('asset_detail.depreciation.annual_depreciation')} value={formatToRupiah(annualDepreciation)} />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-gray-600">{t('asset_detail.depreciation.current_value')}</h4>
                <p className="text-2xl font-bold text-primary">{formatToRupiah(currentBookValue)}</p>
            </div>

            <h4 className="text-lg font-semibold mb-3">{t('asset_detail.depreciation.projection_title')}</h4>
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_detail.depreciation.table_year')}</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_detail.depreciation.table_book_value')}</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {projections.map(p => (
                        <tr key={p.year}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.year}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right">{formatToRupiah(p.bookValue)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


const AssetDetail: React.FC<AssetDetailProps> = ({ assetId, navigateTo }) => {
  const { t } = useTranslation();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [history, setHistory] = useState<AssetMovement[]>([]);
  const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
  const [damageReports, setDamageReports] = useState<DamageReport[]>([]);
  const [lossReports, setLossReports] = useState<LossReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [isMoveModalOpen, setMoveModalOpen] = useState(false);
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [isMaintModalOpen, setMaintModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [assetData, historyData, maintenanceData, damageData, lossData] = await Promise.all([
      getAssetById(assetId),
      getAssetHistory(assetId),
      getMaintenanceHistory(assetId),
      getDamageReports(assetId),
      getLossReports(assetId)
    ]);
    setAsset(assetData || null);
    setHistory(historyData);
    setMaintenance(maintenanceData);
    setDamageReports(damageData);
    setLossReports(lossData);
    setLoading(false);
  }, [assetId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDownloadQR = () => {
    const canvas = document.getElementById('qr-code-canvas') as HTMLCanvasElement;
    if (canvas && asset) {
        const pngUrl = canvas
            .toDataURL("image/png")
            .replace("image/png", "image/octet-stream");
        const downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = `${asset.id}_qr_code.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    }
  };

  if (loading) return <p>{t('asset_detail.loading')}</p>;
  if (!asset) return <p>{t('asset_detail.not_found')}</p>;

  const TabButton:React.FC<{tabName: Tab, label: string, icon: React.ReactNode}> = ({tabName, label, icon}) => (
      <button 
          onClick={() => setActiveTab(tabName)}
          className={`flex items-center px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === tabName ? 'border-b-2 border-primary text-primary bg-blue-50' : 'text-gray-500 hover:text-primary'}`}
      >
          {icon}
          <span className="ml-2">{label}</span>
      </button>
  );

  return (
    <div className="space-y-6">
      <button onClick={() => navigateTo({ type: 'ASSET_LIST' })} className="flex items-center text-primary hover:underline">
        <BackIcon />
        <span className="ml-2">{t('asset_detail.back_to_list')}</span>
      </button>
      <div className="bg-white p-6 rounded-xl shadow-md">
        <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-shrink-0">
                <QRCodeCanvas id="qr-code-canvas" value={asset.qrCodeUrl} size={160} />
            </div>
            <div className="flex-grow flex flex-col">
                 <div>
                    <h1 className="text-3xl font-bold">{asset.name}</h1>
                    <p className="text-lg text-gray-500">{asset.id}</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div><strong>{t('asset_detail.labels.category')}:</strong> {asset.category}</div>
                    <div><strong>{t('asset_detail.labels.location')}:</strong> {asset.location}</div>
                    <div><strong>{t('asset_detail.labels.status')}:</strong> {asset.status}</div>
                    <div><strong>{t('asset_detail.labels.purchase_date')}:</strong> {new Date(asset.purchaseDate).toLocaleDateString()}</div>
                    <div><strong>{t('asset_detail.labels.value')}:</strong> {formatToRupiah(asset.value)}</div>
                    <div><strong>{t('asset_detail.labels.useful_life')}:</strong> {t('asset_detail.labels.useful_life_years', { years: asset.usefulLife })}</div>
                </div>

                {/* Action Buttons Bar */}
                <div className="mt-6 pt-4 border-t border-gray-200 flex flex-wrap gap-3">
                    <button 
                        onClick={() => setMoveModalOpen(true)}
                        className="flex items-center justify-center text-sm font-medium bg-green-50 text-green-700 px-4 py-2 rounded-lg shadow-sm hover:bg-green-100 border border-green-200 transition-colors"
                    >
                        <MoveIcon />
                        <span className="ml-2">{t('asset_detail.move_asset')}</span>
                    </button>
                    <button 
                        onClick={() => setMaintModalOpen(true)}
                        className="flex items-center justify-center text-sm font-medium bg-yellow-50 text-yellow-700 px-4 py-2 rounded-lg shadow-sm hover:bg-yellow-100 border border-yellow-200 transition-colors"
                    >
                        <MaintenanceIcon />
                        <span className="ml-2">{t('asset_detail.add_maintenance')}</span>
                    </button>
                    <button 
                        onClick={() => setReportModalOpen(true)}
                        className="flex items-center justify-center text-sm font-medium bg-red-50 text-red-700 px-4 py-2 rounded-lg shadow-sm hover:bg-red-100 border border-red-200 transition-colors"
                    >
                        <DamageIcon />
                        <span className="ml-2">{t('asset_detail.report_issue')}</span>
                    </button>
                    <button 
                        onClick={handleDownloadQR}
                        className="flex items-center justify-center text-sm font-medium bg-primary text-white px-4 py-2 rounded-lg shadow-sm hover:bg-primary-dark transition-colors"
                    >
                        <DownloadIcon />
                        <span className="ml-2">{t('asset_detail.download_qr')}</span>
                    </button>
                </div>

            </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md">
        <div className="border-b border-gray-200">
            <nav className="flex -mb-px space-x-4 px-4">
                <TabButton tabName="history" label={t('asset_detail.tabs.history')} icon={<HistoryIcon />} />
                <TabButton tabName="maintenance" label={t('asset_detail.tabs.maintenance')} icon={<MaintenanceIcon />} />
                <TabButton tabName="damage_loss" label={t('asset_detail.tabs.damage_loss')} icon={<DamageIcon />} />
                <TabButton tabName="depreciation" label={t('asset_detail.tabs.depreciation')} icon={<DepreciationIcon />} />
            </nav>
        </div>
        <div className="p-6">
            {activeTab === 'history' && (
                <div>
                    <h3 className="text-xl font-semibold mb-4">{t('asset_detail.history.title')}</h3>
                    <ul className="space-y-2">
                        {history.map(h => <li key={h.id} className="p-2 bg-gray-50 rounded-md">{t('asset_detail.history.entry', { location: h.location, movedBy: h.movedBy, date: new Date(h.movedAt).toLocaleString() })}</li>)}
                    </ul>
                </div>
            )}
            {activeTab === 'maintenance' && (
                 <div>
                    <h3 className="text-xl font-semibold mb-4">{t('asset_detail.maintenance.title')}</h3>
                    <ul className="space-y-2">
                        {maintenance.map(m => <li key={m.id} className="p-2 bg-gray-50 rounded-md">{t('asset_detail.maintenance.entry', { status: m.status, description: m.description, date: new Date(m.date).toLocaleDateString() })}</li>)}
                    </ul>
                </div>
            )}
             {activeTab === 'damage_loss' && (
                 <div>
                    <h3 className="text-xl font-semibold mb-2">{t('asset_detail.damage_loss.damage_title')}</h3>
                    <ul className="space-y-2 mb-4">{damageReports.map(d => <li key={d.id} className="p-2 bg-red-50 rounded-md">{t('asset_detail.damage_loss.entry', { status: d.status, description: d.description, date: new Date(d.date).toLocaleDateString() })}</li>)}</ul>
                    <h3 className="text-xl font-semibold mb-2">{t('asset_detail.damage_loss.loss_title')}</h3>
                    <ul className="space-y-2">{lossReports.map(l => <li key={l.id} className="p-2 bg-red-50 rounded-md">{t('asset_detail.damage_loss.entry', { status: l.status, description: l.description, date: new Date(l.date).toLocaleDateString() })}</li>)}</ul>
                </div>
            )}
            {activeTab === 'depreciation' && <DepreciationView asset={asset} />}
        </div>
      </div>
       <Modal isOpen={isMoveModalOpen} onClose={() => setMoveModalOpen(false)}>
        <MoveAssetForm
            asset={asset}
            onClose={() => setMoveModalOpen(false)}
            onSuccess={() => {
                setMoveModalOpen(false);
                fetchData();
            }}
        />
      </Modal>
      <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)}>
        <ReportIssueForm
            asset={asset}
            onClose={() => setReportModalOpen(false)}
            onSuccess={() => {
                setReportModalOpen(false);
                fetchData();
            }}
        />
      </Modal>
       <Modal isOpen={isMaintModalOpen} onClose={() => setMaintModalOpen(false)}>
        <AddMaintenanceForm
            asset={asset}
            onClose={() => setMaintModalOpen(false)}
            onSuccess={() => {
                setMaintModalOpen(false);
                fetchData();
            }}
        />
      </Modal>
    </div>
  );
};

export default AssetDetail;