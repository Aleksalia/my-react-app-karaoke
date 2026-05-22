import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from './../context/AppContext';
import { User, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { SyntheticEvent } from 'react';

export default function LoginPage() {
  const { login, addLog } = useApp();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const success = login(email, password, role);
      setIsLoading(false);

      if (success) {
        addLog({
          level: 'INFO',
          source: 'UI',
          message: `Пользователь ${email} авторизован как ${role}`,
          data: { email, role }
        });
        toast.success('Успешный вход!');
        navigate(role === 'admin' ? '/admin' : '/');
      } else {
        addLog({
          level: 'WARN',
          source: 'UI',
          message: `Неудачная попытка входа: ${email}`,
          data: { email, role }
        });
        toast.error('Неверные данные для входа');
      }
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <User size={40} />
          </div>
          <h1 className="text-3xl font-bold mb-2">Вход в систему</h1>
          <p className="text-muted-foreground">Войдите для доступа к своему аккаунту</p>
        </div>

        <div className="bg-card p-8 rounded-3xl border border-border">
          <div className="flex gap-2 mb-6 p-1 bg-muted rounded-2xl">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex-1 py-2 px-4 rounded-xl transition ${
                role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-background'
              }`}
            >
              Пользователь
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 px-4 rounded-xl transition ${
                role === 'admin'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-background'
              }`}
            >
              Администратор
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block mb-2 text-sm">Email</label>
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder={role === 'user' ? 'user@example.com' : 'admin@example.com'}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">Пароль</label>
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-primary hover:bg-primary/80 rounded-xl transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-muted/50 rounded-xl">
            <p className="text-sm text-muted-foreground mb-2">Тестовые данные:</p>
            <div className="text-sm space-y-1">
              <div><strong>Пользователь:</strong> user@example.com</div>
              <div><strong>Админ:</strong> admin@example.com</div>
      
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}