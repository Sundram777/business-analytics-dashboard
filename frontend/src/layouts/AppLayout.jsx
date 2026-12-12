import { FiBarChart2, FiGrid, FiLogOut, FiMenu, FiUploadCloud } from 'react-icons/fi';
import { useState } from 'react';

const navigation = [{ id: 'dashboard', label: 'Overview', icon: FiGrid }, { id: 'upload', label: 'Upload data', icon: FiUploadCloud }];

export default function AppLayout({ children, page, onNavigate, onClear }) {
  const [open, setOpen] = useState(false);
  const selectPage = (id) => { onNavigate(id); setOpen(false); };
  return <div className="min-h-screen bg-slate-50">
    {open && <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-slate-950/30 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-slate-950 px-4 py-6 text-slate-300 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <button onClick={() => selectPage('dashboard')} className="mb-10 flex items-center gap-3 px-3 text-left"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white"><FiBarChart2 /></span><span className="font-heading text-lg font-bold tracking-tight text-white">Vista<span className="text-violet-400">.</span></span></button>
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
      <nav className="space-y-1">{navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => selectPage(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${page === id ? 'bg-white/10 text-white shadow-sm' : 'hover:bg-white/5 hover:text-white'}`}><Icon className="text-base" />{label}</button>)}</nav>
      <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/10 p-4"><p className="text-sm font-semibold text-white">Ready for insight?</p><p className="mt-1 text-xs leading-5 text-slate-400">Upload a CSV and turn sales into decisions.</p><button onClick={() => selectPage('upload')} className="mt-3 text-xs font-bold text-violet-300 hover:text-white">Upload sales data →</button></div>
      <button onClick={onClear} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-500 transition hover:bg-white/5 hover:text-slate-300"><FiLogOut /> Clear data</button>
    </aside>
    <main className="min-h-screen lg:pl-64"><header className="sticky top-0 z-10 flex h-[73px] items-center justify-between border-b border-slate-200/70 bg-slate-50/85 px-5 backdrop-blur lg:px-8"><button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-white lg:hidden"><FiMenu /></button><div className="hidden sm:block"><p className="text-sm font-bold text-slate-800">Business intelligence</p><p className="text-xs text-slate-400">Your sales performance, simplified</p></div><div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,.14)]" /><span className="text-xs font-semibold text-slate-500">Local workspace</span><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-rose-300 text-xs font-bold text-slate-700">VA</div></div></header><div className="mx-auto max-w-[1600px] p-5 sm:p-8">{children}</div></main>
  </div>;
}
