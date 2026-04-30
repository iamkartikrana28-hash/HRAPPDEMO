import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Car, IndianRupee, Users, TrendingDown,
  TrendingUp, Download, Filter, LogOut, Activity, Wallet, ChevronDown
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Line, LineChart, Legend, LabelList
} from 'recharts';

function formatCurrency(n: number) {
  if (n >= 100000) {
    return `₹${(n / 100000).toFixed(1)}L`;
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

// Static mock data for charts
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const trendData = months.map((m, i) => {
  const isFuture = i > 7; // Assuming current month is August for demo
  return {
    month: m,
    // Units Sold
    units2024: Math.floor(Math.random() * 150) + 200,
    units2025: isFuture ? null : Math.floor(Math.random() * 200) + 250,
    unitsTarget: 400,
    // Headcount
    headcount2024: 90 + i * 2 + Math.floor(Math.random() * 5),
    headcount2025: isFuture ? null : 110 + i * 3 + Math.floor(Math.random() * 5),
    // Salary Liability
    salary2024: 3000000 + (i * 100000) + Math.floor(Math.random() * 200000),
    salary2025: isFuture ? null : 3500000 + (i * 150000) + Math.floor(Math.random() * 300000),
    // Joining vs Attrition
    joined: isFuture ? null : Math.floor(Math.random() * 8) + 2,
    attrition: isFuture ? null : Math.floor(Math.random() * 4) + 1,
  };
});

export default function Dashboard() {
  const { filteredEmployees, filteredExitRecords } = useApp();
  const [selectedMonth, setSelectedMonth] = useState('August');
  const [selectedYear, setSelectedYear] = useState('2025');
  const [selectedTrend, setSelectedTrend] = useState('units');
  const [execSearch, setExecSearch] = useState('');

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const currentMonthName = monthNames[thisMonth];
  const m1MonthName = monthNames[(thisMonth - 1 + 12) % 12];
  const m2MonthName = monthNames[(thisMonth - 2 + 12) % 12];
  const m3MonthName = monthNames[(thisMonth - 3 + 12) % 12];

  // --- HR Metrics Calculation ---
  const joined = filteredEmployees.filter((e) => e.status === 'joined');
  const leftThisMonth = filteredExitRecords.filter((e) => {
    const d = new Date(e.lastWorkingDay);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });

  const totalHeadcount = filteredEmployees.filter((e) => e.status !== 'left').length;
  const attritionRate = totalHeadcount > 0 ? ((leftThisMonth.length / totalHeadcount) * 100).toFixed(1) : '0.0';
  const totalSalaryLiability = joined.reduce((sum, e) => sum + e.grossSalary, 0);
  const avgSalary = joined.length > 0 ? Math.round(totalSalaryLiability / joined.length) : 0;

  // --- Sales Metrics Calculation ---
  const salesTeam = useMemo(() => {
    const salesAdvisors = filteredEmployees.filter(
      (e) => e.department === 'Sales' && e.status !== 'left'
    );
    return salesAdvisors.map((emp, index) => {
      // Mock performance metrics based on real employee properties
      let grossSalary = emp.grossSalary;
      if (grossSalary > 30000) {
        grossSalary = 20000 + (grossSalary % 10000);
      }

      const target = 4 + Math.floor(grossSalary / 15000); // Between 4 and 6
      const performanceFactor = emp.targetAchievement / 100;
      let unitsSold = Math.max(1, Math.floor(target * performanceFactor));
      if (unitsSold > 6) unitsSold = 6;

      // Ensure one employee has less than 3
      if (index === 0 || index === 3) {
        unitsSold = Math.floor(Math.random() * 2) + 1; // 1 or 2
      }

      const m1 = Math.min(6, Math.max(0, unitsSold + Math.floor(Math.random() * 3) - 1));
      const m2 = Math.min(6, Math.max(0, unitsSold + Math.floor(Math.random() * 3) - 1));
      const m3 = Math.min(6, Math.max(0, unitsSold + Math.floor(Math.random() * 3) - 1));

      const avgSale = (unitsSold + m1 + m2 + m3) / 4;
      const costPerUnit = avgSale > 0 ? Math.round(grossSalary / avgSale) : grossSalary;

      // Calculate tenure
      const doj = new Date(emp.actualDOJ || emp.joinedDate || new Date());
      const months = (now.getTime() - doj.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
      let tenureCat = '> 6 month';
      if (months < 3) tenureCat = '< 3 month';
      else if (months <= 6) tenureCat = '> 3 < 6 month';

      return {
        id: emp.id,
        name: emp.name.replace(/\s+/g, ''),
        target,
        unitsSold,
        m1, m2, m3,
        avgSale,
        costPerUnit,
        tenureCat,
        achievement: emp.targetAchievement,
        basic: emp.basicSalary,
        hra: emp.hra,
        conveyance: emp.conveyance,
        other: emp.otherAllowance,
        grossSalary: grossSalary,
      };
    }).sort((a, b) => b.unitsSold - a.unitsSold);
  }, [filteredEmployees]);

  const totalUnits = salesTeam.reduce((acc, e) => acc + e.unitsSold, 0);

  const attritionByReason = useMemo(() => {
    const reasons = [
      'Better Opportunity', 'Salary Dissatisfaction', 'Personal',
      'Health', 'Relocation', 'Manager Conflict', 'Other'
    ];

    return reasons.map(reason => {
      const base = reason === 'Better Opportunity' ? 18 :
        reason === 'Salary Dissatisfaction' ? 14 :
          reason === 'Personal' ? 10 :
            Math.floor(Math.random() * 6) + 4;

      const under1 = Math.floor(Math.random() * (base * 0.4)) + 1;
      const oneToThree = Math.floor(Math.random() * (base * 0.5)) + 1;
      const over3 = base - under1 - oneToThree;

      return {
        name: reason,
        '< 1 Year': under1,
        '1-3 Years': oneToThree,
        '> 3 Years': Math.max(0, over3),
        total: base
      };
    }).sort((a, b) => b.total - a.total);
  }, []);

  const locationSummary = useMemo(() => {
    const branches: Record<string, { branch: string, region: string, joinedThisMonth: number, leftThisMonth: number, totalAvailable: number }> = {};

    filteredEmployees.forEach(e => {
      if (!branches[e.branch]) {
        branches[e.branch] = { branch: e.branch, region: e.region || 'Unknown', joinedThisMonth: 0, leftThisMonth: 0, totalAvailable: 0 };
      }

      if (e.status !== 'left') {
        branches[e.branch].totalAvailable += 1;

        if (e.joinedDate) {
          const d = new Date(e.joinedDate);
          if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
            branches[e.branch].joinedThisMonth += 1;
          }
        }
      }
    });

    filteredExitRecords.forEach(e => {
      const d = new Date(e.lastWorkingDay);
      if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
        if (!branches[e.branch]) {
          branches[e.branch] = { branch: e.branch, region: 'Unknown', joinedThisMonth: 0, leftThisMonth: 0, totalAvailable: 0 };
        }
        branches[e.branch].leftThisMonth += 1;
      }
    });

    return Object.values(branches).map(b => {
      const target = b.totalAvailable + Math.floor(Math.random() * 7) - 3; // Randomize target slightly around available
      return {
        ...b,
        target,
        variance: b.totalAvailable - target
      };
    }).sort((a, b) => b.totalAvailable - a.totalAvailable);
  }, [filteredEmployees, filteredExitRecords, thisMonth, thisYear]);

  // --- KPI Cards Definition ---
  const kpis = [
    {
      label: 'Total Headcount',
      value: totalHeadcount.toString(),
      icon: Users,
      color: 'text-slate-700', bg: 'bg-slate-100',
      mom: '-13.8%', momUp: false
    },
    {
      label: 'Left This Month',
      value: leftThisMonth.length.toString(),
      icon: LogOut,
      color: 'text-rose-700', bg: 'bg-rose-50',
      mom: '+200.0%', momUp: true
    },
    {
      label: 'Attrition Rate',
      value: `${attritionRate}%`,
      icon: Activity,
      color: 'text-amber-700', bg: 'bg-amber-50',
      mom: '+200.0%', momUp: true
    },
    {
      label: 'Avg Salary',
      value: `₹${new Intl.NumberFormat('en-IN').format(avgSalary)}`,
      icon: Wallet,
      color: 'text-teal-700', bg: 'bg-teal-50',
      mom: '+2.0%', momUp: true
    },
    {
      label: 'Salary Liability',
      value: formatCurrency(totalSalaryLiability),
      icon: IndianRupee,
      color: 'text-indigo-700', bg: 'bg-indigo-50',
      mom: '+3.1%', momUp: true
    },
    {
      label: 'Units Sold (Sales)',
      value: totalUnits.toString(),
      icon: Car,
      color: 'text-fuchsia-700', bg: 'bg-fuchsia-50',
      mom: '+12.4%', momUp: true
    },
  ];

  const DEPT_COLORS: Record<string, string> = {
    'Accounts': '#F59E0B',
    'CRM': '#8B5CF6',
    'HR': '#EF4444',
    'Sales': '#10B981',
    'Service': '#3B82F6'
  };

  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredEmployees.forEach(e => {
      if (e.status !== 'left') {
        counts[e.department] = (counts[e.department] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      fill: DEPT_COLORS[name] || ['#F59E0B', '#8B5CF6', '#EF4444', '#10B981', '#3B82F6'][idx % 5]
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredEmployees]);

  const attritionByDeptData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredExitRecords.forEach(e => {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    const total = Object.values(counts).reduce((s, v) => s + v, 0);
    return Object.entries(counts)
      .map(([name, value]) => ({
        name,
        value,
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
        fill: DEPT_COLORS[name] || '#94A3B8',
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExitRecords]);

  const tooltipStyle = {
    contentStyle: { borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', fontSize: '13px', fontWeight: 500 },
  };

  const TrendPill = ({ mom, up }: { mom: string, up: boolean | null }) => {
    if (up === null || mom === '0%') {
      return <div className="text-[10px] font-bold text-slate-400">-- 0%</div>;
    }
    const colorClass = up ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600';
    return (
      <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${colorClass}`}>
        {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {mom}
      </div>
    );
  };

  const renderTrendChart = () => {
    switch (selectedTrend) {
      case 'headcount':
        return (
          <>
            <div className="flex gap-4 mb-4 justify-end">
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span><span className="text-xs font-semibold text-slate-600">2024</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-pink-500"></span><span className="text-xs font-semibold text-slate-600">2025</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="hc2024" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} /><stop offset="95%" stopColor="#3B82F6" stopOpacity={0} /></linearGradient>
                  <linearGradient id="hc2025" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EC4899" stopOpacity={0.3} /><stop offset="95%" stopColor="#EC4899" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} domain={['dataMin - 10', 'auto']} />
                <RechartsTooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="headcount2024" name="2024 Headcount" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#hc2024)" />
                <Area type="monotone" dataKey="headcount2025" name="2025 Headcount" stroke="#EC4899" strokeWidth={3} fillOpacity={1} fill="url(#hc2025)" />
              </AreaChart>
            </ResponsiveContainer>
          </>
        );
      case 'salary':
        return (
          <>
            <div className="flex gap-4 mb-4 justify-end">
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span><span className="text-xs font-semibold text-slate-600">2024</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-violet-500"></span><span className="text-xs font-semibold text-slate-600">2025</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="sal2024" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#14B8A6" stopOpacity={0.1} /><stop offset="95%" stopColor="#14B8A6" stopOpacity={0} /></linearGradient>
                  <linearGradient id="sal2025" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} /><stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <RechartsTooltip {...tooltipStyle} formatter={(v: any) => formatCurrency(Number(v))} />
                <Area type="monotone" dataKey="salary2024" name="2024 Salary" stroke="#14B8A6" strokeWidth={3} fillOpacity={1} fill="url(#sal2024)" />
                <Area type="monotone" dataKey="salary2025" name="2025 Salary" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#sal2025)" />
              </AreaChart>
            </ResponsiveContainer>
          </>
        );
      case 'attrition':
        return (
          <>
            <div className="flex gap-4 mb-4 justify-end">
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-xs font-semibold text-slate-600">Joined</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-red-500"></span><span className="text-xs font-semibold text-slate-600">Attrition</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="joined" name="Joined" stroke="#10B981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="attrition" name="Attrition" stroke="#EF4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </>
        );
      case 'units':
      default:
        return (
          <>
            <div className="flex gap-4 mb-4 justify-end">
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span><span className="text-xs font-semibold text-slate-600">Target</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span><span className="text-xs font-semibold text-slate-600">2024</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-pink-500"></span><span className="text-xs font-semibold text-slate-600">2025</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="u2024" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} /><stop offset="95%" stopColor="#3B82F6" stopOpacity={0} /></linearGradient>
                  <linearGradient id="u2025" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EC4899" stopOpacity={0.3} /><stop offset="95%" stopColor="#EC4899" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <RechartsTooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="unitsTarget" name="Target" stroke="#34D399" strokeWidth={2} strokeDasharray="5 5" fill="none" dot={false} activeDot={false} />
                <Area type="monotone" dataKey="units2024" name="2024 Units" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#u2024)" />
                <Area type="monotone" dataKey="units2025" name="2025 Units" stroke="#EC4899" strokeWidth={3} fillOpacity={1} fill="url(#u2025)" />
              </AreaChart>
            </ResponsiveContainer>
          </>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600">
            Sales Performance
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Month:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-sm font-semibold text-indigo-700 outline-none cursor-pointer"
            >
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-sm font-semibold text-indigo-700 outline-none cursor-pointer"
            >
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>
          <button className="p-2 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 hover:bg-indigo-100 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards (Minimalist Style from Screenshot) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.bg} ${kpi.color}`}>
                <kpi.icon className="w-4 h-4" />
              </div>
              <TrendPill mom={kpi.mom} up={kpi.momUp} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">{kpi.value}</h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic Multi-Metric Trend Chart */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-lg font-bold text-violet-700 flex items-center gap-2">
              Performance Trends
            </h2>
            <p className="text-sm font-medium text-slate-500 mt-1">Select a metric to view its annual trend</p>
          </div>
          <div className="relative">
            <select
              value={selectedTrend}
              onChange={(e) => setSelectedTrend(e.target.value)}
              className="appearance-none bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-bold rounded-xl px-4 py-2.5 pr-10 cursor-pointer outline-none hover:bg-indigo-100 transition-colors"
            >
              <option value="units">Vehicle Sales Throughput (Units)</option>
              <option value="headcount">Total Headcount Trend</option>
              <option value="salary">Salary Liability Trend</option>
              <option value="attrition">Joining vs Attrition Flow</option>
            </select>
            <ChevronDown className="w-4 h-4 text-indigo-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div className="h-[300px] w-full flex flex-col">
          {renderTrendChart()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attrition by Department */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-violet-700">Attrition by Dept</h2>
            <p className="text-xs text-slate-400 mt-0.5">Exit distribution across departments</p>
          </div>

          {attritionByDeptData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm text-slate-400">No exit records yet</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Donut chart with center stat */}
              <div className="relative w-full h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      {attritionByDeptData.map((d) => (
                        <filter key={d.name} id={`shadow-${d.name.replace(/\s/g, '')}`} x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={d.fill} floodOpacity="0.35" />
                        </filter>
                      ))}
                    </defs>
                    <Pie
                      data={attritionByDeptData}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                      isAnimationActive={true}
                      animationBegin={0}
                      animationDuration={800}
                    >
                      {attritionByDeptData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.fill}
                          opacity={0.92}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px -4px rgb(0 0 0 / 0.15)', fontSize: '13px', fontWeight: 600 }}
                      formatter={(val: number, name: string) => [`${val} exits`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-extrabold text-slate-800">
                    {attritionByDeptData.reduce((s, d) => s + d.value, 0)}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mt-0.5">Total Exits</span>
                </div>
              </div>

              {/* Per-department rows */}
              <div className="mt-4 space-y-2.5">
                {attritionByDeptData.map((item) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-xs font-semibold text-slate-600 w-20 shrink-0">{item.name}</span>
                    {/* progress bar */}
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${item.pct}%`, backgroundColor: item.fill }}
                      />
                    </div>
                    <span
                      className="text-xs font-bold w-6 text-right shrink-0"
                      style={{ color: item.fill }}
                    >
                      {item.value}
                    </span>
                    <span className="text-[10px] text-slate-400 w-8 text-right shrink-0">{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Attrition By Reason */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-start mb-5">
            <div>
              <h2 className="text-lg font-bold text-violet-700">Attrition by Reason & Experience</h2>
              <p className="text-xs text-slate-400 mt-0.5">Exit reasons mapped by employee tenure bracket</p>
            </div>
            {/* Top reason callout */}
            {attritionByReason[0] && (
              <div className="text-right shrink-0 ml-4">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Top Reason</p>
                <p className="text-sm font-bold text-violet-700 mt-0.5">{attritionByReason[0].name}</p>
                <p className="text-xs text-slate-500">{attritionByReason[0].total} exits</p>
              </div>
            )}
          </div>

          {/* Custom legend pills */}
          <div className="flex items-center gap-3 mb-4">
            {[
              { label: '< 1 Year', color: '#8B5CF6', bg: 'bg-violet-50', text: 'text-violet-700' },
              { label: '1–3 Years', color: '#14B8A6', bg: 'bg-teal-50', text: 'text-teal-700' },
              { label: '> 3 Years', color: '#F43F5E', bg: 'bg-rose-50', text: 'text-rose-600' },
            ].map((l) => (
              <span
                key={l.label}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${l.bg} ${l.text}`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                {l.label}
              </span>
            ))}
          </div>

          {/* Chart */}
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attritionByReason}
                layout="vertical"
                margin={{ top: 0, right: 48, left: 10, bottom: 0 }}
                barCategoryGap="30%"
                barSize={10}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickCount={5}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={148}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                />
                <RechartsTooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px -4px rgb(0 0 0 / 0.12)', fontSize: '12px', fontWeight: 600 }}
                  cursor={{ fill: '#f8fafc', radius: 6 }}
                />
                {/* First two segments — flat ends */}
                <Bar dataKey="< 1 Year" stackId="a" fill="#8B5CF6" radius={[4, 0, 0, 4]} />
                <Bar dataKey="1-3 Years" stackId="a" fill="#14B8A6" radius={[0, 0, 0, 0]} />
                {/* Last segment — rounded right cap + total label */}
                <Bar dataKey="> 3 Years" stackId="a" fill="#F43F5E" radius={[0, 4, 4, 0]}>
                  <LabelList
                    dataKey="total"
                    position="right"
                    style={{ fontSize: '11px', fontWeight: 700, fill: '#475569' }}
                    formatter={(v: number) => v}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Data Table row */}
      <div className="grid grid-cols-1 gap-6">

        {/* Location Summary Table */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-violet-700">Location Summary</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-colors">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-tl-xl font-semibold">Branch</th>
                  <th className="py-3 px-4 font-semibold text-center">Region</th>
                  <th className="py-3 px-4 font-semibold text-center">Joined This Month</th>
                  <th className="py-3 px-4 font-semibold text-center">Left This Month</th>
                  <th className="py-3 px-4 font-semibold text-center">Total Available Manpower</th>
                  <th className="py-3 px-4 font-semibold text-center">Target</th>
                  <th className="py-3 px-4 font-semibold text-center rounded-tr-xl">Shortfall / Excess</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locationSummary.map((loc, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-800">{loc.branch}</td>
                    <td className="py-3 px-4 text-center font-medium text-slate-500">{loc.region}</td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-600">{loc.joinedThisMonth}</td>
                    <td className="py-3 px-4 text-center font-bold text-rose-600">{loc.leftThisMonth}</td>
                    <td className="py-3 px-4 text-center font-bold text-indigo-600">{loc.totalAvailable}</td>
                    <td className="py-3 px-4 text-center font-medium text-slate-500">{loc.target}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${loc.variance > 0 ? 'bg-emerald-100 text-emerald-700' : loc.variance < 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                        {loc.variance > 0 ? `+${loc.variance} (Excess)` : loc.variance < 0 ? `${loc.variance} (Shortfall)` : 'Matched'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sales Advisor Performance Table */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-violet-700">Sales Executive Performance & HR</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search executive..."
                  className="pl-4 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-[250px]"
                  value={execSearch}
                  onChange={(e) => setExecSearch(e.target.value)}
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-colors">
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-tl-xl font-semibold">Sales Executive</th>
                  <th className="py-3 px-4 font-semibold text-center">Tenure</th>
                  <th className="py-3 px-4 font-semibold text-center">{m3MonthName} Sale</th>
                  <th className="py-3 px-4 font-semibold text-center">{m2MonthName} Sale</th>
                  <th className="py-3 px-4 font-semibold text-center">{m1MonthName} Sale</th>
                  <th className="py-3 px-4 font-semibold text-center">Current Sale</th>
                  <th className="py-3 px-4 font-semibold text-center">Target</th>
                  <th className="py-3 px-4 font-semibold text-right">Gross Salary</th>
                  <th className="py-3 px-4 font-semibold text-right rounded-tr-xl">Cost per Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesTeam
                  .filter(emp => emp.name.toLowerCase().includes(execSearch.toLowerCase()))
                  .map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800">{emp.name}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${emp.tenureCat === '< 3 month' ? 'bg-amber-100 text-amber-700' :
                            emp.tenureCat === '> 3 < 6 month' ? 'bg-blue-100 text-blue-700' :
                              'bg-emerald-100 text-emerald-700'
                          }`}>
                          {emp.tenureCat}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-500">{emp.m3}</td>
                      <td className="py-3 px-4 text-center font-medium text-slate-500">{emp.m2}</td>
                      <td className="py-3 px-4 text-center font-medium text-slate-500">{emp.m1}</td>
                      <td className="py-3 px-4 text-center">
                        {emp.unitsSold < 3 ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold text-xs ring-2 ring-rose-200" title="Low Performance">
                            {emp.unitsSold}
                          </span>
                        ) : (
                          <span className="font-bold text-indigo-600">{emp.unitsSold}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-500">{emp.target}</td>
                      <td className="py-3 px-4 text-right font-medium text-slate-700">{formatCurrency(emp.grossSalary)}</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-800">{formatCurrency(emp.costPerUnit)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
