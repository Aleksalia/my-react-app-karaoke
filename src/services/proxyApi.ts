import axios from 'axios';

const PROXY_BASE = 'http://localhost:8080';

export interface ProxyMetrics {
  uptime_seconds: number;
  requests: number;
  rps: number;
  allowed: number;
  denied: number;
  cache_hits: number;
  cache_misses: number;
  active_connections: number;
  traffic_in_bytes: number;
  traffic_out_bytes: number;
  latency: {
    p50_ms: number;
    p95_ms: number;
    p99_ms: number;
  };
  top_clients: Array<{
    ip: string;
    requests: number;
    in_bytes: number;
    out_bytes: number;
  }>;
  upstream: {
    healthy: boolean;
    latency_ms: number;
    errors: number;
  };
}

export interface IPRule {
  id: string;
  type: 'allow' | 'deny' | 'gray';
  value: string;
  comment?: string;
  created_at?: string;
}

export const proxyApi = {
  getMetrics: () => axios.get<ProxyMetrics>(`${PROXY_BASE}/metrics`),
  getIPRules: () => axios.get<IPRule[]>(`${PROXY_BASE}/api/ip_access/allowlists`),
  addIPRule: (rule: Omit<IPRule, 'id' | 'created_at'>) =>
    axios.post<IPRule>(`${PROXY_BASE}/api/ip_access/allowlists`, rule),
  deleteIPRule: (id: string) =>
    axios.delete(`${PROXY_BASE}/api/ip_access/allowlists/${id}`),
  checkIP: (ip: string) =>
    axios.get<{ ip: string; decision: string; reason: string; rule_id?: string }>(
      `${PROXY_BASE}/api/ip_access/check?ip=${ip}`
    ),
  clearCache: () => axios.delete(`${PROXY_BASE}/api/cache/all`),
  clearStaleCache: () => axios.delete(`${PROXY_BASE}/api/cache/stale`),
  deleteCacheKey: (key: string) => axios.delete(`${PROXY_BASE}/api/cache/${key}`),
  deleteCacheByPrefix: (prefix: string) =>
    axios.delete(`${PROXY_BASE}/api/cache/prefix/${prefix}`),
  deleteCacheByTag: (tag: string) => axios.delete(`${PROXY_BASE}/api/cache/tag/${tag}`),
};