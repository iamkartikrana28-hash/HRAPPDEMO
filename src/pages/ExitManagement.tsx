import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ExitRecord, saveEmployees, saveExitRecords } from '../data/seedData';
import {
  UserMinus, Search, Download, Plus, Filter, ChevronDown, Eye, X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import NewExitForm from '../components/exits/NewExitForm';

const branches = ['Delhi North', 'Delhi South', 'Gurugram', 'Noida', 'Faridabad'];
const exitTypes = ['Resignation', 'Termination', 'Absconding', 'Retirement', 'Mutual Separation'];

const ffBadge: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-700',
  Processing: 'bg-blue-100 text-blue-700',
  Completed: 'bg-emerald-100 text-emerald-700',
};

const rehireBadge: Record<string, string> = {
  Yes: 'bg-emerald-100 text-emerald-700',
  No: 'bg-slate-100 text-slate-600',
  Blacklisted: 'bg-red-100 text-red-700',
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

export default function ExitManagement() {
  const { role, branch, filteredExitRecords, filteredEmployees, employees, setEmployees, exitRecords, setExitRecords } = useApp();
  const isLocationHR = role === 'Location HR';

  const [search, setSearch] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [filterExitType, setFilterExitType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showNewExit, setShowNewExit] = useState(false);
  const [viewRecord, setViewRecord] = useState<ExitRecord | null>(null);

  const filtered = useMemo(() => {
    let data = filteredExitRecords;
    if (!isLocationHR && filterBranch) {
      data = data.filter((e) => e.branch === filterBranch);
    }
    if (filterExitType) data = data.filter((e) => e.exitType === filterExitType);
    if (dateFrom) data = data.filter((e) => e.lastWorkingDay >= dateFrom);
    if (dateTo) data = data.filter((e) => e.lastWorkingDay <= dateTo);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((e) => e.name.toLowerCase().includes(q) || e.employeeId.toLowerCase().includes(q));
    }
    return data;
  }, [filteredExitRecords, filterBranch, filterExitType, dateFrom, dateTo, search, isLocationHR]);

  const exportCSV = () => {
    const headers = ['S.No', 'Employee ID', 'Name', 'Branch', 'Department', 'Last Working Day', 'Exit Type', 'Reason', 'Tenure (months)', 'Last Salary', 'F&F Status', 'Rehire Eligible', 'Notice Served', 'Exit Interview'];
    const rows = filtered.map((e, i) => [
      i + 1, e.employeeId, e.name, e.branch, e.department, e.lastWorkingDay,
      e.exitType, e.reason, e.tenure, e.lastSalary, e.ffStatus, e.rehireEligible,
      e.noticePeriodServed, e.exitInterviewDone ? 'Yes' : 'No',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exit_records_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const handleNewExit = (record: ExitRecord, employeeId: string) => {
    const updatedEmployees = employees.map((e) =>
      e.id === employeeId ? { ...e, status: 'left' as const } : e
    );
    const updatedExits = [...exitRecords, record];
    setEmployees(updatedEmployees);
    setExitRecords(updatedExits);
    saveEmployees(updatedEmployees);
    saveExitRecords(updatedExits);
    setShowNewExit(false);
    toast.success('Exit recorded successfully');
  };

  const clearFilters = () => {
    setFilterBranch('');
    setFilterExitType('');
    setDateFrom('');
    setDateTo('');
    setSearch('');
  };

  const hasActiveFilters = filterBranch || filterExitType || dateFrom || dateTo || search;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Exit Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isLocationHR && branch !== 'All' ? `Showing exits for ${branch}` : 'All exit records across branches'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => setShowNewExit(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Exit
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors"
              placeholder="Search by name or employee ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
              showFilters ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-4 h-4" /> Filters
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
              Clear all
            </button>
          )}
          <div className="ml-auto text-xs text-slate-500">
            {filtered.length} record{filtered.length !== 1 ? 's' : ''}
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
            {!isLocationHR && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Branch</label>
                <select
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  value={filterBranch}
                  onChange={(e) => setFilterBranch(e.target.value)}
                >
                  <option value="">All Branches</option>
                  {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Exit Type</label>
              <select
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={filterExitType}
                onChange={(e) => setFilterExitType(e.target.value)}
              >
                <option value="">All Types</option>
                {exitTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">From Date</label>
              <input
                type="date"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">To Date</label>
              <input
                type="date"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Branch</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Dept</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Last Working Day</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Exit Type</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Reason</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Tenure</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-600">Last Salary</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">F&F</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Rehire</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center">
                    <UserMinus className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">No exit records found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-slate-800">{rec.name}</p>
                        <p className="text-[11px] text-slate-400">{rec.employeeId}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{rec.branch}</td>
                    <td className="py-3 px-4 text-slate-600">{rec.department}</td>
                    <td className="py-3 px-4 text-slate-600">{rec.lastWorkingDay}</td>
                    <td className="py-3 px-4 text-slate-600">{rec.exitType}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {rec.reason}
                      {rec.reason === 'Other' && rec.reasonDetail ? ` — ${rec.reasonDetail}` : ''}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600">{rec.tenure} mo</td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">{formatCurrency(rec.lastSalary)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${ffBadge[rec.ffStatus] || 'bg-slate-100 text-slate-600'}`}>
                        {rec.ffStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${rehireBadge[rec.rehireEligible] || 'bg-slate-100 text-slate-600'}`}>
                        {rec.rehireEligible}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setViewRecord(rec)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Exit Form */}
      {showNewExit && (
        <NewExitForm
          employees={filteredEmployees}
          onClose={() => setShowNewExit(false)}
          onSubmit={handleNewExit}
        />
      )}

      {/* View Exit Detail */}
      {viewRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setViewRecord(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">Exit Details</h2>
              <button onClick={() => setViewRecord(null)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-sm font-medium text-slate-800">{viewRecord.name}</p>
                <p className="text-xs text-slate-500">{viewRecord.employeeId} | {viewRecord.branch} | {viewRecord.department}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Last Working Day</p>
                  <p className="text-sm text-slate-800">{viewRecord.lastWorkingDay}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Exit Type</p>
                  <p className="text-sm text-slate-800">{viewRecord.exitType}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Reason</p>
                  <p className="text-sm text-slate-800">{viewRecord.reason}{viewRecord.reason === 'Other' && viewRecord.reasonDetail ? ` — ${viewRecord.reasonDetail}` : ''}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Tenure</p>
                  <p className="text-sm text-slate-800">{viewRecord.tenure} months</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Last Salary</p>
                  <p className="text-sm text-slate-800">{formatCurrency(viewRecord.lastSalary)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Notice Period</p>
                  <p className="text-sm text-slate-800">{viewRecord.noticePeriodServed}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">F&F Status</p>
                  <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${ffBadge[viewRecord.ffStatus]}`}>
                    {viewRecord.ffStatus}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Exit Interview</p>
                  <p className="text-sm text-slate-800">{viewRecord.exitInterviewDone ? 'Yes' : 'No'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase">Rehire Eligible</p>
                  <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${rehireBadge[viewRecord.rehireEligible]}`}>
                    {viewRecord.rehireEligible}
                  </span>
                </div>
              </div>
              {viewRecord.exitFeedback && (
                <div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase mb-1">Exit Feedback</p>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{viewRecord.exitFeedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
