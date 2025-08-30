
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getAssets, deleteAsset } from '../services/api';
import { Asset, AssetStatus, View } from '../types';
import AssetForm from './AssetForm';
import Modal from './Modal';
import { EditIcon, DeleteIcon, PlusIcon, ViewIcon } from './icons';
import { useTranslation } from '../hooks/useTranslation';

interface AssetListProps {
  navigateTo: (view: View) => void;
}

const AssetList: React.FC<AssetListProps> = ({ navigateTo }) => {
  const { t } = useTranslation();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | undefined>(undefined);
  const [filters, setFilters] = useState({ category: '', location: '', status: '' });
  
  const fetchAssets = useCallback(async () => {
    setLoading(true);
    const fetchedAssets = await getAssets(filters);
    setAssets(fetchedAssets);
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setModalOpen(true);
  };
  
  const handleAdd = () => {
    setEditingAsset(undefined);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm(t('asset_list.delete_confirm'))) {
        await deleteAsset(id);
        fetchAssets();
    }
  };

  const uniqueCategories = useMemo(() => [...new Set(assets.map(a => a.category))], [assets]);
  const uniqueLocations = useMemo(() => [...new Set(assets.map(a => a.location))], [assets]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const statusColorMap: { [key in AssetStatus]: string } = {
    [AssetStatus.InUse]: 'bg-green-100 text-green-800',
    [AssetStatus.InRepair]: 'bg-yellow-100 text-yellow-800',
    [AssetStatus.Disposed]: 'bg-gray-100 text-gray-800',
    [AssetStatus.Lost]: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold text-dark-text">{t('asset_list.title')}</h1>
        <button onClick={handleAdd} className="flex items-center bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary-dark transition-colors">
            <PlusIcon />
            <span className="ml-2">{t('asset_list.add_new_asset')}</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select name="category" value={filters.category} onChange={handleFilterChange} className="p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">{t('asset_list.filters.all_categories')}</option>
                {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
             <select name="location" value={filters.location} onChange={handleFilterChange} className="p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">{t('asset_list.filters.all_locations')}</option>
                {uniqueLocations.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                <option value="">{t('asset_list.filters.all_statuses')}</option>
                {Object.values(AssetStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading ? (
          <p className="p-4 text-center">{t('asset_list.loading')}</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_list.table.name')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_list.table.category')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_list.table.location')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_list.table.status')}</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t('asset_list.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{asset.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{asset.location}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[asset.status]}`}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right space-x-2">
                     <button onClick={() => navigateTo({ type: 'ASSET_DETAIL', assetId: asset.id })} className="text-indigo-600 hover:text-indigo-900"><ViewIcon /></button>
                    <button onClick={() => handleEdit(asset)} className="text-blue-600 hover:text-blue-900"><EditIcon /></button>
                    <button onClick={() => handleDelete(asset.id)} className="text-red-600 hover:text-red-900"><DeleteIcon /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)}>
        <AssetForm asset={editingAsset} onSuccess={() => { setModalOpen(false); fetchAssets(); }} />
      </Modal>
    </div>
  );
};

export default AssetList;
