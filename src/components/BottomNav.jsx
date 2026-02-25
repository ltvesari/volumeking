import { NavLink } from 'react-router-dom';
import { Home, Users, Activity } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function BottomNav() {
    const activeSession = useStore((state) => state.activeSession);

    return (
        <nav className="bottom-nav">
            <NavLink
                to="/"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
                <Home size={24} />
                <span>Ana Sayfa</span>
            </NavLink>

            <NavLink
                to="/clients"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
                <Users size={24} />
                <span>Müşteriler</span>
            </NavLink>

            {activeSession && (
                <NavLink
                    to={`/session/${activeSession.clientId}`}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                    <Activity size={24} className="text-danger" />
                    <span className="text-danger">Aktif Seans</span>
                </NavLink>
            )}
        </nav>
    );
}
