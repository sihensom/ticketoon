import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../services/api';
import { Printer, Settings, Info, CreditCard, Lock, Plus, X, Save, MonitorPlay } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

const Studios = () => {
    const [studios, setStudios] = useState([]);
    const [selectedStudio, setSelectedStudio] = useState(null); // full studio with seats[]
    const [loading, setLoading] = useState(true);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditLayoutOpen, setIsEditLayoutOpen] = useState(false);
    const [blockedSeats, setBlockedSeats] = useState(new Set()); // locally toggled seat IDs
    const [addForm, setAddForm] = useState({ name: '', total_rows: '', seats_per_row: '' });
    const [saving, setSaving] = useState(false);
    const seatGridRef = useRef(null);
    const toast = useToast();
    const { addNotification } = useNotifications();

    // Fetch list of studios (summary)
    const fetchStudios = async (selectId = null) => {
        try {
            const response = await api.get('/studios');
            const list = response.data.data || [];
            setStudios(list);
            if (list.length > 0) {
                const targetId = selectId || list[0].id;
                await fetchStudioDetail(targetId);
            }
        } catch (error) {
            toast.error('Failed to load studios');
        } finally {
            setLoading(false);
        }
    };

    // Fetch full studio detail including seats[]
    const fetchStudioDetail = async (id) => {
        setLoadingDetail(true);
        setBlockedSeats(new Set());
        setIsEditLayoutOpen(false);
        try {
            const response = await api.get(`/studios/${id}`);
            setSelectedStudio(response.data.data);
        } catch (error) {
            toast.error('Failed to load studio details');
        } finally {
            setLoadingDetail(false);
        }
    };

    useEffect(() => { fetchStudios(); }, []);

    // Build seat grid from seats[] array (row_label, seat_number, status)
    const getSeatGrid = (studio) => {
        if (!studio || !studio.seats || studio.seats.length === 0) return [];

        // Group seats by row_label
        const rowMap = {};
        for (const seat of studio.seats) {
            const row = seat.row_label;
            if (!rowMap[row]) rowMap[row] = [];
            rowMap[row].push(seat);
        }

        // Sort rows alphabetically
        const sortedRows = Object.keys(rowMap).sort();
        const totalRows = sortedRows.length;

        return sortedRows.map((rowLabel, rowIndex) => {
            const seats = rowMap[rowLabel].sort((a, b) => a.seat_number - b.seat_number);
            const isVIPRow = rowIndex >= totalRows - 2; // last 2 rows = VIP

            return {
                rowLabel,
                seats: seats.map(seat => {
                    const seatKey = `${rowLabel}${seat.seat_number}`;
                    const isBlocked = blockedSeats.has(seatKey) || seat.status === 'blocked';
                    return {
                        id: seatKey,
                        dbId: seat.id,
                        label: seatKey,
                        number: seat.seat_number,
                        status: isBlocked ? 'blocked' : (seat.status || 'available'),
                        isVIP: isVIPRow,
                    };
                }),
            };
        });
    };

    const seatGrid = getSeatGrid(selectedStudio);
    const totalSeats = selectedStudio?.seats?.length || (selectedStudio?.total_rows || 0) * (selectedStudio?.seats_per_row || 0);
    const blockedCount = blockedSeats.size;

    const getSeatClass = (seat) => {
        if (seat.status === 'blocked') {
            return 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-300 dark:border-slate-600';
        }
        if (seat.status === 'booked') {
            return 'bg-red-100 dark:bg-red-900/40 text-red-500 dark:text-red-400 border border-red-300 dark:border-red-700 cursor-not-allowed';
        }
        if (seat.isVIP) {
            return 'bg-white dark:bg-slate-800 text-brandred border border-brandred shadow-sm hover:bg-brandred/10 cursor-pointer';
        }
        return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-brandred hover:text-brandred cursor-pointer';
    };

    const toggleSeatBlock = (seatKey) => {
        if (!isEditLayoutOpen) return;
        setBlockedSeats(prev => {
            const next = new Set(prev);
            if (next.has(seatKey)) next.delete(seatKey);
            else next.add(seatKey);
            return next;
        });
    };

    const handlePrintMap = () => {
        if (!seatGridRef.current || seatGrid.length === 0) {
            toast.warning('No seat map to print');
            return;
        }
        const pw = window.open('', '_blank');
        pw.document.write(`<!DOCTYPE html><html><head><title>${selectedStudio?.name} - Seat Map</title>
        <style>
          body{font-family:Arial,sans-serif;padding:40px 60px;background:#fff;}
          h1{text-align:center;font-size:22px;margin-bottom:4px;}
          .sub{text-align:center;color:#888;font-size:12px;margin-bottom:30px;}
          .screen{text-align:center;padding:10px 40px;background:#e2e8f0;border-radius:60px 60px 0 0;
            width:60%;margin:0 auto 40px;font-size:13px;font-weight:bold;letter-spacing:4px;color:#64748b;}
          .grid{display:flex;flex-direction:column;align-items:center;gap:6px;}
          .row{display:flex;gap:5px;align-items:center;}
          .label{width:22px;text-align:center;font-size:11px;font-weight:bold;color:#94a3b8;}
          .seat{width:28px;height:28px;border:1.5px solid #cbd5e1;border-radius:5px;
            display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:bold;}
          .seat.vip{border-color:#E63946;color:#E63946;}
          .seat.blocked{background:#e2e8f0;color:#94a3b8;}
          .gap{width:14px;}
          .legend{display:flex;justify-content:center;gap:24px;margin-top:30px;font-size:11px;}
          .legend-item{display:flex;align-items:center;gap:6px;}
          .dot{width:14px;height:14px;border-radius:3px;border:1.5px solid #cbd5e1;}
        </style></head><body>
        <h1>${selectedStudio?.name}</h1>
        <p class="sub">Total Seats: ${totalSeats}</p>
        <div class="screen">S C R E E N</div>
        <div class="grid">
        ${seatGrid.map(row => `
          <div class="row">
            <div class="label">${row.rowLabel}</div>
            ${row.seats.map((seat, i) => `
              ${i === Math.floor(row.seats.length / 2) ? '<div class="gap"></div>' : ''}
              <div class="seat ${seat.status === 'blocked' ? 'blocked' : seat.isVIP ? 'vip' : ''}">${seat.label}</div>
            `).join('')}
            <div class="label">${row.rowLabel}</div>
          </div>`).join('')}
        </div>
        <div class="legend">
          <div class="legend-item"><div class="dot" style="border-color:#cbd5e1"></div> Standard</div>
          <div class="legend-item"><div class="dot" style="border-color:#E63946"></div> VIP</div>
          <div class="legend-item"><div class="dot" style="background:#e2e8f0;border-color:#94a3b8"></div> Blocked</div>
        </div>
        </body></html>`);
        pw.document.close();
        pw.focus();
        pw.print();
    };

    const handleAddStudio = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                name: addForm.name,
                total_rows: parseInt(addForm.total_rows),
                seats_per_row: parseInt(addForm.seats_per_row),
            };
            const res = await api.post('/studios', payload);
            toast.success(`Studio "${addForm.name}" created`);
            addNotification(`New studio "${addForm.name}" created`, 'success', 'create');
            setIsAddModalOpen(false);
            setAddForm({ name: '', total_rows: '', seats_per_row: '' });
            const newId = res.data.data?.id;
            fetchStudios(newId);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create studio');
        } finally {
            setSaving(false);
        }
    };

    const seatsPerRow = seatGrid[0]?.seats?.length || 0;

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                            {selectedStudio ? `${selectedStudio.name} — Seat Map` : 'Studios Management'}
                        </h1>
                        {studios.length > 0 && (
                            <select
                                className="text-sm font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brandred/30 focus:border-brandred"
                                value={selectedStudio?.id || ''}
                                onChange={(e) => fetchStudioDetail(parseInt(e.target.value))}
                            >
                                {studios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">Review seating, block/unblock seats, and manage halls.</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <button onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <Plus className="h-4 w-4 mr-2" /> Add Studio
                    </button>
                    <button onClick={handlePrintMap}
                        className="flex items-center px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <Printer className="h-4 w-4 mr-2" /> Print Map
                    </button>
                    <button onClick={() => setIsEditLayoutOpen(!isEditLayoutOpen)}
                        className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isEditLayoutOpen ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-brandred text-white hover:bg-red-700'}`}>
                        {isEditLayoutOpen ? <Save className="h-4 w-4 mr-2" /> : <Settings className="h-4 w-4 mr-2" />}
                        {isEditLayoutOpen ? 'Done Editing' : 'Edit Layout'}
                    </button>
                </div>
            </div>

            {isEditLayoutOpen && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4 mb-6 text-sm text-amber-800 dark:text-amber-300 font-medium">
                    🛠️ <strong>Edit Mode Active</strong> — Klik bangku untuk toggle Blocked/Available. Klik "Done Editing" selesai.
                </div>
            )}

            <div className="flex flex-col xl:flex-row gap-6">
                {/* ── Seat Grid Panel ── */}
                <div className="xl:flex-1 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center p-8 min-h-[560px] overflow-x-auto">
                    {/* Screen */}
                    <div className="w-full max-w-2xl mb-10 flex flex-col items-center">
                        <div className="w-4/5 h-10 border-t-8 border-slate-200 dark:border-slate-700 rounded-t-[60%] flex items-end justify-center pb-1">
                        </div>
                        <span className="text-slate-400 dark:text-slate-500 font-bold tracking-[6px] text-xs mt-1">SCREEN</span>
                        <div className="w-3/5 h-6 bg-gradient-to-b from-slate-100/60 dark:from-slate-800/60 to-transparent rounded-b-full blur-sm -mt-1"></div>
                    </div>

                    {/* Seats */}
                    {loading || loadingDetail ? (
                        <div className="flex items-center justify-center flex-1 py-16">
                            <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                        </div>
                    ) : seatGrid.length === 0 ? (
                        <div className="flex flex-col items-center justify-center flex-1 py-16 text-center">
                            <MonitorPlay className="h-14 w-14 text-slate-200 dark:text-slate-700 mb-4" />
                            <p className="text-slate-500 font-medium">
                                {studios.length === 0
                                    ? 'Belum ada studio. Tambah studio dulu!'
                                    : 'Studio ini tidak memiliki data bangku.'}
                            </p>
                        </div>
                    ) : (
                        <div ref={seatGridRef} className="flex flex-col gap-2">
                            {seatGrid.map((row) => (
                                <div key={row.rowLabel} className="flex items-center gap-1 md:gap-1.5">
                                    {/* Row Label Left */}
                                    <span className="w-6 text-center text-xs font-bold text-slate-400 flex-shrink-0">{row.rowLabel}</span>
                                    {/* Seats */}
                                    {row.seats.map((seat, idx) => (
                                        <>
                                            {idx === Math.floor(row.seats.length / 2) && (
                                                <div key={`aisle-${row.rowLabel}`} className="w-3 md:w-4 flex-shrink-0" />
                                            )}
                                            <button
                                                key={seat.id}
                                                onClick={() => toggleSeatBlock(seat.id)}
                                                disabled={seat.status === 'booked'}
                                                title={seat.status === 'blocked' ? 'Blocked — click to unblock' : seat.isVIP ? 'VIP Row' : seat.id}
                                                className={`flex-shrink-0 h-7 w-7 md:h-8 md:w-8 rounded-md text-[8px] md:text-[10px] font-bold flex items-center justify-center transition-all
                                                    ${isEditLayoutOpen && seat.status !== 'booked' ? 'hover:scale-110' : ''}
                                                    ${getSeatClass(seat)}`}
                                            >
                                                {seat.status === 'blocked' ? <Lock className="h-2.5 w-2.5" /> : seat.number}
                                            </button>
                                        </>
                                    ))}
                                    {/* Row Label Right */}
                                    <span className="w-6 text-center text-xs font-bold text-slate-400 flex-shrink-0">{row.rowLabel}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Legend */}
                    {seatGrid.length > 0 && (
                        <div className="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 w-full flex flex-wrap justify-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="h-5 w-5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"></div>
                                <span className="text-xs font-medium text-slate-500">Available</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-5 w-5 rounded bg-white dark:bg-slate-800 border border-brandred flex items-center justify-center">
                                    <span className="text-[8px] font-bold text-brandred">A1</span>
                                </div>
                                <span className="text-xs font-medium text-slate-500">VIP / Premium</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-5 w-5 rounded bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 flex items-center justify-center">
                                    <Lock className="h-2.5 w-2.5 text-slate-400" />
                                </div>
                                <span className="text-xs font-medium text-slate-500">Blocked</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-5 w-5 rounded bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-700"></div>
                                <span className="text-xs font-medium text-slate-500">Booked</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right Panel: Info + Pricing ── */}
                <div className="xl:w-72 space-y-5">
                    {/* Hall Details */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="h-9 w-9 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-lg">
                                <Info className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            </div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Hall Details</h2>
                        </div>
                        <div className="space-y-2.5">
                            {[
                                { label: 'Studio', value: selectedStudio?.name || '-' },
                                { label: 'Total Rows', value: seatGrid.length || selectedStudio?.total_rows || 0 },
                                { label: 'Seats/Row', value: seatsPerRow || selectedStudio?.seats_per_row || 0 },
                                { label: 'Total Seats', value: totalSeats },
                                { label: 'Blocked', value: blockedCount, valueClass: 'text-brandred font-bold' },
                                { label: 'Status', value: selectedStudio?.is_active !== false ? 'Active' : 'Inactive', valueClass: selectedStudio?.is_active !== false ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400' },
                            ].map(({ label, value, valueClass }) => (
                                <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
                                    <span className={`text-sm ${valueClass || 'text-slate-800 dark:text-slate-200 font-medium'}`}>{value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Maintenance toggle */}
                        <div className="mt-4 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                            <div>
                                <p className="text-sm font-bold text-slate-800 dark:text-white">Maintenance</p>
                                <p className="text-xs text-slate-500">Disable new bookings</p>
                            </div>
                            <button onClick={() => setMaintenanceMode(!maintenanceMode)}
                                className={`relative w-11 h-6 rounded-full transition-colors ${maintenanceMode ? 'bg-brandred' : 'bg-slate-300 dark:bg-slate-600'}`}>
                                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${maintenanceMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
                            </button>
                        </div>
                    </div>

                    {/* Pricing */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-9 w-9 flex items-center justify-center bg-green-100 dark:bg-green-900/30 rounded-lg">
                                <CreditCard className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pricing Tiers</h2>
                        </div>
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 bg-slate-400 rounded-full"></div>
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Standard</span>
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white">Rp 45.000</span>
                            </div>
                            <div className="flex items-center justify-between p-3 border border-brandred bg-brandred/5 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 bg-brandred rounded-full"></div>
                                    <span className="text-sm font-bold text-brandred">VIP / Premium</span>
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white">Rp 65.000</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Add Studio Modal ── */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsAddModalOpen(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">Add New Studio</h2>
                            <button onClick={() => setIsAddModalOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleAddStudio} className="px-6 py-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Studio Name *</label>
                                <input type="text" required value={addForm.name}
                                    onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                                    placeholder="e.g. Studio 3"
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Total Rows *</label>
                                    <input type="number" required min="1" max="26" value={addForm.total_rows}
                                        onChange={e => setAddForm({ ...addForm, total_rows: e.target.value })}
                                        placeholder="e.g. 8"
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Seats / Row *</label>
                                    <input type="number" required min="1" max="30" value={addForm.seats_per_row}
                                        onChange={e => setAddForm({ ...addForm, seats_per_row: e.target.value })}
                                        placeholder="e.g. 10"
                                        className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white"
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-slate-400">Total seats: {addForm.total_rows && addForm.seats_per_row ? parseInt(addForm.total_rows) * parseInt(addForm.seats_per_row) : '—'}</p>
                        </form>
                        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button type="button" onClick={() => setIsAddModalOpen(false)}
                                className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition-colors">
                                Cancel
                            </button>
                            <button disabled={saving} onClick={handleAddStudio}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-brandred rounded-lg hover:bg-red-700 disabled:opacity-60 transition-colors">
                                {saving ? 'Creating...' : 'Create Studio'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Studios;
