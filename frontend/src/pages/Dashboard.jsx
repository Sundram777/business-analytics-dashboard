import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FiBox, FiDollarSign, FiShoppingBag, FiTrendingUp } from 'react-icons/fi';
import MetricCard from '../components/MetricCard';
import ChartCard from '../components/ChartCard';
import DataQualityCard from '../components/DataQualityCard';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import { formatCurrencyAxis, formatMoney } from '../utils/formatMoney';

const colors = ['#7c3aed', '#4f46e5', '#0ea5e9', '#14b8a6', '#f59e0b'];
const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e2e8f0',
  boxShadow: '0 10px 25px rgba(15,23,42,.1)',
  fontSize: 12,
};

const formatCount = (value) => Number(value || 0).toLocaleString('en-US');

export default function Dashboard({ analytics, dataQuality, onUpload }) {
  if (!analytics) return <EmptyState onUpload={onUpload} />;

  const {
    summary,
    monthlyRevenue,
    revenueByCategory,
    topProducts,
    topCustomers,
    latestTransactions,
  } = analytics;
  const lineItemDetail = summary.lineItems !== summary.totalOrders
    ? `${formatCount(summary.lineItems)} line items`
    : 'Distinct orders analyzed';
  const metrics = [
    {
      label: 'Total revenue',
      value: formatMoney(summary.totalRevenue),
      detail: `Best seller: ${summary.bestSellingProduct}`,
      icon: FiDollarSign,
      gradient: 'from-violet-600 to-indigo-600',
    },
    {
      label: 'Orders',
      value: formatCount(summary.totalOrders),
      detail: lineItemDetail,
      icon: FiShoppingBag,
      gradient: 'from-sky-500 to-cyan-500',
    },
    {
      label: 'Products sold',
      value: formatCount(summary.totalProductsSold),
      detail: 'Across valid rows',
      icon: FiBox,
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      label: 'Avg. order value',
      value: formatMoney(summary.averageOrderValue),
      detail: 'Revenue per distinct order',
      icon: FiTrendingUp,
      gradient: 'from-amber-500 to-orange-500',
    },
  ];

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">Analytics overview</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Sales performance</h1><p className="mt-1 text-sm text-slate-500">A clear view of your latest sales data.</p></div>
      <button onClick={onUpload} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700">Upload new CSV</button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
    <DataQualityCard dataQuality={dataQuality} />

    <div className="grid gap-5 xl:grid-cols-3">
      <ChartCard title="Revenue trend" subtitle="Revenue across reporting months" className="xl:col-span-2"><div className="h-72"><ResponsiveContainer><LineChart data={monthlyRevenue} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}><CartesianGrid stroke="#f1f5f9" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><YAxis tickFormatter={formatCurrencyAxis} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => formatMoney(value)} contentStyle={tooltipStyle} /><Line type="monotone" dataKey="revenue" name="Revenue" stroke="#7c3aed" strokeWidth={3} dot={{ r: 3, fill: '#7c3aed', strokeWidth: 0 }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer></div></ChartCard>
      <ChartCard title="Top products" subtitle="Revenue contribution"><div className="h-72"><ResponsiveContainer><PieChart><Pie data={topProducts} dataKey="revenue" nameKey="name" innerRadius="55%" outerRadius="78%" paddingAngle={4}>{topProducts.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value) => formatMoney(value)} contentStyle={tooltipStyle} /><Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 6 }} /></PieChart></ResponsiveContainer></div></ChartCard>
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      <ChartCard title="Revenue by category" subtitle="Which categories create the most value"><div className="h-72"><ResponsiveContainer><BarChart data={revenueByCategory} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}><CartesianGrid stroke="#f1f5f9" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><YAxis tickFormatter={formatCurrencyAxis} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => formatMoney(value)} contentStyle={tooltipStyle} /><Bar dataKey="revenue" name="Revenue" radius={[7, 7, 0, 0]} fill="#4f46e5" maxBarSize={55} /></BarChart></ResponsiveContainer></div></ChartCard>
      <ChartCard title="Monthly sales" subtitle="Distinct order count by month"><div className="h-72"><ResponsiveContainer><AreaChart data={monthlyRevenue} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#14b8a6" stopOpacity=".35" /><stop offset="100%" stopColor="#14b8a6" stopOpacity="0" /></linearGradient></defs><CartesianGrid stroke="#f1f5f9" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tickFormatter={formatCount} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => formatCount(value)} contentStyle={tooltipStyle} /><Area type="monotone" dataKey="orders" name="Orders" stroke="#14b8a6" strokeWidth={3} fill="url(#salesFill)" /></AreaChart></ResponsiveContainer></div></ChartCard>
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      <DataTable title="Top customers" compact columns={[{ key: 'rank', label: '#', render: (_row, index) => <span className="font-bold text-violet-600">{String(index + 1).padStart(2, '0')}</span> }, { key: 'name', label: 'Customer', render: (row) => <span className="font-semibold text-slate-700">{row.name}</span> }, { key: 'orders', label: 'Orders' }, { key: 'revenue', label: 'Revenue', render: (row) => <span className="font-bold text-slate-800">{formatMoney(row.revenue)}</span> }]} rows={topCustomers} />
      <DataTable title="Top products" compact columns={[{ key: 'rank', label: '#', render: (_row, index) => <span className="font-bold text-violet-600">{String(index + 1).padStart(2, '0')}</span> }, { key: 'name', label: 'Product', render: (row) => <span className="font-semibold text-slate-700">{row.name}</span> }, { key: 'quantity', label: 'Sold' }, { key: 'revenue', label: 'Revenue', render: (row) => <span className="font-bold text-slate-800">{formatMoney(row.revenue)}</span> }]} rows={topProducts} />
    </div>

    <DataTable title="Latest transactions" columns={[{ key: 'date', label: 'Date' }, { key: 'product', label: 'Product', render: (row) => <span className="font-semibold text-slate-700">{row.product}</span> }, { key: 'category', label: 'Category', render: (row) => <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">{row.category}</span> }, { key: 'customer', label: 'Customer' }, { key: 'quantity', label: 'Qty' }, { key: 'revenue', label: 'Revenue', render: (row) => <span className="font-bold text-slate-800">{formatMoney(row.revenue)}</span> }]} rows={latestTransactions} />
  </div>;
}
