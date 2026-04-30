import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Employee, saveEmployees, saveExitRecords } from '../data/seedData';
import {
  Users, Search, Download, Plus, Eye, Pencil, UserMinus,
  Filter, ChevronDown, AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import EmployeeForm from '../components/employees/EmployeeForm';
import EmployeeView from '../components/employees/EmployeeView';
import MarkAsLeftForm from '../components/employees/MarkAsLeftForm';

const branches = ['Delhi North', 'Delhi South', 'Gurugram', 'Noida', 'Faridabad'];
const departments = ['Sales', 'Service', 'Accounts', 'HR', 'CRM'];
const statuses: { value: string; label: string }[] = [
  { value: 'joined', label: 'Joined' },
  { value: 'to_be_joined', label: 'To Be Joined' },
  { value: 'not_joining', label: 'Not Joining' },
  { value: 'left', label: 'Left' },
];

const statusBadge: Record<string, string> = {
  joined: 'bg-emerald-100 text-emerald-700',
  to_be_joined: 'bg-amber-100 text-amber-700',
  not_joining: 'bg-red-100 text-red-700',
  left: 'bg-slate-100 text-slate-600',
};

const statusLabel: Record<string, string> = {
  joined: 'Joined',
  to_be_joined: 'To Be Joined',
  not_joining: 'Not Joining',
  left: 'Left',
};

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function getAttritionRisk(emp: Employee): string[] {
  const risks: string[] = [];
  if (emp.status !== 'joined') return risks;
  const now = new Date();
  const doj = emp.actualDOJ ? new Date(emp.actualDOJ) : null;
  if (doj) {
    const tenureMonths = (now.getFullYear() - doj.getFullYear()) * 12 + (now.getMonth() - doj.getMonth());
    if (tenureMonths < 3) risks.push('Tenure < 3 months');
  }
  if (emp.performanceRating <= 2) risks.push('Low performance rating');
  if (!emp.lastAppraisalDate && doj) {
    const monthsSinceJoin = (now.getFullYear() - doj.getFullYear()) * 12 + (now.getMonth() - doj.getMonth());
    if (monthsSinceJoin > 12) risks.push('No appraisal in 12+ months');
  }
  return risks;
}

export default function Employees() {
  const { role, branch, filteredEmployees, employees, setEmployees, exitRecords, setExitRecords } = useApp();
  const [search, setSearch] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterOnRolls, setFilterOnRolls] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [viewEmployee, setViewEmployee] = useState<Employee | null>(null);
  const [markLeftEmployee, setMarkLeftEmployee] = useState<Employee | null>(null);

  const isLocationHR = role === 'Location HR';
  const effectiveBranch = isLocationHR ? branch : filterBranch;

  const filtered = useMemo(() => {
    let data = filteredEmployees;
    if (effectiveBranch && effectiveBranch !== 'All') {
      data = data.filter((e) => e.branch === effectiveBranch);
    }
    if (!isLocationHR && filterBranch && filterBranch !== 'All') {
      data = data.filter((e) => e.branch === filterBranch);
    }
    if (filterDept) data = data.filter((e) => e.department === filterDept);
    if (filterStatus) data = data.filter((e) => e.status === filterStatus);
    if (filterOnRolls === 'on') data = data.filter((e) => e.onRolls);
    if (filterOnRolls === 'off') data = data.filter((e) => !e.onRolls);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((e) => e.name.toLowerCase().includes(q) || e.mspin.toLowerCase().includes(q));
    }
    return data;
  }, [filteredEmployees, effectiveBranch, filterBranch, filterDept, filterStatus, filterOnRolls, search, isLocationHR]);

  const exportCSV = () => {
    const headers = ['S.No', 'ID', 'Name', 'Branch', 'Department', 'Designation', 'Status', 'Gross Salary', 'On/Off Rolls', 'MSPIN', 'Mobile', 'Email'];
    const rows = filtered.map((e, i) => [
      i + 1, e.id, e.name, e.branch, e.department, e.designation, statusLabel[e.status],
      e.grossSalary, e.onRolls ? 'On Rolls' : 'Off Rolls', e.mspin, e.mobile, e.email,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employees_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  };

  const handleSaveEmployee = (emp: Employee) => {
    const idx = employees.findIndex((e) => e.id === emp.id);
    if (idx >= 0) {
      const updated = [...employees];
      updated[idx] = emp;
      setEmployees(updated);
      saveEmployees(updated);
      toast.success('Employee updated successfully');
    } else {
      const updated = [...employees, emp];
      setEmployees(updated);
      saveEmployees(updated);
      toast.success('Employee added successfully');
    }
    setShowForm(false);
    setEditEmployee(null);
  };

  const handleMarkLeft = (exitRecord: typeof exitRecords[0]) => {
    const updatedEmployees = employees.map((e) =>
      e.id === markLeftEmployee!.id ? { ...e, status: 'left' as const } : e
    );
    const updatedExits = [...exitRecords, exitRecord];
    setEmployees(updatedEmployees);
    setExitRecords(updatedExits);
    saveEmployees(updatedEmployees);
    saveExitRecords(updatedExits);
    setMarkLeftEmployee(null);
    toast.success('Employee marked as left. Exit record created.');
  };

  const clearFilters = () => {
    setFilterBranch('');
    setFilterDept('');
    setFilterStatus('');
    setFilterOnRolls('');
    setSearch('');
  };

  const hasActiveFilters = filterBranch || filterDept || filterStatus || filterOnRolls || search;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employees</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isLocationHR && branch !== 'All' ? `Showing employees for ${branch}` : 'All employees across branches'}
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
            onClick={() => { setEditEmployee(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Employee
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
              placeholder="Search by name or MSPIN..."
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
            {filtered.length} employee{filtered.length !== 1 ? 's' : ''}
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
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Department</label>
              <select
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Status</label>
              <select
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">On/Off Rolls</label>
              <select
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                value={filterOnRolls}
                onChange={(e) => setFilterOnRolls(e.target.value)}
              >
                <option value="">All</option>
                <option value="on">On Rolls</option>
                <option value="off">Off Rolls</option>
              </select>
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
                <th className="text-left py-3 px-4 font-semibold text-slate-600 w-12">S.No</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Branch</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Department</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Designation</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Status</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-600">Gross Salary</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Rolls</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">No employees found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((emp, i) => (
                  <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 text-slate-500">{i + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {getAttritionRisk(emp).length > 0 && (
                          <div className="relative group" title={getAttritionRisk(emp).join('\n')}>
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            <div className="absolute bottom-full left-0 mb-1 hidden group-hover:block z-10 w-56 bg-slate-800 text-white text-xs rounded-lg p-2 shadow-lg whitespace-pre-line">
                              {getAttritionRisk(emp).join('\n')}
                            </div>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-slate-800">{emp.name}</p>
                          <p className="text-[11px] text-slate-400">{emp.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{emp.branch}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.department}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.designation}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block text-[11px] font-medium px-2.5 py-1 rounded-full ${statusBadge[emp.status]}`}>
                        {statusLabel[emp.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">{formatCurrency(emp.grossSalary)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${emp.onRolls ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {emp.onRolls ? 'On' : 'Off'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setViewEmployee(emp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { setEditEmployee(emp); setShowForm(true); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {emp.status === 'joined' && (
                          <button
                            onClick={() => setMarkLeftEmployee(emp)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Mark as Left"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showForm && (
        <EmployeeForm
          employee={editEmployee}
          onClose={() => { setShowForm(false); setEditEmployee(null); }}
          onSave={handleSaveEmployee}
        />
      )}
      {viewEmployee && (
        <EmployeeView
          employee={viewEmployee}
          onClose={() => setViewEmployee(null)}
          onEdit={() => {
            setEditEmployee(viewEmployee);
            setViewEmployee(null);
            setShowForm(true);
          }}
        />
      )}
      {markLeftEmployee && (
        <MarkAsLeftForm
          employee={markLeftEmployee}
          onClose={() => setMarkLeftEmployee(null)}
          onSubmit={handleMarkLeft}
        />
      )}
    </div>
  );
}
