export default function MetricCard({ label, value, detail, icon: Icon, gradient }) {
  return <article className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
    <div className="absolute -right-7 -top-7 h-28 w-28 rounded-full bg-white/10" /><div className="absolute -bottom-12 right-8 h-24 w-24 rounded-full bg-white/5" />
    <div className="relative flex items-start justify-between"><div><p className="text-sm font-medium text-white/75">{label}</p><p className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p><p className="mt-2 text-xs font-medium text-white/75">{detail}</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-xl backdrop-blur-sm"><Icon /></span></div>
  </article>;
}
