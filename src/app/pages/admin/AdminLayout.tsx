import { Link, Outlet, useLocation } from 'react-router';
import { LayoutDashboard, Hotel, Calendar, FileText, Settings, Server} from 'lucide-react';

export default function AdminLayout() {
  const location = useLocation();

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Дашборд', exact: true },
    { path: '/admin/rooms', icon: Hotel, label: 'Залы', exact: false },
    { path: '/admin/bookings', icon: Calendar, label: 'Бронирования', exact: false },
    { path: '/admin/logs', icon: FileText, label: 'Логи', exact: false },
    { path: '/admin/proxy', icon: Server, label: 'GO-прокси', exact: false },
  ];

  const isActive = (path: string, exact: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-card border-r border-border hidden lg:block">
        <div className="p-6">
          <h2 className="text-xl font-bold mb-6">Панель управления</h2>
          <nav className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-12 overflow-auto">
        <div className="lg:hidden mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition whitespace-nowrap ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card hover:bg-muted'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
