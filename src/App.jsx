import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from './store/useStore';
import Dashboard from './pages/Dashboard';
import ClientsList from './pages/ClientsList';
import ClientDetail from './pages/ClientDetail';
import Session from './pages/Session';
import BottomNav from './components/BottomNav';
import './App.css';

function App() {
  const fetchData = useStore(state => state.fetchData);
  const isLoading = useStore(state => state.isLoading);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return <div className="app-container flex items-center justify-center min-h-screen"><div className="text-secondary text-lg font-bold animate-pulse">Veriler Yükleniyor...</div></div>;
  }

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<ClientsList />} />
          <Route path="/client/:id" element={<ClientDetail />} />
          <Route path="/session/:clientId" element={<Session />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}

export default App;
