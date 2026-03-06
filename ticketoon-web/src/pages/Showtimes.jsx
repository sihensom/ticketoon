import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Pencil, Trash2, Download, Search, Calendar as CalendarIcon, Clock, ChevronDown, X, Film as FilmIcon } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

const Showtimes = () => {
    const [showtimes, setShowtimes] = useState([]);
    const [films, setFilms] = useState([]);
    const [studios, setStudios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentShowtime, setCurrentShowtime] = useState(null);
    const [search, setSearch] = useState('');
    const [filterStudio, setFilterStudio] = useState('');
    const [formData, setFormData] = useState({
        film_id: '', studio_id: '', show_date: '', show_time: '', price: ''
    });
    const [saving, setSaving] = useState(false);
    const toast = useToast();
    const { addNotification } = useNotifications();

    const fetchData = async () => {
        try {
            const [showtimesRes, filmsRes, studiosRes] = await Promise.all([
                api.get('/showtimes'),
                api.get('/films'),
                api.get('/studios')
            ]);
            setShowtimes(showtimesRes.data.data);
            setFilms(filmsRes.data.data);
            setStudios(studiosRes.data.data);
        } catch (error) {
            toast.error('Failed to load schedule data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleOpenModal = (showtime = null) => {
        if (showtime) {
            setCurrentShowtime(showtime);
            // Parse existing show_date and show_time from the DB record
            setFormData({
                film_id: showtime.film_id,
                studio_id: showtime.studio_id,
                show_date: showtime.show_date ? showtime.show_date.substring(0, 10) : '',
                show_time: showtime.show_time || '',
                price: showtime.price
            });
        } else {
            setCurrentShowtime(null);
            setFormData({ film_id: '', studio_id: '', show_date: '', show_time: '', price: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Backend expects: film_id (int), studio_id (int), show_date (YYYY-MM-DD), show_time (HH:MM), price (number)
            const payload = {
                film_id: parseInt(formData.film_id),
                studio_id: parseInt(formData.studio_id),
                show_date: formData.show_date,        // YYYY-MM-DD
                show_time: formData.show_time,         // HH:MM
                price: parseFloat(formData.price),
            };

            if (currentShowtime) {
                await api.put(`/showtimes/${currentShowtime.id}`, payload);
                toast.success('Schedule updated successfully');
                addNotification('Showtime schedule was updated', 'success', 'showtime');
            } else {
                await api.post('/showtimes', payload);
                toast.success('New schedule added');
                addNotification('New showtime schedule was added', 'success', 'showtime');
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save schedule');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this schedule?')) {
            try {
                await api.delete(`/showtimes/${id}`);
                toast.success('Schedule deleted');
                addNotification('Showtime was deleted', 'info', 'delete');
                fetchData();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete schedule');
            }
        }
    };

    const getFilmTitle = (id) => films.find(f => f.id === id)?.title || 'Unknown Film';
    const getStudioName = (id) => studios.find(s => s.id === id)?.name || 'Unknown Studio';
    const getFilmDuration = (id) => films.find(f => f.id === id)?.duration || 0;

    const getEndTime = (time, durMin) => {
        if (!time || !durMin) return 'N/A';
        const [h, m] = time.split(':').map(Number);
        const total = h * 60 + m + durMin;
        return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    };

    const filtered = showtimes.filter(s => {
        if (filterStudio && s.studio_id !== parseInt(filterStudio)) return false;
        if (search && !getFilmTitle(s.film_id).toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Schedule Management</h1>
                    <p className="text-sm text-slate-500 mt-1">View and manage movie showtimes across all halls.</p>
                </div>
                <button onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-4 py-2.5 bg-brandred text-white text-sm font-bold rounded-lg hover:bg-brandred-dark transition-colors shadow-sm">
                    <Plus className="h-4 w-4" />
                    Add New Schedule
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 mb-6 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by movie title..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-slate-200 placeholder-slate-400 transition-all"
                    />
                </div>
                <select value={filterStudio} onChange={e => setFilterStudio(e.target.value)}
                    className="px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-slate-200 min-w-[150px]">
                    <option value="">All Halls</option>
                    {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center py-20 text-center">
                        <CalendarIcon className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-4" />
                        <p className="text-slate-500 font-medium">No schedules found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50/60 dark:bg-slate-800/50">
                                <tr>
                                    {['Film', 'Studio', 'Date', 'Time', 'Price', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {filtered.map(st => (
                                    <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-5 py-4 text-sm font-bold text-slate-900 dark:text-white">{getFilmTitle(st.film_id)}</td>
                                        <td className="px-5 py-4">
                                            <span className="px-2.5 py-1 bg-brandred/10 text-brandred text-xs font-bold rounded-full">{getStudioName(st.studio_id)}</span>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                                            {st.show_date ? new Date(st.show_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1 text-sm text-slate-700 dark:text-slate-300">
                                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                {st.show_time || '-'} - {getEndTime(st.show_time, getFilmDuration(st.film_id))}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">Rp {st.price?.toLocaleString()}</td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${st.status === 'cancelled' ? 'bg-red-100 text-red-700' : st.status === 'finished' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${st.status === 'cancelled' ? 'bg-red-500' : st.status === 'finished' ? 'bg-slate-400' : 'bg-emerald-500'}`}></span>
                                                {st.status || 'scheduled'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleOpenModal(st)} className="p-1.5 text-slate-400 hover:text-brandred hover:bg-brandred/10 rounded-lg transition-colors">
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(st.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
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
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">{currentShowtime ? 'Edit Schedule' : 'Add New Schedule'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Film *</label>
                                <select required value={formData.film_id}
                                    onChange={e => setFormData({ ...formData, film_id: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all">
                                    <option value="">Select Film</option>
                                    {films.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Studio *</label>
                                <select required value={formData.studio_id}
                                    onChange={e => setFormData({ ...formData, studio_id: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all">
                                    <option value="">Select Studio</option>
                                    {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Date *</label>
                                    <input type="date" required value={formData.show_date}
                                        onChange={e => setFormData({ ...formData, show_date: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Time *</label>
                                    <input type="time" required value={formData.show_time}
                                        onChange={e => setFormData({ ...formData, show_time: e.target.value })}
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Price (Rp) *</label>
                                <input type="number" required min="0" value={formData.price}
                                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white transition-all"
                                />
                            </div>
                        </form>
                        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button type="button" onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button disabled={saving} onClick={handleSubmit}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-brandred rounded-lg hover:bg-brandred-dark disabled:opacity-60 transition-colors">
                                {saving ? 'Saving...' : (currentShowtime ? 'Update Schedule' : 'Save Schedule')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Showtimes;
