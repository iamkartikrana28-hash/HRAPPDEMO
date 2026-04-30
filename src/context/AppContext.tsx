import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { seedData, Employee, ExitRecord, saveEmployees as persistEmployees, saveExitRecords as persistExits } from '../data/seedData';

type Role = 'Admin' | 'Location HR';
type Branch = 'All' | 'Delhi North' | 'Delhi South' | 'Gurugram' | 'Noida' | 'Faridabad';

interface AppContextType {
  role: Role;
  setRole: (r: Role) => void;
  branch: Branch;
  setBranch: (b: Branch) => void;
  employees: Employee[];
  exitRecords: ExitRecord[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  setExitRecords: React.Dispatch<React.SetStateAction<ExitRecord[]>>;
  filteredEmployees: Employee[];
  filteredExitRecords: ExitRecord[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('Admin');
  const [branch, setBranch] = useState<Branch>('All');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [exitRecords, setExitRecords] = useState<ExitRecord[]>([]);

  useEffect(() => {
    const { employees: emps, exitRecords: exits } = seedData();
    setEmployees(emps);
    setExitRecords(exits);
  }, []);

  // Persist to localStorage whenever data changes
  useEffect(() => {
    if (employees.length > 0) persistEmployees(employees);
  }, [employees]);

  useEffect(() => {
    if (exitRecords.length > 0) persistExits(exitRecords);
  }, [exitRecords]);

  const filteredEmployees =
    role === 'Location HR' && branch !== 'All'
      ? employees.filter((e) => e.branch === branch)
      : employees;

  const filteredExitRecords =
    role === 'Location HR' && branch !== 'All'
      ? exitRecords.filter((e) => e.branch === branch)
      : exitRecords;

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        branch,
        setBranch,
        employees,
        exitRecords,
        setEmployees,
        setExitRecords,
        filteredEmployees,
        filteredExitRecords,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
