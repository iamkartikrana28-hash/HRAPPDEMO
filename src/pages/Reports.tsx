import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users, UserMinus, UserPlus, Banknote, Download, ChevronDown, ChevronUp,
} from 'lucide-react';
import toast from 'react-hot-toast';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function daysSince(dateStr: string): number {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

function downloadCSV(headers: string[], rows: (string | number)[][], filename: string) {
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success('CSV downloaded');
}

interface ReportCardProps {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  count: number;
  children: React.ReactNode;
  onDownload: () => void;
}

function ReportCard({ title, icon: Icon, iconColor, count, children, onDownload }: ReportCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColor}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
            <p className="text-xs text-slate-500">{count} records</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onDownload(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>
      {expanded && <div className="border-t border-slate-100">{children}</div>}
    </div>
  );
}

export default function Reports() {
  const { filteredEmployees, filteredExitRecords } = useApp();

  // 1. Headcount Report
  const activeEmployees = useMemo(
    () => filteredEmployees.filter((e) => e.status === 'joined'),
    [filteredEmployees]
  );

  const headcountHeaders = ['S.No', 'ID', 'Name', 'Branch', 'Region', 'Department', 'Designation', 'Gender', 'On Rolls', 'Gross Salary', 'DOJ', 'Rating'];
  const headcountRows = activeEmployees.map((e, i) => [
    i + 1, e.id, e.name, e.branch, e.region, e.department, e.designation,
    e.gender, e.onRolls ? 'Yes' : 'No', e.grossSalary, e.actualDOJ, e.performanceRating,
  ]);

  // 2. Attrition Report
  const attritionHeaders = ['S.No', 'Employee ID', 'Name', 'Branch', 'Department', 'Exit Type', 'Reason', 'Last Working Day', 'Tenure (mo)', 'Last Salary', 'F&F Status', 'Rehire'];
  const attritionRows = filteredExitRecords.map((e, i) => [
    i + 1, e.employeeId, e.name, e.branch, e.department, e.exitType, e.reason,
    e.lastWorkingDay, e.tenure, e.lastSalary, e.ffStatus, e.rehireEligible,
  ]);

  // 3. Joining Pipeline
  const pipelineEmployees = useMemo(
    () => filteredEmployees.filter((e) => e.status === 'to_be_joined'),
    [filteredEmployees]
  );

  const pipelineHeaders = ['S.No', 'ID', 'Name', 'Branch', 'Department', 'Designation', 'Mobile', 'Email', 'DOJ Payroll', 'Days Since Added'];
  const pipelineRows = pipelineEmployees.map((e, i) => [
    i + 1, e.id, e.name, e.branch, e.department, e.designation, e.mobile, e.email,
    e.dojPayroll, e.dojPayroll ? daysSince(e.dojPayroll) : 'N/A',
  ]);

  // 4. Salary Report
  const salaryEmployees = useMemo(
    () => filteredEmployees.filter((e) => e.status === 'joined'),
    [filteredEmployees]
  );

  const salaryHeaders = ['S.No', 'Name', 'Branch', 'Department', 'Basic', 'HRA', 'Conveyance', 'Other', 'Gross'];
  const salaryRows = salaryEmployees.map((e, i) => [
    i + 1, e.name, e.branch, e.department, e.basicSalary, e.hra, e.conveyance, e.otherAllowance, e.grossSalary,
  ]);

  // Branch totals for salary report
  const branchTotals = useMemo(() => {
    const map: Record<string, { basic: number; hra: number; conv: number; other: number; gross: number }> = {};
    salaryEmployees.forEach((e) => {
      if (!map[e.branch]) map[e.branch] = { basic: 0, hra: 0, conv: 0, other: 0, gross: 0 };
      map[e.branch].basic += e.basicSalary;
      map[e.branch].hra += e.hra;
      map[e.branch].conv += e.conveyance;
      map[e.branch].other += e.otherAllowance;
      map[e.branch].gross += e.grossSalary;
    });
    return map;
  }, [salaryEmployees]);

  const tableCls = 'w-full text-sm';
  const thCls = 'text-left py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200';
  const tdCls = 'py-2 px-3 text-slate-700 border-b border-slate-100';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Generate and download HR reports</p>
      </div>

      <div className="space-y-4">
        {/* Headcount Report */}
        <ReportCard
          title="Headcount Report"
          icon={Users}
          iconColor="bg-emerald-50 text-emerald-600"
          count={activeEmployees.length}
          onDownload={() => downloadCSV(headcountHeaders, headcountRows, 'headcount_report')}
        >
          <div className="overflow-x-auto max-h-80">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>#</th>
                  <th className={thCls}>Name</th>
                  <th className={thCls}>Branch</th>
                  <th className={thCls}>Dept</th>
                  <th className={thCls}>Designation</th>
                  <th className={thCls}>Rolls</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Gross Salary</th>
                  <th className={thCls}>Rating</th>
                </tr>
              </thead>
              <tbody>
                {activeEmployees.map((e, i) => (
                  <tr key={e.id} className="hover:bg-slate-50/50">
                    <td className={tdCls}>{i + 1}</td>
                    <td className={tdCls}>
                      <div>
                        <p className="font-medium text-slate-800">{e.name}</p>
                        <p className="text-[11px] text-slate-400">{e.id}</p>
                      </div>
                    </td>
                    <td className={tdCls}>{e.branch}</td>
                    <td className={tdCls}>{e.department}</td>
                    <td className={tdCls}>{e.designation}</td>
                    <td className={tdCls}>{e.onRolls ? 'On' : 'Off'}</td>
                    <td className="text-right py-2 px-3 font-medium text-slate-700 border-b border-slate-100">{formatCurrency(e.grossSalary)}</td>
                    <td className={tdCls}>
                      <span className="text-amber-400">{Array(e.performanceRating).fill('★').join('')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ReportCard>

        {/* Attrition Report */}
        <ReportCard
          title="Attrition Report"
          icon={UserMinus}
          iconColor="bg-red-50 text-red-600"
          count={filteredExitRecords.length}
          onDownload={() => downloadCSV(attritionHeaders, attritionRows, 'attrition_report')}
        >
          <div className="overflow-x-auto max-h-80">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>Name</th>
                  <th className={thCls}>Branch</th>
                  <th className={thCls}>Exit Type</th>
                  <th className={thCls}>Reason</th>
                  <th className="text-center py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Tenure</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Last Salary</th>
                  <th className={thCls}>F&F</th>
                </tr>
              </thead>
              <tbody>
                {filteredExitRecords.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50">
                    <td className={tdCls}>
                      <div>
                        <p className="font-medium text-slate-800">{e.name}</p>
                        <p className="text-[11px] text-slate-400">{e.employeeId}</p>
                      </div>
                    </td>
                    <td className={tdCls}>{e.branch}</td>
                    <td className={tdCls}>{e.exitType}</td>
                    <td className={tdCls}>{e.reason}</td>
                    <td className="text-center py-2 px-3 text-slate-700 border-b border-slate-100">{e.tenure} mo</td>
                    <td className="text-right py-2 px-3 font-medium text-slate-700 border-b border-slate-100">{formatCurrency(e.lastSalary)}</td>
                    <td className={tdCls}>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        e.ffStatus === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                        e.ffStatus === 'Processing' ? 'bg-blue-100 text-blue-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>{e.ffStatus}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ReportCard>

        {/* Joining Pipeline */}
        <ReportCard
          title="Joining Pipeline"
          icon={UserPlus}
          iconColor="bg-blue-50 text-blue-600"
          count={pipelineEmployees.length}
          onDownload={() => downloadCSV(pipelineHeaders, pipelineRows, 'joining_pipeline')}
        >
          <div className="overflow-x-auto max-h-80">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>Name</th>
                  <th className={thCls}>Branch</th>
                  <th className={thCls}>Dept</th>
                  <th className={thCls}>Designation</th>
                  <th className={thCls}>DOJ Payroll</th>
                  <th className="text-center py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Days Since</th>
                </tr>
              </thead>
              <tbody>
                {pipelineEmployees.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-sm text-slate-400">No pending joiners</td></tr>
                ) : (
                  pipelineEmployees.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/50">
                      <td className={tdCls}>
                        <div>
                          <p className="font-medium text-slate-800">{e.name}</p>
                          <p className="text-[11px] text-slate-400">{e.id}</p>
                        </div>
                      </td>
                      <td className={tdCls}>{e.branch}</td>
                      <td className={tdCls}>{e.department}</td>
                      <td className={tdCls}>{e.designation}</td>
                      <td className={tdCls}>{e.dojPayroll || 'TBD'}</td>
                      <td className="text-center py-2 px-3 text-slate-700 border-b border-slate-100">
                        {e.dojPayroll ? (
                          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            daysSince(e.dojPayroll) > 30 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {daysSince(e.dojPayroll)} days
                          </span>
                        ) : 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </ReportCard>

        {/* Salary Report */}
        <ReportCard
          title="Salary Report"
          icon={Banknote}
          iconColor="bg-teal-50 text-teal-600"
          count={salaryEmployees.length}
          onDownload={() => downloadCSV(salaryHeaders, salaryRows, 'salary_report')}
        >
          <div className="overflow-x-auto max-h-80">
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>Name</th>
                  <th className={thCls}>Branch</th>
                  <th className={thCls}>Dept</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Basic</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">HRA</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Conv</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Other</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-600 bg-slate-50 border-b border-slate-200">Gross</th>
                </tr>
              </thead>
              <tbody>
                {salaryEmployees.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50">
                    <td className={tdCls}>
                      <div>
                        <p className="font-medium text-slate-800">{e.name}</p>
                        <p className="text-[11px] text-slate-400">{e.id}</p>
                      </div>
                    </td>
                    <td className={tdCls}>{e.branch}</td>
                    <td className={tdCls}>{e.department}</td>
                    <td className="text-right py-2 px-3 text-slate-700 border-b border-slate-100">{formatCurrency(e.basicSalary)}</td>
                    <td className="text-right py-2 px-3 text-slate-700 border-b border-slate-100">{formatCurrency(e.hra)}</td>
                    <td className="text-right py-2 px-3 text-slate-700 border-b border-slate-100">{formatCurrency(e.conveyance)}</td>
                    <td className="text-right py-2 px-3 text-slate-700 border-b border-slate-100">{formatCurrency(e.otherAllowance)}</td>
                    <td className="text-right py-2 px-3 font-medium text-slate-800 border-b border-slate-100">{formatCurrency(e.grossSalary)}</td>
                  </tr>
                ))}
                {/* Branch totals */}
                {Object.entries(branchTotals).map(([branch, totals]) => (
                  <tr key={branch} className="bg-slate-50 font-semibold">
                    <td className="py-2 px-3 text-slate-800" colSpan={3}>{branch} Total</td>
                    <td className="text-right py-2 px-3 text-slate-700">{formatCurrency(totals.basic)}</td>
                    <td className="text-right py-2 px-3 text-slate-700">{formatCurrency(totals.hra)}</td>
                    <td className="text-right py-2 px-3 text-slate-700">{formatCurrency(totals.conv)}</td>
                    <td className="text-right py-2 px-3 text-slate-700">{formatCurrency(totals.other)}</td>
                    <td className="text-right py-2 px-3 text-slate-800">{formatCurrency(totals.gross)}</td>
                  </tr>
                ))}
                {/* Grand total */}
                <tr className="bg-emerald-50 font-bold">
                  <td className="py-2.5 px-3 text-emerald-800" colSpan={3}>Grand Total</td>
                  <td className="text-right py-2.5 px-3 text-emerald-800">{formatCurrency(Object.values(branchTotals).reduce((s, t) => s + t.basic, 0))}</td>
                  <td className="text-right py-2.5 px-3 text-emerald-800">{formatCurrency(Object.values(branchTotals).reduce((s, t) => s + t.hra, 0))}</td>
                  <td className="text-right py-2.5 px-3 text-emerald-800">{formatCurrency(Object.values(branchTotals).reduce((s, t) => s + t.conv, 0))}</td>
                  <td className="text-right py-2.5 px-3 text-emerald-800">{formatCurrency(Object.values(branchTotals).reduce((s, t) => s + t.other, 0))}</td>
                  <td className="text-right py-2.5 px-3 text-emerald-800">{formatCurrency(Object.values(branchTotals).reduce((s, t) => s + t.gross, 0))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ReportCard>
      </div>
    </div>
  );
}
