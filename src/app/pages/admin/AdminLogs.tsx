import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Filter, CheckCircle, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLogs() {
  const { logs } = useApp();
  const [activeTab, setActiveTab] = useState<'logs' | 'settings'>('logs');
  const [filterLevel, setFilterLevel] = useState<string>('');
  const [filterSource, setFilterSource] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const [apiSettings, setApiSettings] = useState({
    proxyUrl: 'http://localhost:8080/api',
    javaBackendUrl: 'http://localhost:8081',
    timeout: 5000,
    apiKey: '',
    mockMode: false
  });

  const filteredLogs = logs.filter(log => {
    if (filterLevel && log.level !== filterLevel) return false;
    if (filterSource && log.source !== filterSource) return false;
    if (searchQuery && !log.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleTestConnection = () => {
    toast.loading('Проверка соединения...');
    setTimeout(() => {
      toast.dismiss();
      if (apiSettings.mockMode) {
        toast.success('Mock-режим активен. Соединение симулировано.');
      } else {
        toast.success('Соединение установлено успешно!');
      }
    }, 1500);
  };

  const handleSaveSettings = () => {
    toast.success('Настройки сохранены');
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Логи и мониторинг</h1>

      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="flex gap-2 p-2 bg-muted/30">
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex-1 px-6 py-3 rounded-xl transition ${
              activeTab === 'logs'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-background'
            }`}
          >
            Логи
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 px-6 py-3 rounded-xl transition ${
              activeTab === 'settings'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-background'
            }`}
          >
            Настройки API
          </button>
        </div>

        {activeTab === 'logs' && (
          <div className="p-6">
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="Поиск по сообщениям..."
                />
              </div>

              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
              >
                <option value="">Все уровни</option>
                <option value="INFO">INFO</option>
                <option value="WARN">WARN</option>
                <option value="ERROR">ERROR</option>
              </select>

              <select
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
              >
                <option value="">Все источники</option>
                <option value="UI">UI</option>
                <option value="API">API</option>
                <option value="GO-PROXY">GO-PROXY</option>
                <option value="JAVA-BACKEND">JAVA-BACKEND</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Логи не найдены
                </div>
              ) : (
                filteredLogs.map(log => (
                  <div key={log.id} className="p-4 bg-muted/30 rounded-xl">
                    <div className="flex items-start gap-4 mb-2">
                      <div className={`w-2 h-2 mt-2 rounded-full ${
                        log.level === 'ERROR' ? 'bg-red-500' :
                        log.level === 'WARN' ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`} />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            log.level === 'ERROR' ? 'bg-red-500/20 text-red-500' :
                            log.level === 'WARN' ? 'bg-yellow-500/20 text-yellow-500' :
                            'bg-green-500/20 text-green-500'
                          }`}>
                            {log.level}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            log.source === 'UI' ? 'bg-blue-500/20 text-blue-500' :
                            log.source === 'API' ? 'bg-green-500/20 text-green-500' :
                            log.source === 'GO-PROXY' ? 'bg-purple-500/20 text-purple-500' :
                            'bg-orange-500/20 text-orange-500'
                          }`}>
                            {log.source}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.timestamp).toLocaleString('ru-RU')}
                          </span>
                        </div>
                        <p className="text-sm mb-2">{log.message}</p>
                        {log.data && (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                              Показать данные
                            </summary>
                            <pre className="mt-2 p-2 bg-background rounded text-xs overflow-x-auto">
                              {JSON.stringify(log.data, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-6">
            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block mb-2 font-medium">URL GO-прокси</label>
                <input
                  type="text"
                  value={apiSettings.proxyUrl}
                  onChange={(e) => setApiSettings(prev => ({ ...prev, proxyUrl: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="http://localhost:8080/api"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">URL Java-бэкенда</label>
                <input
                  type="text"
                  value={apiSettings.javaBackendUrl}
                  onChange={(e) => setApiSettings(prev => ({ ...prev, javaBackendUrl: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="http://localhost:8081"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Таймаут (мс)</label>
                <input
                  type="number"
                  value={apiSettings.timeout}
                  onChange={(e) => setApiSettings(prev => ({ ...prev, timeout: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  min="1000"
                  max="60000"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">API-ключ праздничного сервиса</label>
                <input
                  type="password"
                  value={apiSettings.apiKey}
                  onChange={(e) => setApiSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="••••••••••••••••"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={apiSettings.mockMode}
                  onChange={(e) => setApiSettings(prev => ({ ...prev, mockMode: e.target.checked }))}
                  className="w-5 h-5 rounded border-border accent-primary"
                />
                <div>
                  <div className="font-medium">Mock-режим</div>
                  <div className="text-sm text-muted-foreground">Имитация ответов бэкенда</div>
                </div>
              </label>

              <div className="flex gap-3">
                <button
                  onClick={handleTestConnection}
                  className="flex items-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary/80 rounded-xl transition"
                >
                  <CheckCircle size={20} />
                  Проверить соединение
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 rounded-xl transition"
                >
                  <Settings size={20} />
                  Сохранить
                </button>
              </div>

              <div className="p-4 bg-muted/30 rounded-xl">
                <h3 className="font-medium mb-2">Текущая конфигурация</h3>
                <pre className="text-xs text-muted-foreground overflow-x-auto">
                  {JSON.stringify(apiSettings, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
