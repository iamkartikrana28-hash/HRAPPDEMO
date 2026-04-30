export interface Employee {
  id: string;
  name: string;
  branch: string;
  region: string;
  department: string;
  designation: string;
  mspin: string;
  mobile: string;
  email: string;
  emergencyContact: string;
  gender: 'Male' | 'Female';
  dob: string;
  fatherName: string;
  maritalStatus: 'Single' | 'Married' | 'Divorced';
  anniversary: string;
  presentAddress: string;
  permanentAddress: string;
  academicQual: string;
  professionalCert: string;
  certStatus: 'Completed' | 'In Progress' | 'Not Started';
  onRolls: boolean;
  basicSalary: number;
  hra: number;
  conveyance: number;
  otherAllowance: number;
  grossSalary: number;
  actualDOJ: string;
  dojPayroll: string;
  dojDMS: string;
  performanceRating: number;
  lastAppraisalDate: string;
  targetAchievement: number;
  performanceRemarks: string;
  status: 'joined' | 'to_be_joined' | 'not_joining' | 'left';
  joinedDate: string;
}

export interface ExitRecord {
  id: string;
  employeeId: string;
  name: string;
  branch: string;
  department: string;
  lastWorkingDay: string;
  exitType: 'Resignation' | 'Termination' | 'Absconding' | 'Retirement' | 'Mutual Separation';
  reason: 'Better Opportunity' | 'Salary Dissatisfaction' | 'Personal' | 'Health' | 'Relocation' | 'Manager Conflict' | 'Other';
  reasonDetail: string;
  noticePeriodServed: 'Yes' | 'Partial' | 'No';
  ffStatus: 'Pending' | 'Processing' | 'Completed';
  exitInterviewDone: boolean;
  rehireEligible: 'Yes' | 'No' | 'Blacklisted';
  exitFeedback: string;
  lastSalary: number;
  tenure: number;
}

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
const qualifications = ['B.Com', 'BBA', 'MBA', 'B.Tech', 'M.Com', 'BA', 'B.Sc', 'Diploma'];
const certs = ['Toyota Certification', 'Honda Training', 'Maruti Suzuki Certified', 'Hyundai Service Training', 'None'];
const addresses = [
  '45, Rajouri Garden, New Delhi', '12, Sector 14, Gurugram', '78, Laxmi Nagar, Delhi',
  '23, Sector 62, Noida', '56, Sector 16, Faridabad', '34, Dwarka Sector 12, New Delhi',
  '89, Mayur Vihar Phase 1, Delhi', '15, Vaishali, Ghaziabad', '67, Rohini Sector 7, Delhi',
  '42, Sohna Road, Gurugram',
];

const maleNames = [
  'Rajesh Kumar', 'Amit Sharma', 'Vikram Singh', 'Suresh Patel', 'Manoj Gupta',
  'Rahul Verma', 'Deepak Joshi', 'Anil Mehta', 'Sunil Yadav', 'Pradeep Chauhan',
  'Naveen Reddy', 'Karan Malhotra', 'Ashok Tiwari', 'Ramesh Pandey', 'Sanjay Mishra',
];
const femaleNames = [
  'Priya Sharma', 'Anita Verma', 'Sunita Gupta', 'Meena Devi', 'Kavita Joshi',
  'Neha Singh', 'Pooja Mehta', 'Ritu Yadav', 'Suman Patel', 'Divya Chauhan',
];

