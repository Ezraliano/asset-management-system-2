
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getDashboardStats } from '../services/api';
import { View } from '../types';
import { PlusIcon, QRIcon } from './icons';
import { useTranslation } from '../hooks/useTranslation';

interface DashboardProps {
  navigateTo: (view: View) => void;
}

interface StatData {
  totalAssets: number;
  inRepair: number;
  disposed: number;
  byCategory: { name: string, value: number }[];
}

const StatCard: React.FC<{ title: string; value: number; color: string }> = ({ title, value, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col">
        <h3 className="text-lg font-medium text-medium-text">{title}</h3>
        <p className={`text-4xl font-bold ${color}`}>{value}</p>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ navigateTo }) => {
    const { t } = useTranslation();
    const [stats, setStats] = useState<StatData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            const data = await getDashboardStats();
            setStats(data);
            setLoading(false);
        };
        fetchStats();
    }, []);

    if (loading || !stats) {
        return <div className="flex justify-center items-center h-full">Loading...</div>;
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-4xl font-bold text-dark-text">{t('dashboard.title')}</h1>
                 <div className="flex space-x-4">
                    <button onClick={() => navigateTo({type: 'ASSET_LIST'})} className="flex items-center bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary-dark transition-colors">
                        <PlusIcon />
                        <span className="ml-2">{t('dashboard.add_asset')}</span>
                    </button>
                    <button onClick={() => navigateTo({type: 'QR_SCANNER'})} className="flex items-center bg-secondary text-white px-4 py-2 rounded-lg shadow hover:bg-green-600 transition-colors">
                        <QRIcon />
                        <span className="ml-2">{t('dashboard.scan_asset')}</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title={t('dashboard.total_assets')} value={stats.totalAssets} color="text-primary" />
                <StatCard title={t('dashboard.assets_in_repair')} value={stats.inRepair} color="text-yellow-500" />
                <StatCard title={t('dashboard.assets_disposed')} value={stats.disposed} color="text-red-500" />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold mb-4 text-dark-text">{t('dashboard.assets_by_category')}</h2>
                <div style={{ width: '100%', height: 400 }}>
                    <ResponsiveContainer>
                        <BarChart data={stats.byCategory} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="value" fill="#3B82F6" name={t('dashboard.number_of_assets')} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
