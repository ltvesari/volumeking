import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import { Users, Activity, Play } from 'lucide-react';

export default function Dashboard() {
    const clients = useStore(state => state.clients);
    const activeSession = useStore(state => state.activeSession);

    return (
        <div className="page-container">
            <div className="header-row">
                <div>
                    <h1 className="text-xl">Hoş Geldiniz, <span className="text-primary">Antrenör 👋</span></h1>
                    <p className="text-secondary mt-2">Bugünkü antrenmanları planlayın.</p>
                </div>
            </div>

            {activeSession && (
                <div className="glass-panel clickable" style={{ borderColor: 'var(--danger)', boxShadow: '0 4px 20px rgba(239, 68, 68, 0.2)' }}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="btn-icon bg-danger-glow" style={{ background: 'rgba(239,68,68,0.2)' }}>
                                <Activity className="text-danger" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold">Devam Eden Seans</h3>
                                <p className="text-sm text-secondary">Müşteri kimliği: {activeSession.clientId}</p>
                            </div>
                        </div>
                        <Link to={`/session/${activeSession.clientId}`} className="btn btn-danger btn-icon">
                            <Play size={20} />
                        </Link>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="glass-panel text-center">
                    <div className="flex justify-center mb-2">
                        <Users size={32} className="text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">{clients.length}</h2>
                    <p className="text-sm text-secondary">Aktif Müşteri</p>
                </div>

                <div className="glass-panel text-center">
                    <div className="flex justify-center mb-2">
                        <Activity size={32} className="text-accent" />
                    </div>
                    <h2 className="text-2xl font-bold">4</h2>
                    <p className="text-sm text-secondary">Bu Hafta Seans</p>
                </div>
            </div>

            <h2 className="text-lg font-bold mb-4">Son Eklenen Müşteriler</h2>
            <div className="flex-col gap-3">
                {clients.slice(0, 3).map(client => (
                    <Link key={client.id} to={`/client/${client.id}`} style={{ textDecoration: 'none' }}>
                        <div className="glass-panel clickable flex items-center justify-between m-0 mb-3 p-3">
                            <div className="flex items-center gap-3">
                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #2563eb)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                    {client.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-medium text-white">{client.name}</h3>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
