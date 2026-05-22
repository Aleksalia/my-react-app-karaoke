import { useState, useEffect } from 'react';
import { proxyApi, IPRule } from '../../../services/proxyApi';
import { Shield, Plus, Trash2, RefreshCw, Database } from 'lucide-react';
import { toast } from 'sonner';
import ProxyMetrics from '../../components/ProxyMetrics';

export default function AdminProxy() {
  const [rules, setRules] = useState<IPRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRule, setNewRule] = useState({
    type: 'allow' as 'allow' | 'deny' | 'gray',
    value: '',
    comment: ''
  });
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchRules = async () => {
    try {
      const response = await proxyApi.getIPRules();
      setRules(response.data);
    } catch (error) {
      console.error('Ошибка загрузки правил:', error);
      toast.error('Не удалось загрузить правила доступа');
    } finally {
      setLoading(false);
    }
  };

  const addRule = async () => {
    if (!newRule.value) {
      toast.error('Введите IP-адрес или диапазон');
      return;
    }
    try {
      await proxyApi.addIPRule(newRule);
      toast.success('Правило добавлено');
      setNewRule({ type: 'allow', value: '', comment: '' });
      setShowAddForm(false);
      fetchRules();
    } catch (error) {
      toast.error('Ошибка добавления правила');
    }
  };

  const deleteRule = async (id: string) => {
    if (confirm('Удалить правило?')) {
      try {
        await proxyApi.deleteIPRule(id);
        toast.success('Правило удалено');
        fetchRules();
      } catch (error) {
        toast.error('Ошибка удаления');
      }
    }
  };

  const clearCache = async () => {
    try {
      await proxyApi.clearCache();
      toast.success('Кэш очищен');
    } catch (error) {
      toast.error('Ошибка очистки кэша');
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'allow': return 'text-green-500 bg-green-500/10';
      case 'deny': return 'text-red-500 bg-red-500/10';
      case 'gray': return 'text-yellow-500 bg-yellow-500/10';
      default: return '';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'allow': return 'Разрешить';
      case 'deny': return 'Запретить';
      case 'gray': return 'Captcha';
      default: return type;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">GO-прокси</h1>
        <div className="flex gap-2">
          <button
            onClick={clearCache}
            className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl transition"
          >
            <Database size={18} />
            Очистить кэш
          </button>
          <button
            onClick={fetchRules}
            className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl transition"
          >
            <RefreshCw size={18} />
            Обновить
          </button>
        </div>
      </div>

      <ProxyMetrics />

      <div className="bg-card rounded-2xl p-6 border border-border">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Shield size={24} className="text-primary" />
            <h2 className="text-xl font-bold">IP-правила доступа</h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/80 rounded-xl transition"
          >
            <Plus size={18} />
            Добавить правило
          </button>
        </div>

        {showAddForm && (
          <div className="mb-6 p-4 bg-muted/30 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={newRule.type}
                onChange={(e) => setNewRule({ ...newRule, type: e.target.value as 'allow' | 'deny' | 'gray' })}
                className="px-4 py-2 rounded-xl bg-input-background border border-border"
              >
                <option value="allow">Разрешить</option>
                <option value="deny">Запретить</option>
                <option value="gray">Captcha</option>
              </select>
              <input
                type="text"
                value={newRule.value}
                onChange={(e) => setNewRule({ ...newRule, value: e.target.value })}
                placeholder="IP, CIDR или диапазон"
                className="px-4 py-2 rounded-xl bg-input-background border border-border"
              />
              <input
                type="text"
                value={newRule.comment}
                onChange={(e) => setNewRule({ ...newRule, comment: e.target.value })}
                placeholder="Комментарий"
                className="px-4 py-2 rounded-xl bg-input-background border border-border"
              />
              <button
                onClick={addRule}
                className="px-4 py-2 bg-primary hover:bg-primary/80 rounded-xl transition"
              >
                Добавить
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">ID</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Тип</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Значение</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Комментарий</th>
                <th className="text-left py-3 text-sm font-medium text-muted-foreground">Действия</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">Загрузка...</td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">Нет правил</td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id} className="border-b border-border/50 hover:bg-muted/20 transition">
                    <td className="py-3 text-sm font-mono">{rule.id?.slice(0, 8)}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${getTypeColor(rule.type)}`}>
                        {getTypeLabel(rule.type)}
                      </span>
                    </td>
                    <td className="py-3 text-sm font-mono">{rule.value}</td>
                    <td className="py-3 text-sm text-muted-foreground">{rule.comment || '-'}</td>
                    <td className="py-3">
                      <button onClick={() => deleteRule(rule.id)} className="p-1 hover:text-destructive transition">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}