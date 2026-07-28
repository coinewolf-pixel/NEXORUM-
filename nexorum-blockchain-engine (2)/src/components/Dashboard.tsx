import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Blocks, Zap, TrendingUp, Server, Clock } from 'lucide-react';

interface HealthData {
  status: string;
  engine: string;
  plugins: { name: string; chainId: number | string; symbol: string; active: boolean }[];
}

interface RpcStatus {
  name: string;
  chainId: number | string;
  latency: number;
  blockHeight: number;
  isHealthy: boolean;
}

export default function Dashboard() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [rpcStatus, setRpcStatus] = useState<RpcStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, rpcRes] = await Promise.all([
          fetch('/api/v1/health'),
          fetch('/api/v1/rpc/status'),
        ]);
        const healthData = await healthRes.json();
        const rpcData = await rpcRes.json();
        if (healthData.success) setHealth(healthData.data);
        if (rpcData.success) setRpcStatus(rpcData.data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { label: 'Active Networks', value: health?.plugins?.length || 0, icon: <Blocks size={20} />, color: 'text-nexorum-accent' },
    { label: 'RPC Latency', value: rpcStatus.length > 0 ? `${Math.round(rpcStatus.reduce((a, b) => a + (b.latency > 0 ? b.latency : 0), 0) / rpcStatus.filter(r => r.latency > 0).length || 1)}ms` : '—', icon: <Zap size={20} />, color: 'text-nexorum-success' },
    { label: 'Block Height', value: rpcStatus.length > 0 ? rpcStatus[0]?.blockHeight?.toLocaleString() || '—' : '—', icon: <TrendingUp size={20} />, color: 'text-nexorum-warning' },
    { label: 'Engine Status', value: health?.status === 'healthy' ? 'Online' : 'Offline', icon: <Activity size={20} />, color: health?.status === 'healthy' ? 'text-nexorum-success' : 'text-nexorum-danger' },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-nexorum-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel rounded-2xl p-4"
          >
            <div className={`mb-2 ${stat.color}`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-slate-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Plugins Status */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Server size={18} className="text-nexorum-accent" />
          <h2 className="text-lg font-semibold text-white">Plugin Engine</h2>
        </div>
        <div className="space-y-3">
          {health?.plugins?.map((plugin) => (
            <div
              key={plugin.name}
              className="flex items-center justify-between rounded-xl bg-nexorum-800/50 px-4 py-3 border border-white/5"
            >
              <div className="flex items-center gap-3">
                <div className={`h-2.5 w-2.5 rounded-full ${plugin.active ? 'bg-nexorum-success animate-pulse' : 'bg-nexorum-danger'}`} />
                <div>
                  <p className="text-sm font-medium text-white">{plugin.name}</p>
                  <p className="text-xs text-slate-500">Chain ID: {plugin.chainId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-nexorum-700 px-2 py-1 text-xs font-mono text-nexorum-accent">
                  {plugin.symbol}
                </span>
                <span className={`text-xs ${plugin.active ? 'text-nexorum-success' : 'text-nexorum-danger'}`}>
                  {plugin.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          )) || (
            <p className="text-sm text-slate-500">No plugins loaded</p>
          )}
        </div>
      </div>

      {/* RPC Monitor */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock size={18} className="text-nexorum-warning" />
          <h2 className="text-lg font-semibold text-white">RPC Monitor</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs text-slate-500">
                <th className="pb-2 font-medium">Network</th>
                <th className="pb-2 font-medium">Latency</th>
                <th className="pb-2 font-medium">Block Height</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rpcStatus.map((rpc) => (
                <tr key={rpc.name}>
                  <td className="py-3 font-medium text-white">{rpc.name}</td>
                  <td className="py-3 text-slate-400">
                    {rpc.latency > 0 ? `${rpc.latency}ms` : <span className="text-nexorum-danger">Timeout</span>}
                  </td>
                  <td className="py-3 font-mono text-slate-300">{rpc.blockHeight.toLocaleString()}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      rpc.isHealthy
                        ? 'bg-nexorum-success/10 text-nexorum-success'
                        : 'bg-nexorum-danger/10 text-nexorum-danger'
                    }`}>
                      {rpc.isHealthy ? 'Healthy' : 'Degraded'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
