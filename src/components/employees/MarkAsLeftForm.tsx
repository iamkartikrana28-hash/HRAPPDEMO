import { useState } from 'react';
import { Employee, ExitRecord, calcTenureMonths } from '../../data/seedData';
import { X, UserMinus, Save } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  employee: Employee;
  onClose: () => void;
  onSubmit: (exitRecord: ExitRecord) => void;
}

export default function MarkAsLeftForm({ employee, onClose, onSubmit }: Props) {
  const [form, setForm] = useState({
    lastWorkingDay: '',
    exitType: 'Resignation' as ExitRecord['exitType'],
    reason: 'Better Opportunity' as ExitRecord['reason'],
    reasonDetail: '',
    noticePeriodServed: 'No' as ExitRecord['noticePeriodServed'],
    ffStatus: 'Pending' as ExitRecord['ffStatus'],
    exitInterviewDone: false,
    rehireEligible: 'No' as ExitRecord['rehireEligible'],
    exitFeedback: '',
  });

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    if (!form.lastWorkingDay) {
      toast.error('Last working day is required');
      return;
    }
    const record: ExitRecord = {
      id: `EXIT${String(Date.now()).slice(-6)}`,
      employeeId: employee.id,
      name: employee.name,
      branch: employee.branch,
      department: employee.department,
      lastWorkingDay: form.lastWorkingDay,
      exitType: form.exitType,
      reason: form.reason,
      reasonDetail: form.reasonDetail,
      noticePeriodServed: form.noticePeriodServed,
      ffStatus: form.ffStatus,
      exitInterviewDone: form.exitInterviewDone,
      rehireEligible: form.rehireEligible,
      exitFeedback: form.exitFeedback,
      lastSalary: employee.grossSalary,
      tenure: calcTenureMonths(employee.actualDOJ, form.lastWorkingDay),
    };
    onSubmit(record);
  };

  const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors';
  const labelCls = 'block text-xs font-medium text-slate-600 mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2">
            <UserMinus className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-semibold text-slate-800">Mark as Left</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-sm font-medium text-slate-800">{employee.name}</p>
            <p className="text-xs text-slate-500">{employee.id} | {employee.branch} | {employee.department}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelCls}>Last Working Day *</label>
              <input className={inputCls} type="date" value={form.lastWorkingDay} onChange={(e) => update('lastWorkingDay', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Exit Type</label>
              <select className={inputCls} value={form.exitType} onChange={(e) => update('exitType', e.target.value as ExitRecord['exitType'])}>
                <option value="Resignation">Resignation</option>
                <option value="Termination">Termination</option>
                <option value="Absconding">Absconding</option>
                <option value="Retirement">Retirement</option>
                <option value="Mutual Separation">Mutual Separation</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Reason</label>
              <select className={inputCls} value={form.reason} onChange={(e) => update('reason', e.target.value as ExitRecord['reason'])}>
                <option value="Better Opportunity">Better Opportunity</option>
                <option value="Salary Dissatisfaction">Salary Dissatisfaction</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
                <option value="Relocation">Relocation</option>
                <option value="Manager Conflict">Manager Conflict</option>
                <option value="Other">Other</option>
              </select>
            </div>
            {form.reason === 'Other' && (
              <div className="col-span-2">
                <label className={labelCls}>Reason Detail</label>
                <input className={inputCls} value={form.reasonDetail} onChange={(e) => update('reasonDetail', e.target.value)} placeholder="Specify reason..." />
              </div>
            )}
            <div>
              <label className={labelCls}>Notice Period Served</label>
              <select className={inputCls} value={form.noticePeriodServed} onChange={(e) => update('noticePeriodServed', e.target.value as ExitRecord['noticePeriodServed'])}>
                <option value="Yes">Yes</option>
                <option value="Partial">Partial</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>F&F Status</label>
              <select className={inputCls} value={form.ffStatus} onChange={(e) => update('ffStatus', e.target.value as ExitRecord['ffStatus'])}>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Exit Interview Done</label>
              <select className={inputCls} value={form.exitInterviewDone ? 'Yes' : 'No'} onChange={(e) => update('exitInterviewDone', e.target.value === 'Yes')}>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Rehire Eligible</label>
              <select className={inputCls} value={form.rehireEligible} onChange={(e) => update('rehireEligible', e.target.value as ExitRecord['rehireEligible'])}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Blacklisted">Blacklisted</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Exit Feedback</label>
              <textarea className={inputCls} rows={3} value={form.exitFeedback} onChange={(e) => update('exitFeedback', e.target.value)} placeholder="Reason for exit, feedback..." />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 rounded-lg border border-slate-200 hover:bg-white transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} className="flex items-center gap-2 px-5 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">
            <Save className="w-4 h-4" /> Mark as Left
          </button>
        </div>
      </div>
    </div>
  );
}
