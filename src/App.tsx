import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'owner' | 'employee' | null>(null);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const savedLogin = localStorage.getItem('userLogin');
    if (savedLogin) {
      const { role, name } = JSON.parse(savedLogin);
      setUserRole(role);
      setUserName(name);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = (role: 'owner' | 'employee', name: string) => {
    setUserRole(role);
    setUserName(name);
    setIsLoggedIn(true);
    localStorage.setItem('userLogin', JSON.stringify({ role, name }));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    setUserName('');
    localStorage.removeItem('userLogin');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {!isLoggedIn ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Dashboard userRole={userRole!} userName={userName} supabase={supabase} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
