import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Plus, Pencil, Trash2, Search, Upload, X, Package, Link as LinkIcon } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

const FOOD_TYPES = [
    { value: 'food', label: '🍔 Food' },
    { value: 'drink', label: '🥤 Drink' },
    { value: 'combo', label: '🎁 Combo' },
];

// Modern emoji placeholder per type
const TYPE_EMOJI = { food: '🍔', drink: '🥤', combo: '🎁' };

const Foods = () => {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFood, setCurrentFood] = useState(null);
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [formData, setFormData] = useState({
        name: '', price: '', stock: '', type: 'food', image_url: '', is_active: true
    });
    const [imagePreview, setImagePreview] = useState(null); // base64 preview
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef(null);
    const toast = useToast();
    const { addNotification } = useNotifications();

    const fetchFoods = async () => {
        try {
            const response = await api.get('/foods');
            setFoods(response.data.data);
        } catch (error) {
            toast.error('Failed to load food items');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFoods(); }, []);

    const handleOpenModal = (food = null) => {
        if (food) {
            setCurrentFood(food);
            setFormData({ name: food.name, price: food.price, stock: food.stock, type: food.type || 'food', image_url: food.image_url || '', is_active: food.is_active ?? true });
            setImagePreview(food.image_url || null);
        } else {
            setCurrentFood(null);
            setFormData({ name: '', price: '', stock: '', type: 'food', image_url: '', is_active: true });
            setImagePreview(null);
        }
        setIsModalOpen(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast.warning('Image too large (max 5MB)'); return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
            setImagePreview(ev.target.result);
            setFormData(prev => ({ ...prev, image_url: ev.target.result }));
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock),
            };
            if (!payload.image_url) delete payload.image_url;

            if (currentFood) {
                await api.put(`/foods/${currentFood.id}`, payload);
                toast.success(`"${payload.name}" updated successfully`);
                addNotification(`Food item "${payload.name}" was updated`, 'success', 'food');
            } else {
                await api.post('/foods', payload);
                toast.success(`"${payload.name}" added successfully`);
                addNotification(`New food item "${payload.name}" was added`, 'success', 'food');
            }
            setIsModalOpen(false);
            fetchFoods();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save food item');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, name) => {
        toast.warning(`Delete "${name}"? Click confirm.`, {
            action: async () => {
                try {
                    await api.delete(`/foods/${id}`);
                    toast.success(`"${name}" deleted`);
                    addNotification(`Food "${name}" was deleted`, 'info', 'delete');
                    fetchFoods();
                } catch (error) {
                    toast.error(error.response?.data?.message || 'Failed to delete');
                }
            }
        });
        // Simplified: just delete directly with toast error handling
        try {
            await api.delete(`/foods/${id}`);
            toast.success(`"${name}" deleted`);
            addNotification(`Food "${name}" was deleted`, 'info', 'delete');
            fetchFoods();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete food item');
        }
    };

    const tabs = ['All', 'food', 'drink', 'combo'];

    const filtered = foods.filter(f => {
        if (activeTab !== 'All' && f.type !== activeTab) return false;
        if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Foods & Drinks</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage concession stand inventory</p>
                </div>
                <button onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-4 py-2.5 bg-brandred text-white text-sm font-bold rounded-lg hover:bg-brandred-dark transition-colors shadow-sm">
                    <Plus className="h-4 w-4" />
                    Add Item
                </button>
            </div>

            {/* Search + Tabs */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search items..."
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-slate-200 placeholder-slate-400 transition-all"
                        />
                    </div>
                    <div className="flex gap-2">
                        {tabs.map(tab => (
                            <button key={tab} onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors capitalize ${activeTab === tab ? 'bg-brandred text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
                                {tab === 'All' ? 'All Items' : tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center py-20 text-center">
                        <Package className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-4" />
                        <p className="text-slate-500 font-medium">No items found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50/60 dark:bg-slate-800/50">
                                <tr>
                                    {['Item', 'Type', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {filtered.map(food => (
                                    <tr key={food.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {food.image_url ? (
                                                    <img className="h-10 w-10 rounded-lg object-cover shadow-sm flex-shrink-0" src={food.image_url} alt="" onError={e => { e.target.style.display = 'none'; }} />
                                                ) : (
                                                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center text-xl flex-shrink-0">
                                                        {TYPE_EMOJI[food.type] || '🍽️'}
                                                    </div>
                                                )}
                                                <span className="text-sm font-bold text-slate-900 dark:text-white">{food.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="px-2.5 py-1 bg-brandred/10 text-brandred text-xs font-bold rounded-full capitalize">{food.type || 'food'}</span>
                                        </td>
                                        <td className="px-5 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">Rp {food.price?.toLocaleString()}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-20 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                                    <div className={`h-2 rounded-full ${food.stock > 20 ? 'bg-emerald-500' : food.stock > 5 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                        style={{ width: `${Math.min(100, (food.stock / 100) * 100)}%` }}></div>
                                                </div>
                                                <span className="text-xs font-medium text-slate-500">{food.stock}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${food.is_active !== false ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-600'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${food.is_active !== false ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                                                {food.is_active !== false ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleOpenModal(food)} className="p-1.5 text-slate-400 hover:text-brandred hover:bg-brandred/10 rounded-lg transition-colors">
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(food.id, food.name)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">{currentFood ? 'Edit Item' : 'Add New Item'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Name *</label>
                                <input type="text" required value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Type *</label>
                                <select value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all">
                                    {FOOD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Price *</label>
                                    <input type="number" required min="0" value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Stock *</label>
                                    <input type="number" required min="0" value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    />
                                </div>
                            </div>
                            {/* Image: file upload or URL */}
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">Image</label>
                                {/* Preview */}
                                {imagePreview && (
                                    <div className="relative mb-2 inline-block">
                                        <img src={imagePreview} alt="preview" className="h-16 w-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                                        <button type="button" onClick={() => { setImagePreview(null); setFormData(p => ({ ...p, image_url: '' })); }}
                                            className="absolute -top-1.5 -right-1.5 bg-brandred text-white rounded-full h-5 w-5 flex items-center justify-center text-xs">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    {/* Choose File */}
                                    <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleFileChange} />
                                    <button type="button" onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 px-3 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-brandred hover:text-brandred transition-all">
                                        <Upload className="h-3.5 w-3.5" /> Choose File
                                    </button>
                                    {/* URL input */}
                                    <div className="flex-1 relative">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                        <input type="text" value={formData.image_url.startsWith('data:') ? '' : formData.image_url}
                                            onChange={e => { setFormData({ ...formData, image_url: e.target.value }); setImagePreview(e.target.value || null); }}
                                            placeholder="or paste URL..."
                                            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>
                        </form>
                        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button type="button" onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button disabled={saving} onClick={handleSubmit}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-brandred rounded-lg hover:bg-brandred-dark disabled:opacity-60 transition-colors">
                                {saving ? 'Saving...' : (currentFood ? 'Update' : 'Add Item')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Foods;
