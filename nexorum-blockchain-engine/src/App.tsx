import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Blocks, Activity, Wallet, Rocket, BarChart3, Menu, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import NetworkCard from './components/NetworkCard';
import Portfolio from './components/Portfolio';

type Tab = 'dashboard' | 'networks' | 'portfolio' | 'launchpad';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <Activity size={18} /> },
    { id: 'networks', label: 'Networks', icon: <Blocks size={18} /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Wallet size={18} /> },
    { id: 'launchpad', label: 'Launchpad', icon: <Rocket size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-nexorum-900 text-slate-200">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-nexorum-900/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-nexorum-accent/10 text-nexorum-accent">
              <Blocks size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white glow-text">NEXORUM OS</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Blockchain Engine</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-nexorum-accent/10 text-nexorum-accent'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          <button
            className="md:hidden text-slate-400"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/5 md:hidden"
            >
              <div className="flex flex-col gap-1 p-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                      activeTab === tab.id
                        ? 'bg-nexorum-accent/10 text-nexorum-accent'
                        : 'text-slate-400'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'networks' && <NetworkCard />}
            {activeTab === 'portfolio' && <Portfolio />}
            {activeTab === 'launchpad' && <LaunchpadView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function LaunchpadView() {
  const [form, setForm] = useState({ name: '', symbol: '', supply: '', decimals: '18', network: 'Ethereum' });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/v1/tokens/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          symbol: form.symbol,
          totalSupply: form.supply,
          decimals: parseInt(form.decimals),
          network: form.network,
          owner: '0x' + '0'.repeat(40),
        }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ success: false, error: 'Network error' });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-1">Token Launchpad</h2>
        <p className="text-sm text-slate-400 mb-6">Deploy ERC-20 / SPL tokens across supported networks</p>

        <form onSubmit={handleSubmit} className="grid gap-4 max-w-xl">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Token Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg bg-nexorum-800 border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-nexorum-accent focus:outline-none"
                placeholder="MyToken"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Symbol</label>
              <input
                value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value })}
                className="w-full rounded-lg bg-nexorum-800 border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-nexorum-accent focus:outline-none"
                placeholder="MTK"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Total Supply</label>
              <input
                value={form.supply}
                onChange={(e) => setForm({ ...form, supply: e.target.value })}
                className="w-full rounded-lg bg-nexorum-800 border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-nexorum-accent focus:outline-none"
                placeholder="1000000"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Decimals</label>
              <input
                value={form.decimals}
                onChange={(e) => setForm({ ...form, decimals: e.target.value })}
                className="w-full rounded-lg bg-nexorum-800 border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-nexorum-accent focus:outline-none"
                placeholder="18"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Network</label>
            <select
              value={form.network}
              onChange={(e) => setForm({ ...form, network: e.target.value })}
              className="w-full rounded-lg bg-nexorum-800 border border-white/10 px-3 py-2 text-sm text-white focus:border-nexorum-accent focus:outline-none"
            >
              <option>Ethereum</option>
              <option>Solana</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-nexorum-accent/10 border border-nexorum-accent/30 px-4 py-2.5 text-sm font-semibold text-nexorum-accent hover:bg-nexorum-accent/20 transition-all disabled:opacity-50"
          >
            <Rocket size={16} />
            {loading ? 'Deploying...' : 'Deploy Token'}
          </button>
        </form>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-xl bg-nexorum-success/10 border border-nexorum-success/20 p-4"
          >
            <p className="text-sm font-medium text-nexorum-success mb-2">Token deployed successfully!</p>
            <pre className="text-xs text-slate-300 overflow-x-auto">{JSON.stringify(result, null, 2)}</pre>
          </motion.div>
        )}
      </div>
    </div>
  );
}
