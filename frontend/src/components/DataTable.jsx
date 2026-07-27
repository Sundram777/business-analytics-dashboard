const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const money = (value) => currency.format(value || 0);

export default function DataTable({ title, columns, rows, compact = false }) {
  return <section className="panel overflow-hidden p-0"><div className="flex items-center justify-between px-5 pb-4 pt-5"><h2 className="panel-title">{title}</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">{rows.length} records</span></div><div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead className="table-head"><tr>{columns.map((column) => <th key={column.key} className="px-5 py-3 font-bold">{column.label}</th>)}</tr></thead><tbody className="divide-y divide-slate-50">{rows.map((row, index) => <tr key={row.id || row.name || index} className="transition hover:bg-slate-50/80">{columns.map((column) => <td key={column.key} className={`px-5 ${compact ? 'py-2.5' : 'py-3.5'} whitespace-nowrap text-slate-600`}>{column.render ? column.render(row, index) : row[column.key]}</td>)}</tr>)}</tbody></table></div></section>;
}
