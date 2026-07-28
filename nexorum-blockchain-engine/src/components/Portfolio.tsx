import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Wallet, Coins, Image as ImageIcon, ArrowRight } from 'lucide-react';

interface PortfolioData {
  address: string;
  networks: {
    network: string;
    nativeBalance: string;
    tokens: any[];
    nfts: any[];
  }[];
  totalValueUsd: string;
}

export default function Portfolio() {
  const [address, setAddress] = useState('');
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/v1/portfolio/${encodeURIComponent(address.trim())}`);
      const data = await res.json();
      if (data.success) {
        setPortfolio(data.data);
      } else {
        setError(data.error || 'Failed to fetch portfolio');
      }
    } catch {
      setError('Network error');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-1">Portfolio Aggregator</h2>
        <p className="text-sm text-slate-400 mb-6">Track balances across Ethereum, Solana and more</p>

        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter wallet address (0x... or Solana address)"
              className="w-full rounded-lg bg-nexorum-800 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-nexorum-accent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-nexorum-accent/10 border border-nexorum-accent/30 px-5 py-2.5 text-sm font-semibold text-nexorum-accent hover:bg-nexorum-accent/20 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-nexorum-accent border-t-transparent" />
            ) : (
              <ArrowRight size={16} />
            )}
            Scan
          </button>
        </form>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 text-sm text-nexorum-danger"
          >
            {error}
          </motion.p>
        )}
      </div>

      <AnimatePresence>
        {portfolio && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Address Header */}
            <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nexorum-accent/10">
                <Wallet size={20} className="text-nexorum-accent" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Wallet Address</p>
                <p className="text-sm font-mono text-white">{portfolio.address}</p>
              </div>
            </div>

            {/* Network Balances */}
            <div className="grid gap-4 md:grid-cols-2">
              {portfolio.networks.map((net) => (
                <motion.div
                  key={net.network}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-panel rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-white">{net.network}</h3>
                    <span className="rounded-md bg-nexorum-700 px-2 py-1 text-xs font-mono text-nexorum-accent">
                      {parseFloat(net.nativeBalance).toFixed(6)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Coins size={14} className="text-nexorum-warning" />
                      <span>Native Balance: <span className="text-white font-mono">{net.nativeBalance}</span></span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <ImageIcon size={14} className="text-nexorum-success" />
                      <span>NFTs: <span className="text-white">{net.nfts.length}</span></span>
                    </div>
                  </div>

                  {net.tokens.length > 0 && (
                    <div className="mt-4 rounded-xl bg-nexorum-800/50 p-3">
                      <p className="text-xs font-medium text-slate-500 mb-2">Tokens</p>
                      <div className="space-y-1">
                        {net.tokens.map((token: any, i: number) => (
                          <div key={i} className="flex justify-between text-xs">
                            <span className="text-slate-400">{token.symbol}</span>
                            <span className="text-white font-mono">{token.balance}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
