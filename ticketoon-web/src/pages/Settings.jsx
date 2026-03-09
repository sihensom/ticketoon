import { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { Settings as SettingsIcon, Save, CreditCard, QrCode } from 'lucide-react';
import api from '../services/api';

const Settings = () => {
    const toast = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        qris_image_url: '',
        rekening_number: '',
        rekening_name: '',
        rekening_bank: '',
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/settings');
            const data = response.data.data || {};
            setSettings({
                qris_image_url: data.qris_image_url || '',
                rekening_number: data.rekening_number || '',
                rekening_name: data.rekening_name || '',
                rekening_bank: data.rekening_bank || '',
            });
        } catch (error) {
            console.error('Failed to fetch settings', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put('/settings', settings);
            toast.success('Settings saved successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field, value) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Payment Settings</h1>
                <p className="text-sm text-slate-500 mt-1">Manage payment configuration for customers</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                    <div className="flex items-start gap-3 mb-6">
                        <div className="p-2.5 bg-brandred/10 rounded-lg">
                            <QrCode className="h-5 w-5 text-brandred" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">QRIS Configuration</h2>
                            <p className="text-sm text-slate-500 mt-0.5">Configure QRIS payment QR code image</p>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">QRIS Image URL</label>
                        <input
                            type="url"
                            value={settings.qris_image_url}
                            onChange={(e) => handleChange('qris_image_url', e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred transition-all text-slate-700 dark:text-white placeholder-slate-400"
                            placeholder="https://example.com/qris-image.png"
                        />
                        {settings.qris_image_url && (
                            <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-xs font-bold text-slate-400 mb-2">Preview</p>
                                <img 
                                    src={settings.qris_image_url} 
                                    alt="QRIS Preview" 
                                    className="h-32 w-auto object-contain"
                                    onError={(e) => e.target.style.display = 'none'}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                    <div className="flex items-start gap-3 mb-6">
                        <div className="p-2.5 bg-brandred/10 rounded-lg">
                            <CreditCard className="h-5 w-5 text-brandred" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Bank Transfer Configuration</h2>
                            <p className="text-sm text-slate-500 mt-0.5">Configure bank account details for manual transfer</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Bank Name</label>
                            <input
                                type="text"
                                value={settings.rekening_bank}
                                onChange={(e) => handleChange('rekening_bank', e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred transition-all text-slate-700 dark:text-white placeholder-slate-400"
                                placeholder="Bank Central Asia (BCA)"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Account Number</label>
                            <input
                                type="text"
                                value={settings.rekening_number}
                                onChange={(e) => handleChange('rekening_number', e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred transition-all text-slate-700 dark:text-white placeholder-slate-400"
                                placeholder="1234567890"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Account Name</label>
                            <input
                                type="text"
                                value={settings.rekening_name}
                                onChange={(e) => handleChange('rekening_name', e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred transition-all text-slate-700 dark:text-white placeholder-slate-400"
                                placeholder="PT Ticketoon Indonesia"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-brandred text-white font-bold text-sm rounded-xl hover:bg-brandred/90 active:scale-95 transition-all disabled:opacity-60"
                >
                    {saving ? (
                        <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                    ) : (
                        <Save className="h-4 w-4" />
                    )}
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </form>
        </div>
    );
};

export default Settings;
