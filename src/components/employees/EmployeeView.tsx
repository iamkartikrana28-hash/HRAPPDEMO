import { Employee } from '../../data/seedData';
import { X, User, Phone, Heart, GraduationCap, Calendar, Banknote, Award } from 'lucide-react';

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function calcMonthsSince(dateStr: string): number {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  const now = new Date();
  return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
}

const statusConfig: Record<string, { label: string; cls: string }> = {
  joined: { label: 'Joined', cls: 'bg-emerald-100 text-emerald-700' },
  to_be_joined: { label: 'To Be Joined', cls: 'bg-amber-100 text-amber-700' },
  not_joining: { label: 'Not Joining', cls: 'bg-red-100 text-red-700' },
};

interface Props {
  employee: Employee;
  onClose: () => void;
  onEdit: () => void;
}

export default function EmployeeView({ employee, onClose, onEdit }: Props) {
  const s = statusConfig[employee.status];
  const Field = ({ label, value }: { label: string; value: string | number }) => (
    <div>
      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-slate-800 mt-0.5">{value || '-'}</p>
    </div>
  );

  const Section = ({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) => (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-emerald-500" />
        <h4 className="text-sm font-semibold text-slate-700">{title}</h4>
      </div>
      <div className="grid grid-cols-2 gap-3 pl-6">{children}</div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white shadow-xl flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <span className="text-sm font-bold text-emerald-700">{employee.name.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{employee.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                <span className="text-xs text-slate-400">{employee.id}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onEdit} className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors">
              Edit
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Section icon={User} title="General">
            <Field label="Branch" value={employee.branch} />
            <Field label="Region" value={employee.region} />
            <Field label="Department" value={employee.department} />
            <Field label="Designation" value={employee.designation} />
            <Field label="MSPIN" value={employee.mspin} />
            <Field label="On/Off Rolls" value={employee.onRolls ? 'On Rolls' : 'Off Rolls'} />
          </Section>

          <Section icon={Phone} title="Contact">
            <Field label="Mobile" value={employee.mobile} />
            <Field label="Email" value={employee.email} />
            <Field label="Emergency Contact" value={employee.emergencyContact} />
          </Section>

          <Section icon={Heart} title="Personal">
            <Field label="Gender" value={employee.gender} />
            <Field label="Date of Birth" value={employee.dob} />
            <Field label="Father's Name" value={employee.fatherName} />
            <Field label="Marital Status" value={employee.maritalStatus} />
            {employee.maritalStatus === 'Married' && <Field label="Anniversary" value={employee.anniversary} />}
            <div className="col-span-2">
              <Field label="Present Address" value={employee.presentAddress} />
            </div>
            <div className="col-span-2">
              <Field label="Permanent Address" value={employee.permanentAddress} />
            </div>
          </Section>

          <Section icon={GraduationCap} title="Qualifications">
            <Field label="Academic" value={employee.academicQual} />
            <Field label="Professional Cert" value={employee.professionalCert} />
            <Field label="Cert Status" value={employee.certStatus} />
          </Section>

          <Section icon={Calendar} title="Joining">
            <Field label="Status" value={s.label} />
            <Field label="Actual DOJ" value={employee.actualDOJ} />
            <Field label="DOJ Payroll" value={employee.dojPayroll} />
            <Field label="DOJ DMS" value={employee.dojDMS} />
            <Field label="Months Since DMS" value={employee.dojDMS ? `${calcMonthsSince(employee.dojDMS)} months` : 'N/A'} />
          </Section>

          <Section icon={Banknote} title="Salary">
            <Field label="Basic" value={formatCurrency(employee.basicSalary)} />
            <Field label="HRA" value={formatCurrency(employee.hra)} />
            <Field label="Conveyance" value={formatCurrency(employee.conveyance)} />
            <Field label="Other Allowance" value={formatCurrency(employee.otherAllowance)} />
            <div className="col-span-2 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
              <p className="text-sm font-semibold text-emerald-800">Gross Salary: {formatCurrency(employee.grossSalary)}</p>
            </div>
          </Section>

          {employee.status === 'joined' && (
            <Section icon={Award} title="Performance">
              <div>
                <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Rating</p>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={`text-lg ${employee.performanceRating >= star ? 'text-amber-400' : 'text-slate-200'}`}>★</span>
                  ))}
                </div>
              </div>
              <Field label="Last Appraisal" value={employee.lastAppraisalDate} />
              <Field label="Target Achievement" value={`${employee.targetAchievement}%`} />
              <div className="col-span-2">
                <Field label="Remarks" value={employee.performanceRemarks} />
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
