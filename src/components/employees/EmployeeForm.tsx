import { useState, useEffect } from 'react';
import { Employee } from '../../data/seedData';
import { X, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const tabs = ['General', 'Contact', 'Personal', 'Qualifications', 'Joining', 'Salary', 'Performance'];

const branches = ['Delhi North', 'Delhi South', 'Gurugram', 'Noida', 'Faridabad'];
const branchRegions: Record<string, string> = {
  'Delhi North': 'NCR', 'Delhi South': 'NCR', 'Gurugram': 'NCR', 'Noida': 'NCR', 'Faridabad': 'NCR',
};
const departments = ['Sales', 'Service', 'Accounts', 'HR', 'CRM'];
const designations: Record<string, string[]> = {
  Sales: ['Sales Executive', 'Senior Sales Executive', 'Sales Manager', 'Floor Manager'],
  Service: ['Service Advisor', 'Technician', 'Senior Technician', 'Service Manager'],
  Accounts: ['Accounts Executive', 'Senior Accountant', 'Accounts Manager'],
  HR: ['HR Executive', 'HR Manager', 'Recruitment Lead'],
  CRM: ['CRM Executive', 'CRM Analyst', 'CRM Manager'],
};

function emptyEmployee(): Employee {
  return {
    id: '',
    name: '',
    branch: 'Delhi North',
    region: 'NCR',
    department: 'Sales',
    designation: 'Sales Executive',
    mspin: '',
    mobile: '',
    email: '',
    emergencyContact: '',
    gender: 'Male',
    dob: '',
    fatherName: '',
    maritalStatus: 'Single',
    anniversary: '',
    presentAddress: '',
    permanentAddress: '',
    academicQual: '',
    professionalCert: '',
    certStatus: 'Not Started',
    onRolls: true,
    basicSalary: 0,
    hra: 0,
    conveyance: 0,
    otherAllowance: 0,
    grossSalary: 0,
    actualDOJ: '',
    dojPayroll: '',
    dojDMS: '',
    performanceRating: 0,
    lastAppraisalDate: '',
    targetAchievement: 0,
    performanceRemarks: '',
    status: 'to_be_joined',
    joinedDate: '',
  };
}

function calcMonthsSince(dateStr: string): number {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  const now = new Date();
  return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
}

interface Props {
  employee: Employee | null;
  onClose: () => void;
  onSave: (emp: Employee) => void;
}

export default function EmployeeForm({ employee, onClose, onSave }: Props) {
  const [activeTab, setActiveTab] = useState(0);
  const [form, setForm] = useState<Employee>(emptyEmployee());

  useEffect(() => {
    if (employee) {
      setForm({ ...employee });
    } else {
      const e = emptyEmployee();
      e.id = 'EMP' + String(Date.now()).slice(-6);
      e.mspin = 'MSP' + String(Math.floor(100000 + Math.random() * 900000));
      setForm(e);
    }
  }, [employee]);

  const update = <K extends keyof Employee>(key: K, value: Employee[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Auto-calc gross salary
      if (['basicSalary', 'hra', 'conveyance', 'otherAllowance'].includes(key)) {
        next.grossSalary = (Number(next.basicSalary) || 0) + (Number(next.hra) || 0) + (Number(next.conveyance) || 0) + (Number(next.otherAllowance) || 0);
      }
      // Auto-set region from branch
      if (key === 'branch') {
        next.region = branchRegions[value as string] || 'NCR';
      }
      // Auto-set designation options from department
      if (key === 'department') {
        const desigs = designations[value as string] || [];
        if (desigs.length > 0 && !desigs.includes(next.designation)) {
          next.designation = desigs[0];
        }
      }
      return next;
    });
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error('Employee name is required');
      setActiveTab(0);
      return;
    }
    if (!form.mobile.trim()) {
      toast.error('Mobile number is required');
      setActiveTab(1);
      return;
    }
    onSave(form);
  };

  const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors';
  const labelCls = 'block text-xs font-medium text-slate-600 mb-1';

  const renderGeneral = () => (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <label className={labelCls}>Full Name *</label>
        <input className={inputCls} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Enter full name" />
      </div>
      <div>
        <label className={labelCls}>Branch *</label>
        <select className={inputCls} value={form.branch} onChange={(e) => update('branch', e.target.value)}>
          {branches.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls}>Region</label>
        <input className={`${inputCls} bg-slate-50`} value={form.region} readOnly />
      </div>
      <div>
        <label className={labelCls}>Department *</label>
        <select className={inputCls} value={form.department} onChange={(e) => update('department', e.target.value)}>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls}>Designation</label>
        <select className={inputCls} value={form.designation} onChange={(e) => update('designation', e.target.value)}>
          {(designations[form.department] || []).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls}>MSPIN</label>
        <input className={inputCls} value={form.mspin} onChange={(e) => update('mspin', e.target.value)} placeholder="MSPXXXXXX" />
      </div>
      <div className="flex items-end pb-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <div className={`relative w-10 h-5 rounded-full transition-colors ${form.onRolls ? 'bg-emerald-500' : 'bg-slate-300'}`} onClick={() => update('onRolls', !form.onRolls)}>
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.onRolls ? 'left-5' : 'left-0.5'}`} />
          </div>
          <span className="text-sm text-slate-700">{form.onRolls ? 'On Rolls' : 'Off Rolls'}</span>
        </label>
      </div>
    </div>
  );

  const renderContact = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Mobile *</label>
        <input className={inputCls} value={form.mobile} onChange={(e) => update('mobile', e.target.value)} placeholder="98XXXXXXXX" />
      </div>
      <div>
        <label className={labelCls}>Email</label>
        <input className={inputCls} type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@company.com" />
      </div>
      <div className="col-span-2">
        <label className={labelCls}>Emergency Contact</label>
        <input className={inputCls} value={form.emergencyContact} onChange={(e) => update('emergencyContact', e.target.value)} placeholder="Emergency contact number" />
      </div>
    </div>
  );

  const renderPersonal = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Gender</label>
        <select className={inputCls} value={form.gender} onChange={(e) => update('gender', e.target.value as 'Male' | 'Female')}>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>
      <div>
        <label className={labelCls}>Date of Birth</label>
        <input className={inputCls} type="date" value={form.dob} onChange={(e) => update('dob', e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Father's Name</label>
        <input className={inputCls} value={form.fatherName} onChange={(e) => update('fatherName', e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Marital Status</label>
        <select className={inputCls} value={form.maritalStatus} onChange={(e) => update('maritalStatus', e.target.value as Employee['maritalStatus'])}>
          <option value="Single">Single</option>
          <option value="Married">Married</option>
          <option value="Divorced">Divorced</option>
        </select>
      </div>
      {form.maritalStatus === 'Married' && (
        <div>
          <label className={labelCls}>Anniversary</label>
          <input className={inputCls} type="date" value={form.anniversary} onChange={(e) => update('anniversary', e.target.value)} />
        </div>
      )}
      <div className="col-span-2">
        <label className={labelCls}>Present Address</label>
        <textarea className={inputCls} rows={2} value={form.presentAddress} onChange={(e) => update('presentAddress', e.target.value)} />
      </div>
      <div className="col-span-2">
        <label className={labelCls}>Permanent Address</label>
        <textarea className={inputCls} rows={2} value={form.permanentAddress} onChange={(e) => update('permanentAddress', e.target.value)} />
      </div>
    </div>
  );

  const renderQualifications = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Academic Qualification</label>
        <input className={inputCls} value={form.academicQual} onChange={(e) => update('academicQual', e.target.value)} placeholder="e.g. B.Com, MBA" />
      </div>
      <div>
        <label className={labelCls}>Professional Certification</label>
        <input className={inputCls} value={form.professionalCert} onChange={(e) => update('professionalCert', e.target.value)} placeholder="e.g. Toyota Certification" />
      </div>
      <div>
        <label className={labelCls}>Cert Status</label>
        <select className={inputCls} value={form.certStatus} onChange={(e) => update('certStatus', e.target.value as Employee['certStatus'])}>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </div>
  );

  const renderJoining = () => (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <label className={labelCls}>Joining Status</label>
        <div className="flex gap-2">
          {(['to_be_joined', 'joined', 'not_joining'] as const).map((s) => {
            const colors: Record<string, string> = {
              to_be_joined: 'bg-amber-50 border-amber-300 text-amber-700',
              joined: 'bg-emerald-50 border-emerald-300 text-emerald-700',
              not_joining: 'bg-red-50 border-red-300 text-red-700',
            };
            const labels: Record<string, string> = {
              to_be_joined: 'To Be Joined',
              joined: 'Joined',
              not_joining: 'Not Joining',
            };
            return (
              <button
                key={s}
                onClick={() => update('status', s)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${form.status === s ? colors[s] : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'}`}
              >
                {labels[s]}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label className={labelCls}>Actual DOJ</label>
        <input className={inputCls} type="date" value={form.actualDOJ} onChange={(e) => update('actualDOJ', e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>DOJ Payroll</label>
        <input className={inputCls} type="date" value={form.dojPayroll} onChange={(e) => update('dojPayroll', e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>DOJ DMS</label>
        <input className={inputCls} type="date" value={form.dojDMS} onChange={(e) => update('dojDMS', e.target.value)} />
      </div>
      <div>
        <label className={labelCls}>Months Since DOJ DMS</label>
        <input className={`${inputCls} bg-slate-50`} value={form.dojDMS ? `${calcMonthsSince(form.dojDMS)} months` : 'N/A'} readOnly />
      </div>
    </div>
  );

  const renderSalary = () => (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>Basic Salary</label>
        <input className={inputCls} type="number" value={form.basicSalary || ''} onChange={(e) => update('basicSalary', Number(e.target.value))} />
      </div>
      <div>
        <label className={labelCls}>HRA</label>
        <input className={inputCls} type="number" value={form.hra || ''} onChange={(e) => update('hra', Number(e.target.value))} />
      </div>
      <div>
        <label className={labelCls}>Conveyance</label>
        <input className={inputCls} type="number" value={form.conveyance || ''} onChange={(e) => update('conveyance', Number(e.target.value))} />
      </div>
      <div>
        <label className={labelCls}>Other Allowance</label>
        <input className={inputCls} type="number" value={form.otherAllowance || ''} onChange={(e) => update('otherAllowance', Number(e.target.value))} />
      </div>
      <div className="col-span-2 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
        <p className="text-sm font-semibold text-emerald-800">Gross Salary: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(form.grossSalary)}</p>
      </div>
    </div>
  );

  const renderPerformance = () => {
    if (form.status !== 'joined') {
      return (
        <div className="text-center py-8 text-sm text-slate-400">
          Performance tab is only available for employees with "Joined" status.
        </div>
      );
    }
    return (
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className={labelCls}>Performance Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => update('performanceRating', star)}
                className={`w-9 h-9 rounded-lg border text-lg transition-all ${
                  form.performanceRating >= star
                    ? 'bg-amber-50 border-amber-300 text-amber-500'
                    : 'bg-white border-slate-200 text-slate-300 hover:bg-slate-50'
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelCls}>Last Appraisal Date</label>
          <input className={inputCls} type="date" value={form.lastAppraisalDate} onChange={(e) => update('lastAppraisalDate', e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Target Achievement %</label>
          <input className={inputCls} type="number" min="0" max="200" value={form.targetAchievement || ''} onChange={(e) => update('targetAchievement', Number(e.target.value))} />
        </div>
        <div className="col-span-2">
          <label className={labelCls}>Remarks</label>
          <textarea className={inputCls} rows={3} value={form.performanceRemarks} onChange={(e) => update('performanceRemarks', e.target.value)} placeholder="Performance remarks..." />
        </div>
      </div>
    );
  };

  const renderers = [renderGeneral, renderContact, renderPersonal, renderQualifications, renderJoining, renderSalary, renderPerformance];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white shadow-xl flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">{employee ? 'Edit Employee' : 'Add New Employee'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-6 overflow-x-auto">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === i
                  ? 'border-emerald-500 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderers[activeTab]()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab(Math.max(0, activeTab - 1))}
              disabled={activeTab === 0}
              className="flex items-center gap-1 px-3 py-2 text-sm text-slate-600 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              onClick={() => setActiveTab(Math.min(tabs.length - 1, activeTab + 1))}
              disabled={activeTab === tabs.length - 1}
              className="flex items-center gap-1 px-3 py-2 text-sm text-slate-600 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 bg-emerald-500 text-white text-sm font-medium rounded-lg hover:bg-emerald-600 transition-colors"
          >
            <Save className="w-4 h-4" /> Save Employee
          </button>
        </div>
      </div>
    </div>
  );
}
