import { Link, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { LogOut, User, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCounterStore } from '../../store/counterStore';

export default function Header() {
  const { user, logout, addBonusesFromClicks } = useApp();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { count, increment, reset } = useCounterStore();

  useEffect(() => {
    if (count > 0 && count % 25 === 0) {
      addBonusesFromClicks(count);
    }
  }, [count, addBonusesFromClicks]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <button onClick={increment} className="flex items-center gap-2 cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="font-bold text-lg">K</span>
            </div>
            <span className="font-bold text-xl hidden sm:block">Караоке</span>
          </button>

          {count > 0 && (
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
              <span>Нажатий: {count}</span>
              <button onClick={reset} className="text-destructive hover:underline">
                Сброс
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-muted rounded-lg transition"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="hover:text-primary transition">Главная</Link>
            <Link to="/rooms" className="hover:text-primary transition">Залы</Link>
            {user ? (
              <>
                {user.role === 'user' && (
                  <Link to="/profile" className="hover:text-primary transition">Мой кабинет</Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="hover:text-primary transition">Панель управления</Link>
                )}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
                    <User size={16} />
                    <span className="text-sm">{user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 hover:bg-destructive/20 rounded-lg transition"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login" className="px-6 py-2 bg-primary hover:bg-primary/80 rounded-full transition">
                Войти
              </Link>
            )}
          </nav>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-4">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Главная</Link>
              <Link to="/rooms" onClick={() => setMobileMenuOpen(false)}>Залы</Link>
              {user ? (
                <>
                  {user.role === 'user' && (
                    <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>Мой кабинет</Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Панель управления</Link>
                  )}
                  <button onClick={handleLogout} className="flex items-center gap-2 hover:text-destructive transition text-left">
                    <LogOut size={20} />
                    Выйти
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-6 py-2 bg-primary hover:bg-primary/80 rounded-full transition text-center">
                  Войти
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}