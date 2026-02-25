import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useState } from 'react';
import { Plus, CheckCircle, Trash2, Dumbbell } from 'lucide-react';

export default function Session() {
    const { clientId } = useParams();
    const navigate = useNavigate();

    const activeSession = useStore(state => state.activeSession);
    const client = useStore(state => state.clients.find(c => c.id === clientId));
    const addRowToSession = useStore(state => state.addRowToSession);
    const deleteRowFromSession = useStore(state => state.deleteRowFromSession);
    const finishSession = useStore(state => state.finishSession);
    const cancelSession = useStore(state => state.cancelSession);

    const [exerciseName, setExerciseName] = useState('');
    const [weight, setWeight] = useState('');
    const [reps, setReps] = useState('');

    if (!activeSession || activeSession.clientId !== clientId) {
        return (
            <div className="page-container text-center flex-col justify-center items-center h-screen">
                <h2 className="text-xl mb-4">Aktif seans bulunamadı!</h2>
                <button className="btn btn-secondary w-full max-w-xs" onClick={() => navigate('/')}>Ana Sayfaya Dön</button>
            </div>
        );
    }

    const handleAddRow = (e) => {
        e.preventDefault();
        if (exerciseName.trim() && weight && reps) {
            addRowToSession(exerciseName.trim(), weight, reps);
            // reset only weight and reps so they can quickly add another set of same exercise
            setWeight('');
            setReps('');
        }
    };

    const handleFinish = () => {
        finishSession();
        navigate(`/client/${clientId}`);
    };

    const currentVolume = activeSession.rows.reduce((total, row) => total + (row.reps * row.weight), 0);

    return (
        <div className="page-container" style={{ paddingBottom: '100px' }}>
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-danger animate-pulse"></span>
                        Antrenman Kaydı
                    </h1>
                    <p className="text-secondary">{client?.name}</p>
                </div>
                <button onClick={handleFinish} className="btn btn-primary px-4 py-2 text-sm flex gap-2">
                    <CheckCircle size={18} /> Bitir
                </button>
            </div>

            {/* Notebook Form */}
            <form onSubmit={handleAddRow} className="glass-panel p-4 mb-6" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--primary)' }}>
                <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-primary">
                    <Dumbbell size={16} /> Yeni Set Ekle
                </h3>
                <div className="flex-col gap-3">
                    <input
                        type="text"
                        placeholder="Hareketin Adı (Örn: Bench Press)"
                        className="form-control"
                        value={exerciseName}
                        onChange={(e) => setExerciseName(e.target.value)}
                        required
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="number"
                            placeholder="Ağırlık (kg)"
                            className="form-control"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            required
                        />
                        <input
                            type="number"
                            placeholder="Tekrar Sayısı"
                            className="form-control"
                            value={reps}
                            onChange={(e) => setReps(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block flex items-center justify-center gap-2 mt-2">
                        <Plus size={18} /> Deftere Yaz
                    </button>
                </div>
            </form>

            {/* Notebook List */}
            <div className="glass-panel p-2">
                <div className="flex justify-between items-center px-2 py-2 mb-2 border-b border-border-color">
                    <span className="text-sm font-bold">Yapılan Setler ({activeSession.rows.length})</span>
                    <span className="text-xs text-accent font-bold">Toplam: {currentVolume} kg</span>
                </div>

                <div className="flex-col gap-2">
                    {activeSession.rows.length === 0 ? (
                        <p className="text-center text-secondary py-6 text-sm">Henüz hareket eklemediniz.</p>
                    ) : (
                        activeSession.rows.map((row, index) => (
                            <div key={row.id} className="flex items-center justify-between bg-bg-dark p-3 rounded-lg border border-border-color">
                                <div className="flex items-center gap-3">
                                    <span className="text-secondary text-xs font-mono">{index + 1}.</span>
                                    <div>
                                        <div className="font-bold text-sm text-white">{row.exerciseName}</div>
                                        <div className="text-xs text-secondary mt-1">
                                            {row.weight} kg <span className="mx-1">x</span> {row.reps} tekrar
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => deleteRowFromSession(row.id)}
                                    className="btn-icon text-secondary hover:text-danger bg-transparent p-2"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <button className="btn w-full text-secondary text-sm mt-4" onClick={() => {
                cancelSession();
                navigate(-1);
            }}>
                Seansı İptal Et
            </button>
        </div>
    );
}
