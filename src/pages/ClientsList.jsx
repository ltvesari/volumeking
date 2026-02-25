import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { useState } from 'react';

export default function ClientsList() {
    const clients = useStore(state => state.clients);
    const addClient = useStore(state => state.addClient);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [newClientName, setNewClientName] = useState('');

    const handleAddClient = (e) => {
        e.preventDefault();
        if (newClientName.trim()) {
            addClient({ name: newClientName.trim() });
            setNewClientName('');
            setShowAddModal(false);
        }
    };

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="page-container">
            <div className="header-row">
                <h1 className="text-xl">Müşterilerim</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="btn btn-primary btn-icon"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="form-group relative mb-6">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Müşteri ara..."
                    style={{ paddingLeft: '2.5rem' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="text-secondary absolute" style={{ left: '1rem', top: '50%', transform: 'translateY(-50%)' }} size={18} />
            </div>

            <div className="flex-col gap-3">
                {filteredClients.map(client => (
                    <Link key={client.id} to={`/client/${client.id}`} style={{ textDecoration: 'none' }}>
                        <div className="glass-panel clickable flex items-center justify-between m-0 mb-3 p-4">
                            <div className="flex items-center gap-4">
                                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #2563eb)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                    {client.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg">{client.name}</h3>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Add Client Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="glass-panel modal-content p-6">
                        <h2 className="text-xl font-bold mb-4">Yeni Müşteri Ekle</h2>
                        <form onSubmit={handleAddClient}>
                            <div className="form-group">
                                <label className="form-label">Müşteri Adı Soyadı</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Örn: Mehmet Demir"
                                    value={newClientName}
                                    onChange={(e) => setNewClientName(e.target.value)}
                                    autoFocus
                                    required
                                />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button type="button" className="btn btn-secondary flex-1" onClick={() => setShowAddModal(false)}>İptal</button>
                                <button type="submit" className="btn btn-primary flex-1">Kaydet</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
