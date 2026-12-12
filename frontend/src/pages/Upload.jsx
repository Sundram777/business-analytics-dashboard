import { useRef, useState } from 'react';
import { FiCheckCircle, FiFileText, FiUploadCloud, FiX } from 'react-icons/fi';
import { uploadCsv } from '../services/api';

const REQUIRED_COLUMNS = ['Date', 'Product', 'Category', 'Quantity', 'Price', 'Customer'];
const reasonLabels = {
  missing_field: 'Missing field',
  invalid_number: 'Invalid number',
  non_positive_value: 'Non-positive value',
  invalid_date: 'Invalid date',
};

function UploadError({ error }) {
  if (!error) return null;
  const reasons = Object.entries(error.dataQuality?.reasons || {}).filter(([, count]) => count > 0);
  return <div role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700"><p className="font-semibold">{error.message}</p>{reasons.length > 0 && <ul className="mt-2 list-disc pl-5 text-xs leading-5 text-rose-600">{reasons.map(([reason, count]) => <li key={reason}>{reasonLabels[reason] || reason}: {count}</li>)}</ul>}</div>;
}

export default function Upload({ onComplete }) {
  const inputRef = useRef();
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const chooseFile = (candidate) => {
    setError(null);
    if (!candidate) return;
    if (!candidate.name.toLowerCase().endsWith('.csv')) {
      setError({ message: 'Please choose a .csv file.' });
      return;
    }
    if (candidate.size > 10 * 1024 * 1024) {
      setError({ message: 'The file must be smaller than 10 MB.' });
      return;
    }
    setFile(candidate);
    setProgress(0);
  };

  const submit = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setError(null);

    try {
      const response = await uploadCsv(file, (event) => {
        setProgress(event.total ? Math.round((event.loaded * 100) / event.total) : 75);
      });
      setProgress(100);
      window.setTimeout(() => onComplete({
        analytics: response.data.analytics,
        dataQuality: response.data.dataQuality,
      }), 550);
    } catch (requestError) {
      const responseData = requestError.response?.data;
      setError({
        message: responseData?.message || 'We could not analyze this file. Please try again.',
        dataQuality: responseData?.dataQuality,
      });
      setUploading(false);
      setProgress(0);
    }
  };

  return <div className="mx-auto max-w-3xl">
    <div className="text-center"><p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Data import</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Bring your sales data to life</h1><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">Drop in your sales CSV and we’ll generate a complete performance dashboard in seconds.</p></div>
    <section className="panel mt-8 p-6 sm:p-8"><input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(event) => chooseFile(event.target.files?.[0])} />
      {!file ? <button onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]); }} className={`flex min-h-72 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 transition ${dragging ? 'border-violet-500 bg-violet-50' : 'border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-violet-50/50'}`}><span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-3xl text-white shadow-lg shadow-violet-500/20"><FiUploadCloud /></span><span className="mt-5 text-base font-bold text-slate-800">Drop your CSV here</span><span className="mt-2 text-sm text-slate-500">or <span className="font-semibold text-violet-600">browse files</span> from your computer</span><span className="mt-5 rounded-full bg-white px-3 py-1.5 text-xs text-slate-400 shadow-sm">CSV files up to 10 MB</span></button> : <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><div className="flex items-center gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-xl text-emerald-600"><FiFileText /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{file.name}</p><p className="mt-1 text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB · Ready to analyze</p></div>{!uploading && <button aria-label="Remove file" onClick={() => { setFile(null); setProgress(0); }} className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-500"><FiX /></button>}</div>{uploading && <div className="mt-5"><div className="mb-2 flex justify-between text-xs font-semibold text-slate-500"><span>{progress === 100 ? 'Analysis complete' : 'Uploading and processing…'}</span><span>{progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} /></div>{progress === 100 && <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600"><FiCheckCircle /> Your dashboard is ready.</p>}</div>}</div>}
      <UploadError error={error} />
      <button disabled={!file || uploading} onClick={submit} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition enabled:hover:-translate-y-0.5 enabled:hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"><FiUploadCloud /> {uploading ? 'Analyzing your sales data…' : 'Upload and build dashboard'}</button>
    </section>
    <section className="mt-5 rounded-2xl border border-violet-100 bg-violet-50/60 px-5 py-4"><p className="text-xs font-bold uppercase tracking-wider text-violet-700">Your CSV should include</p><div className="mt-3 flex flex-wrap gap-2">{REQUIRED_COLUMNS.map((column) => <span key={column} className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">{column}</span>)}</div></section>
  </div>;
}