const exitReasons: ExitRecord['reason'][] = ['Better Opportunity', 'Salary Dissatisfaction', 'Personal', 'Health', 'Relocation', 'Manager Conflict', 'Other'];
const exitTypes: ExitRecord['exitType'][] = ['Resignation', 'Termination', 'Absconding', 'Retirement', 'Mutual Separation'];
const noticeOptions: ExitRecord['noticePeriodServed'][] = ['Yes', 'Partial', 'No'];
const ffOptions: ExitRecord['ffStatus'][] = ['Pending', 'Processing', 'Completed'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateMspin(): string {
  return 'MSP' + String(randomInt(100000, 999999));
}

function generateMobile(): string {
  return '98' + String(randomInt(10000000, 99999999));
}

function generateEmail(name: string): string {
  const parts = name.toLowerCase().replace(/\s+/g, '.');
  return `${parts}@autodealership.com`;
}

function generateDate(year: number, monthStart: number, monthEnd: number): string {
  const month = randomInt(monthStart, monthEnd);
  const day = randomInt(1, 28);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function calcTenureMonths(doj: string, lwd: string): number {
  if (!doj || !lwd) return 0;
  const start = new Date(doj);
  const end = new Date(lwd);
  return Math.max(0, (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()));
}

function generateEmployees(): Employee[] {
  const employees: Employee[] = [];
  let idCounter = 1;

  for (const branch of branches) {
    for (let i = 0; i < 5; i++) {
      const gender = Math.random() > 0.4 ? 'Male' : 'Female';
      const name = gender === 'Male' ? maleNames[idCounter - 1] || `Employee ${idCounter}` : femaleNames[idCounter - 1] || `Employee ${idCounter}`;
      const dept = departments[i % departments.length];
      const desig = randomItem(designations[dept]);
      const onRolls = Math.random() > 0.3;
      const basicSalary = randomInt(15000, 50000);
      const hra = Math.round(basicSalary * 0.4);
      const conveyance = randomInt(1600, 3200);
      const otherAllowance = randomInt(0, 5000);
      const grossSalary = basicSalary + hra + conveyance + otherAllowance;
      const statusRoll = Math.random();
      const status: Employee['status'] = statusRoll < 0.6 ? 'joined' : statusRoll < 0.85 ? 'to_be_joined' : 'not_joining';
      const maritalStatus = Math.random() > 0.5 ? 'Married' : 'Single';
      const certStatuses: Employee['certStatus'][] = ['Completed', 'In Progress', 'Not Started'];

      employees.push({
        id: `EMP${String(idCounter).padStart(3, '0')}`,
        name,
        branch,
        region: branchRegions[branch],
        department: dept,
        designation: desig,
        mspin: generateMspin(),
        mobile: generateMobile(),
        email: generateEmail(name),
        emergencyContact: '98' + String(randomInt(10000000, 99999999)),
        gender: gender as 'Male' | 'Female',
        dob: generateDate(1985, 1, 12),
        fatherName: `Mr. ${name.split(' ').pop() || 'Kumar'}`,
        maritalStatus: maritalStatus as 'Single' | 'Married',
        anniversary: maritalStatus === 'Married' ? generateDate(2018, 1, 12) : '',
        presentAddress: randomItem(addresses),
        permanentAddress: randomItem(addresses),
        academicQual: randomItem(qualifications),
        professionalCert: randomItem(certs),
        certStatus: randomItem(certStatuses),
        onRolls,
        basicSalary,
        hra,
        conveyance,
        otherAllowance,
        grossSalary,
        actualDOJ: generateDate(2025, 1, 6),
        dojPayroll: generateDate(2025, 1, 6),
        dojDMS: generateDate(2025, 1, 6),
        performanceRating: randomInt(1, 5),
        lastAppraisalDate: generateDate(2025, 6, 12),
        targetAchievement: randomInt(40, 120),
        performanceRemarks: ['Consistent performer', 'Needs improvement', 'Exceeds expectations', 'Meets expectations', 'Outstanding contributor'][randomInt(0, 4)],
        status,
        joinedDate: status === 'joined' ? generateDate(2025, 1, 4) : '',
      });
      idCounter++;
    }
  }

  return employees;
}

function generateExitRecords(employees: Employee[]): ExitRecord[] {
  const records: ExitRecord[] = [];
  const exitedEmployees = employees.filter((e) => e.status === 'joined').slice(0, 8);

  for (let i = 0; i < Math.min(8, exitedEmployees.length); i++) {
    const emp = exitedEmployees[i];
    const lwd = generateDate(2026, 3, 4);
    records.push({
      id: `EXIT${String(i + 1).padStart(3, '0')}`,
      employeeId: emp.id,
      name: emp.name,
      branch: emp.branch,
      department: emp.department,
      lastWorkingDay: lwd,
      exitType: exitTypes[i % 5],
      reason: exitReasons[i % 7],
      reasonDetail: '',
      noticePeriodServed: noticeOptions[i % 3],
      ffStatus: ffOptions[i % 3],
      exitInterviewDone: i % 2 === 0,
      rehireEligible: i % 4 === 0 ? 'Blacklisted' : i % 2 === 0 ? 'No' : 'Yes',
      exitFeedback: [
        'Good experience but seeking growth',
        'Compensation below market rate',
        'Relocating to another city',
        'Health issues require break',
        'Better offer from competitor',
        'Personal family commitments',
        'Work-life balance concerns',
        'Career change decision',
      ][i],
      lastSalary: emp.grossSalary,
      tenure: calcTenureMonths(emp.actualDOJ, lwd),
    });
  }

  return records;
}

export function seedData(): { employees: Employee[]; exitRecords: ExitRecord[] } {
  const existing = localStorage.getItem('hr_app_seeded_v3');
  if (existing) {
    return {
      employees: JSON.parse(localStorage.getItem('hr_employees') || '[]'),
      exitRecords: JSON.parse(localStorage.getItem('hr_exit_records') || '[]'),
    };
  }

  localStorage.removeItem('hr_app_seeded');
  localStorage.removeItem('hr_app_seeded_v2');
  const employees = generateEmployees();
  const exitRecords = generateExitRecords(employees);

  localStorage.setItem('hr_employees', JSON.stringify(employees));
  localStorage.setItem('hr_exit_records', JSON.stringify(exitRecords));
  localStorage.setItem('hr_app_seeded_v3', 'true');

  return { employees, exitRecords };
}

export function getEmployees(): Employee[] {
  return JSON.parse(localStorage.getItem('hr_employees') || '[]');
}

export function getExitRecords(): ExitRecord[] {
  return JSON.parse(localStorage.getItem('hr_exit_records') || '[]');
}

export function saveEmployees(employees: Employee[]) {
  localStorage.setItem('hr_employees', JSON.stringify(employees));
}

export function saveExitRecords(records: ExitRecord[]) {
  localStorage.setItem('hr_exit_records', JSON.stringify(records));
}

export interface BranchConfig {
  name: string;
  region: string;
  manager: string;
  sanctionedHeadcount: Record<string, number>;
}

const defaultBranchConfigs: BranchConfig[] = [
  { name: 'Delhi North', region: 'NCR', manager: 'Vikram Malhotra', sanctionedHeadcount: { Sales: 8, Service: 6, Accounts: 3, HR: 2, CRM: 3 } },
  { name: 'Delhi South', region: 'NCR', manager: 'Priya Anand', sanctionedHeadcount: { Sales: 7, Service: 5, Accounts: 2, HR: 2, CRM: 2 } },
  { name: 'Gurugram', region: 'NCR', manager: 'Rajeev Sharma', sanctionedHeadcount: { Sales: 6, Service: 5, Accounts: 2, HR: 2, CRM: 2 } },
  { name: 'Noida', region: 'NCR', manager: 'Anita Desai', sanctionedHeadcount: { Sales: 6, Service: 4, Accounts: 2, HR: 1, CRM: 2 } },
  { name: 'Faridabad', region: 'NCR', manager: 'Sunil Verma', sanctionedHeadcount: { Sales: 5, Service: 4, Accounts: 2, HR: 1, CRM: 2 } },
];

export function getBranchConfigs(): BranchConfig[] {
  const stored = localStorage.getItem('hr_branch_configs');
  if (stored) return JSON.parse(stored);
  localStorage.setItem('hr_branch_configs', JSON.stringify(defaultBranchConfigs));
  return defaultBranchConfigs;
}

export function saveBranchConfigs(configs: BranchConfig[]) {
  localStorage.setItem('hr_branch_configs', JSON.stringify(configs));
}
