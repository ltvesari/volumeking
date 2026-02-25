import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Play, Activity, Trash2, CalendarRange, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function ClientDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const client = useStore(state => state.clients.find(c => c.id === id));

    const allWorkouts = useStore(state => state.workouts);
    const workouts = useMemo(() => {
        return allWorkouts
            .filter(w => w.clientId === id)
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [allWorkouts, id]);

    const calculateWorkoutVolume = useStore(state => state.calculateWorkoutVolume);
    const startSession = useStore(state => state.startSession);
    const deleteClient = useStore(state => state.deleteClient);

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const confirmDeleteClient = () => {
        deleteClient(id);
        navigate('/clients');
    };

    const startNewWorkout = () => {
        startSession(id, 1.0);
        navigate(`/session/${id}`);
    };

    const chartData = useMemo(() => {
        return workouts.map(w => ({
            date: new Date(w.date).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
            volume: calculateWorkoutVolume(w),
            intensity: w.intensityMultiplier
        }));
    }, [workouts, calculateWorkoutVolume]);

    const filteredTotalVolume = useMemo(() => {
        return workouts.reduce((total, w) => {
            const wDate = new Date(w.date);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;

            if (start && wDate < start) return total;
            if (end && wDate > end) return total;

            return total + calculateWorkoutVolume(w);
        }, 0);
    }, [workouts, startDate, endDate, calculateWorkoutVolume]);

    if (!client) return <div className="p-4 text-center mt-10">Müşteri bulunamadı.</div>;

    return (
        <div className="page-container" style={{ paddingBottom: '90px' }}>
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="btn-icon bg-opacity-20 hover:bg-opacity-30 flex items-center justify-center p-2 rounded-full border border-border-color text-text-primary">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-xl">Profil Detayı</h1>
                </div>
                <button onClick={() => setShowDeleteModal(true)} className="btn-icon text-secondary hover:text-danger bg-transparent p-2">
                    <Trash2 size={24} />
                </button>
            </div>

            <div className="glass-panel text-center mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary rounded-full filter blur-3xl opacity-20 -mr-10 -mt-10 pointer-events-none"></div>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #2563eb)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 'bold', border: '3px solid rgba(255,255,255,0.2)', margin: '0 auto 12px' }}>
                    {client.name.charAt(0)}
                </div>
                <h2 className="text-2xl font-bold mb-1">{client.name}</h2>

                <div className="flex justify-center gap-6 mt-6">
                    <div className="text-center">
                        <span className="block text-2xl font-bold text-white">{workouts.length}</span>
                        <span className="text-xs text-secondary">Antrenman Sayısı</span>
                    </div>
                </div>
            </div>

            <button onClick={startNewWorkout} className="btn btn-primary btn-block mb-6 py-4 flex justify-center items-center gap-2">
                <Play fill="currentColor" size={20} /> Antrenman Başlat
            </button>

            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <CalendarRange size={20} className="text-primary" /> Tarih Arası Toplam Hacim
            </h3>

            <div className="glass-panel p-4 mb-6">
                <div className="flex gap-2 mb-4">
                    <div className="flex-1">
                        <label className="text-xs text-secondary mb-1 block">Başlangıç</label>
                        <input
                            type="date"
                            className="form-control text-sm px-2 py-2"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div className="flex-1">
                        <label className="text-xs text-secondary mb-1 block">Bitiş</label>
                        <input
                            type="date"
                            className="form-control text-sm px-2 py-2"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>
                <div className="text-center p-3 bg-bg-dark rounded-lg border border-border-color">
                    <span className="text-sm text-secondary block mb-1">Seçili Tarihlerdeki Toplam Hacim</span>
                    <span className="text-xl font-bold text-accent">{filteredTotalVolume} kg</span>
                </div>
            </div>

            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Activity size={20} className="text-primary" /> Hacim Gelişimi Grafiği
            </h3>

            <div className="glass-panel p-2 py-4 mb-6">
                {chartData.length > 0 ? (
                    <div style={{ width: '100%', height: 250 }}>
                        <ResponsiveContainer>
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} width={40} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--bg-panel)', border: 'var(--glass-border)', borderRadius: '8px', color: 'white' }}
                                    itemStyle={{ color: 'var(--primary)' }}
                                />
                                <Line type="monotone" dataKey="volume" name="Toplam Hacim" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-center text-sm text-secondary py-10">Henüz antrenman verisi yok.</p>
                )}
            </div>

            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Clock size={20} className="text-primary" /> Geçmiş Antrenmanlar
            </h3>

            <div className="flex-col gap-3 mb-6">
                {workouts.length === 0 ? (
                    <p className="text-center text-sm text-secondary py-4">Kayıtlı antrenman yok.</p>
                ) : (
                    [...workouts].reverse().map(workout => (
                        <div key={workout.id} className="glass-panel p-4 mb-0 border border-border-color">
                            <div className="flex items-center justify-between mb-3 border-b border-border-color pb-2">
                                <span className="font-bold text-white">
                                    {new Date(workout.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                                <span className="text-xs font-bold text-accent px-2 py-1 bg-accent bg-opacity-20 rounded">
                                    {calculateWorkoutVolume(workout)} kg
                                </span>
                            </div>
                            {workout.rows && workout.rows.length > 0 ? (
                                <div className="flex-col gap-2">
                                    {workout.rows.map((row, idx) => (
                                        <div key={row.id} className="flex items-center gap-3 text-sm">
                                            <span className="text-secondary text-xs">{idx + 1}.</span>
                                            <span className="text-white flex-1">{row.exerciseName}</span>
                                            <span className="text-secondary font-mono">{row.weight} kg x {row.reps}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-secondary mt-2">Bu seansta hareket girilmemiş.</p>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Custom Delete Modal Overlay */}
            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="glass-panel modal-content text-center p-6 border-danger">
                        <Trash2 size={48} className="text-danger mx-auto mb-4" />
                        <h2 className="text-xl font-bold mb-2">Müşteriyi Sil</h2>
                        <p className="text-secondary text-sm mb-6">
                            <b>{client.name}</b> adlı müşteriyi ve tüm antrenman geçmişini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
                        </p>
                        <div className="flex gap-4">
                            <button className="btn btn-secondary flex-1" onClick={() => setShowDeleteModal(false)}>İptal</button>
                            <button className="btn btn-danger flex-1" onClick={confirmDeleteClient}>Evet, Sil</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
