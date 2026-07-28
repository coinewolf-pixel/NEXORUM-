import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Link2, Shield, Activity } from 'lucide-react';

interface NetworkInfo {
  name: string;
  chainId: number | string;
  symbol: string;
  rpcUrls: string[];
  active: boolean;
}

export default function NetworkCard() {
  const [networks, setNetworks] = useState<NetworkInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/networks')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setNetworks(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-nexorum-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {networks.map((net, i) => (
        <motion.div
          key={net.name}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          className="glass-panel rounded-2xl p-5 hover:border-nexorum-accent/20 transition-colors"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nexorum-800 border border-white/5">
                <Globe size={20} className="text-nexorum-accent" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{net.name}</h3>
                <p className="text-xs text-slate-500">Chain ID: {net.chainId}</p>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
              net.active
                ? 'bg-nexorum-success/10 text-nexorum-success'
                : 'bg-nexorum-danger/10 text-nexorum-danger'
            }`}>
              <Activity size={12} />
              {net.active ? 'Live' : 'Offline'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield size={14} className="text-nexorum-warning" />
              <span>Symbol: <span className="font-mono text-slate-300">{net.symbol}</span></span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link2 size={14} className="text-nexorum-accent" />
              <span>RPC Endpoints: <span className="font-mono text-slate-300">{net.rpcUrls.length}</span></span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {net.rpcUrls.slice(0, 3).map((url, idx) => (
              <span
                key={idx}
                className="truncate max-w-[200px] rounded-md bg-nexorum-800 px-2 py-1 text-[10px] font-mono text-slate-400 border border-white/5"
                title={url}
              >
                {url.replace(/^https?:\/\//, '').split('/')[0]}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
