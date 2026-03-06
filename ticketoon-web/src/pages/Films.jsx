import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Pencil, Trash2, Search, Upload, Film as FilmIcon, X, Clock, Star } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

const RATINGS = ['SU', '13+', '17+', '21+'];

const Films = () => {
    const [films, setFilms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentFilm, setCurrentFilm] = useState(null);
    const [search, setSearch] = useState('');
    const [formData, setFormData] = useState({
        title: '', duration: '', rating: 'SU', genre: '', synopsis: '', poster_url: ''
    });
    const [posterPreview, setPosterPreview] = useState('');
    const [saving, setSaving] = useState(false);
    const toast = useToast();
    const { addNotification } = useNotifications();

    const fetchFilms = async () => {
        try {
            const response = await api.get('/films');
            setFilms(response.data.data);
        } catch (error) {
            toast.error('Failed to load films');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFilms(); }, []);

    const handleOpenModal = (film = null) => {
        if (film) {
            setCurrentFilm(film);
            setFormData({
                title: film.title,
                duration: film.duration,
                rating: film.rating || 'SU',
                genre: film.genre || '',
                synopsis: film.synopsis || '',
                poster_url: film.poster_url || ''
            });
            setPosterPreview(film.poster_url || '');
        } else {
            setCurrentFilm(null);
            setFormData({ title: '', duration: '', rating: 'SU', genre: '', synopsis: '', poster_url: '' });
            setPosterPreview('');
        }
        setIsModalOpen(true);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPosterPreview(reader.result);
                // For now we still need a URL, so we use the data URL as preview
                // In production, you'd upload to a server first
                setFormData(prev => ({ ...prev, poster_url: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...formData,
                duration: parseInt(formData.duration),
            };
            // Don't send poster_url if it's a data URL (too large for API)
            if (payload.poster_url && payload.poster_url.startsWith('data:')) {
                // Keep it as-is for local demo, or remove for production
            }
            if (!payload.poster_url) delete payload.poster_url;

            if (currentFilm) {
                await api.put(`/films/${currentFilm.id}`, payload);
                toast.success(`Film "${payload.title}" updated successfully`);
                addNotification(`Film "${payload.title}" was updated`, 'success', 'film');
            } else {
                await api.post('/films', payload);
                toast.success(`Film "${payload.title}" added successfully`);
                addNotification(`New film "${payload.title}" was added`, 'success', 'film');
            }
            setIsModalOpen(false);
            fetchFilms();
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to save film';
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, title) => {
        if (confirm(`Delete "${title}"? This action cannot be undone.`)) {
            try {
                await api.delete(`/films/${id}`);
                toast.success(`Film "${title}" deleted`);
                addNotification(`Film "${title}" was deleted`, 'info', 'delete');
                fetchFilms();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete film');
            }
        }
    };

    const filtered = films.filter(f =>
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        (f.genre || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Films Management</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage your cinema's movie catalog</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-4 py-2.5 bg-brandred text-white text-sm font-bold rounded-lg hover:bg-brandred-dark transition-colors shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    Add New Film
                </button>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search films by title or genre..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-slate-200 placeholder-slate-400 transition-all"
                    />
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
                        <FilmIcon className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-4" />
                        <p className="text-slate-500 font-medium">No films found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50/60 dark:bg-slate-800/50">
                                <tr>
                                    {['Film', 'Duration', 'Rating', 'Genre', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {filtered.map(film => (
                                    <tr key={film.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {film.poster_url ? (
                                                    <img
                                                        className="h-12 w-9 rounded-md object-cover shadow-sm flex-shrink-0"
                                                        src={film.poster_url}
                                                        alt=""
                                                        onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                    />
                                                ) : null}
                                                <div className={`h-12 w-9 rounded-md bg-gradient-to-br from-brandred/80 to-slate-800 flex items-center justify-center text-white text-xs font-black flex-shrink-0 ${film.poster_url ? 'hidden' : 'flex'}`}>
                                                    {film.title?.charAt(0)?.toUpperCase()}
                                                </div>
                                                <span className="text-sm font-bold text-slate-900 dark:text-white">{film.title}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                                                <Clock className="h-3.5 w-3.5" /> {film.duration} min
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="px-2.5 py-1 bg-brandred/10 text-brandred text-xs font-bold rounded-full">{film.rating || 'SU'}</span>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-400">{film.genre || '-'}</td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${film.is_active !== false ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-600'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${film.is_active !== false ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                                                {film.is_active !== false ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleOpenModal(film)} className="p-1.5 text-slate-400 hover:text-brandred hover:bg-brandred/10 rounded-lg transition-colors">
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(film.id, film.title)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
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

            {/* Floating Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">{currentFilm ? 'Edit Film' : 'Add New Film'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Title *</label>
                                <input type="text" required value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Duration (mins) *</label>
                                    <input type="number" required min="1" value={formData.duration}
                                        onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Rating *</label>
                                    <select value={formData.rating}
                                        onChange={e => setFormData({ ...formData, rating: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    >
                                        {RATINGS.map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Genre</label>
                                <input type="text" value={formData.genre}
                                    onChange={e => setFormData({ ...formData, genre: e.target.value })}
                                    placeholder="e.g. Action, Drama, Sci-Fi"
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                />
                            </div>
                            {/* Poster Upload */}
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Poster</label>
                                <div className="flex items-start gap-4">
                                    {posterPreview ? (
                                        <img src={posterPreview} alt="Preview" className="h-24 w-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shadow-sm" />
                                    ) : (
                                        <div className="h-24 w-16 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-600">
                                            <FilmIcon className="h-5 w-5 text-slate-400" />
                                        </div>
                                    )}
                                    <div className="flex-1 space-y-2">
                                        <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700">
                                            <Upload className="h-4 w-4" />
                                            Choose File
                                            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                                        </label>
                                        <p className="text-xs text-slate-400">Or paste URL:</p>
                                        <input type="text" value={formData.poster_url}
                                            onChange={e => { setFormData({ ...formData, poster_url: e.target.value }); setPosterPreview(e.target.value); }}
                                            placeholder="https://..."
                                            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Synopsis</label>
                                <textarea rows="3" value={formData.synopsis}
                                    onChange={e => setFormData({ ...formData, synopsis: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                />
                            </div>
                        </form>
                        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button type="button" onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button type="submit" disabled={saving} onClick={handleSubmit}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-brandred rounded-lg hover:bg-brandred-dark disabled:opacity-60 transition-colors">
                                {saving ? 'Saving...' : (currentFilm ? 'Update Film' : 'Add Film')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Films;
