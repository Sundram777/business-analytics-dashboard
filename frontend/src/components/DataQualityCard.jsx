import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiShield } from 'react-icons/fi';

const reasonLabels = {
  missing_field: 'Missing field',
  invalid_number: 'Invalid number',
  non_positive_value: 'Non-positive value',
  invalid_date: 'Invalid date',
};

export default function DataQualityCard({ dataQuality }) {
  const [expanded, setExpanded] = useState(false);
  if (!dataQuality) return null;

  const reasons = Object.entries(dataQuality.reasons || {}).filter(([, count]) => count > 0);
  return <section className="panel border-violet-100 bg-gradient-to-r from-violet-50/70 to-white p-4 sm:p-5">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600"><FiShield /></span><div><h2 className="text-sm font-bold text-slate-800">Data quality</h2><p className="mt-1 text-xs text-slate-500">Your uploaded file was checked before analysis.</p></div></div>
      <div className="flex gap-5 text-center"><div><p className="text-lg font-extrabold text-slate-800">{dataQuality.totalRows}</p><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Read</p></div><div><p className="text-lg font-extrabold text-emerald-600">{dataQuality.validRows}</p><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Used</p></div><div><p className="text-lg font-extrabold text-amber-600">{dataQuality.skippedRows}</p><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Skipped</p></div></div>
    </div>
    {dataQuality.skippedRows > 0 && <><button onClick={() => setExpanded((value) => !value)} className="mt-4 flex items-center gap-1 text-xs font-bold text-violet-700 hover:text-violet-900">{expanded ? 'Hide details' : 'View skipped-row details'} {expanded ? <FiChevronUp /> : <FiChevronDown />}</button>{expanded && <div className="mt-3 grid gap-3 border-t border-violet-100 pt-3 sm:grid-cols-2"><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reasons</p><ul className="mt-2 space-y-1 text-xs text-slate-600">{reasons.map(([reason, count]) => <li key={reason} className="flex justify-between"><span>{reasonLabels[reason] || reason}</span><span className="font-bold">{count}</span></li>)}</ul></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Examples</p><ul className="mt-2 space-y-1 text-xs text-slate-600">{dataQuality.examples?.map((example) => <li key={`${example.row}-${example.reason}`}>Row {example.row}: {reasonLabels[example.reason] || example.reason}</li>)}</ul></div></div>}</>}
  </section>;
}
