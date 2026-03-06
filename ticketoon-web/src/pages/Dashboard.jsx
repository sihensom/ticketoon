import { useEffect, useState } from 'react';
import api from '../services/api';
import { TrendingUp, Film, MonitorPlay, Users, DollarSign, Calendar, Info, Clock } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, colorClass, bgClass }) => (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-lg ${bgClass} ${colorClass}`}>
                <Icon className="h-6 w-6" />
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
                <Info className="h-4 w-4" />
            </div>
        </div>
        <div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{value}</p>
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/summary');
                setStats(response.data.data);
            } catch (error) {
                console.error('Failed to fetch dashboard stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return (
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64">
            <div className="text-slate-500 font-medium flex items-center">
                <Clock className="animate-spin h-5 w-5 mr-3 text-brandred" />
                Loading dashboard metrics...
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">System Overview</h1>
                    <p className="text-sm text-slate-500 mt-1">Real-time metrics and recent transactions for today.</p>
                </div>
                <div>
                    <div className="inline-flex items-center px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-semibold shadow-sm">
                        <Calendar className="h-4 w-4 mr-2 text-brandred" />
                        Today
                    </div>
                </div>
            </div>

            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard
                    title="Total Films"
                    value={stats?.total_films || 0}
                    icon={Film}
                    colorClass="text-brandred"
                    bgClass="bg-brandred/10"
                />
                <StatCard
                    title="Total Studios"
                    value={stats?.total_studios || 0}
                    icon={MonitorPlay}
                    colorClass="text-indigo-600"
                    bgClass="bg-indigo-50"
                />
                <StatCard
                    title="Tickets Sold"
                    value={stats?.today_stats?.orders || 0}
                    icon={TrendingUp}
                    colorClass="text-emerald-600"
                    bgClass="bg-emerald-50"
                />
                <StatCard
                    title="Today's Revenue"
                    value={`Rp ${(stats?.today_stats?.revenue || 0).toLocaleString()}`}
                    icon={DollarSign}
                    colorClass="text-amber-600"
                    bgClass="bg-amber-50"
                />
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-xl overflow-hidden mb-6">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Summary of the latest ticket and food orders.</p>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                        <thead className="bg-slate-50/50 dark:bg-slate-800/50">
                            <tr>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Order Reference</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Customer Name</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction Status</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total Amount</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-50 dark:divide-slate-800">
                            {stats?.recent_orders?.map((order) => (
                                <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">#{order.order_code}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-700 dark:text-slate-300">{order.customer_name || 'Walk-in Guest'}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full 
                                            ${order.status === 'paid' ? 'bg-emerald-100 text-emerald-800' :
                                                order.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                                                    'bg-brandred/10 text-brandred'}`}>
                                            {order.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                                            Rp {order.total_price.toLocaleString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-500">
                                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {(!stats?.recent_orders || stats.recent_orders.length === 0) && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        No transactions recorded today.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
