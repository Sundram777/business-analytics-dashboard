export default function ChartCard({ title, subtitle, children, className = '' }) {
  return <section className={`panel ${className}`}><div className="mb-5"><h2 className="panel-title">{title}</h2>{subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}</div>{children}</section>;
}
