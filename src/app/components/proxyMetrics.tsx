import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { proxyApi, ProxyMetrics as ProxyMetricsType } from '../../services/proxyApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, CheckCircle, Database, Wifi, Users, HardDrive, Cpu, Server } from 'lucide-react';
import { toast } from 'sonner';

export interface ProxyMetricsHandle {
  fetchMetrics: () => Promise<void>;
}

const ProxyMetrics = forwardRef<ProxyMetricsHandle>((_, ref) => {
  const [metrics, setMetrics] = useState<ProxyMetricsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<Array<{ time: string; rps: number }>>([]);

  const fetchMetrics = async () => {
    try {
      const response = await proxyApi.getMetrics();
      setMetrics(response.data);
      setHistory(prev => {
        const newHistory = [...prev, {
          time: new Date().toLocaleTimeString(),
          rps: response.data.rps,
        }];
        if (newHistory.length > 30) newHistory.shift();
        return newHistory;
      });
    } catch (error) {
      console.error('Ошибка загрузки метрик:', error);
      toast.error('Не удалось загрузить метрики прокси');
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    fetchMetrics
  }));

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!metrics) return null;

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (days > 0) return `${days}д ${hours}ч`;
    if (hours > 0) return `${hours}ч ${minutes}м`;
    return `${minutes}м`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">GO-прокси мониторинг</h2>
        <button
          onClick={fetchMetrics}
          className="px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-xl transition text-sm"
        >
          Обновить
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Activity size={18} />
            <span className="text-sm">RPS</span>
          </div>
          <div className="text-2xl font-bold text-primary">{metrics.rps.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground">Всего: {metrics.requests}</div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <CheckCircle size={18} />
            <span className="text-sm">Доступ</span>
          </div>
          <div className="text-2xl font-bold text-green-500">{metrics.allowed}</div>
          <div className="text-xs text-muted-foreground">Отказов: {metrics.denied}</div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Database size={18} />
            <span className="text-sm">Кэш</span>
          </div>
          <div className="text-2xl font-bold text-primary">{metrics.cache_hits}</div>
          <div className="text-xs text-muted-foreground">Промахов: {metrics.cache_misses}</div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Server size={18} />
            <span className="text-sm">Upstream</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${metrics.upstream.healthy ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-2xl font-bold text-primary">{metrics.upstream.latency_ms} мс</span>
          </div>
          <div className="text-xs text-muted-foreground">Ошибок: {metrics.upstream.errors}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Users size={18} />
            <span className="text-sm">Активные соединения</span>
          </div>
          <div className="text-2xl font-bold">{metrics.active_connections}</div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <HardDrive size={18} />
            <span className="text-sm">Трафик</span>
          </div>
          <div className="text-2xl font-bold">{formatBytes(metrics.traffic_in_bytes + metrics.traffic_out_bytes)}</div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Cpu size={18} />
            <span className="text-sm">Uptime</span>
          </div>
          <div className="text-2xl font-bold">{formatUptime(metrics.uptime_seconds)}</div>
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border border-border">
        <h3 className="text-lg font-bold mb-4">Нагрузка (RPS)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(166, 161, 94, 0.2)" />
            <XAxis dataKey="time" stroke="#A6A15E" />
            <YAxis stroke="#A6A15E" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0d2236',
                border: '1px solid rgba(166, 161, 94, 0.2)',
                borderRadius: '12px'
              }}
            />
            <Line type="monotone" dataKey="rps" stroke="#93032E" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <div className="text-sm text-muted-foreground mb-1">P50</div>
          <div className="text-2xl font-bold text-primary">{metrics.latency.p50_ms} мс</div>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <div className="text-sm text-muted-foreground mb-1">P95</div>
          <div className="text-2xl font-bold text-primary">{metrics.latency.p95_ms} мс</div>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <div className="text-sm text-muted-foreground mb-1">P99</div>
          <div className="text-2xl font-bold text-primary">{metrics.latency.p99_ms} мс</div>
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border border-border">
        <h3 className="text-lg font-bold mb-4">Топ клиентов</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 text-sm font-medium text-muted-foreground">IP</th>
                <th className="text-right py-2 text-sm font-medium text-muted-foreground">Запросы</th>
                <th className="text-right py-2 text-sm font-medium text-muted-foreground">Трафик</th>
              </tr>
            </thead>
            <tbody>
              {metrics.top_clients.map((client, idx) => (
                <tr key={idx} className="border-b border-border/50">
                  <td className="py-2 text-sm font-mono">{client.ip}</td>
                  <td className="py-2 text-sm text-right">{client.requests}</td>
                  <td className="py-2 text-sm text-right">{formatBytes(client.out_bytes + client.in_bytes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

ProxyMetrics.displayName = 'ProxyMetrics';

export default ProxyMetrics;