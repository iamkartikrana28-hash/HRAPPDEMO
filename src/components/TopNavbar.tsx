import { useApp } from '../context/AppContext';
import { ChevronDown, Shield, MapPin, Menu } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const branches = ['All', 'Delhi North', 'Delhi South', 'Gurugram', 'Noida', 'Faridabad'] as const;

interface Props {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function TopNavbar({ sidebarOpen, onToggleSidebar }: Props) {
  const { role, setRole, branch, setBranch } = useApp();
  const [roleOpen, setRoleOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const roleRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setRoleOpen(false);
      if (branchRef.current && !branchRef.current.contains(e.target as Node)) setBranchOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20 transition-all duration-300 ${
        sidebarOpen ? 'left-60' : 'left-0'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Sidebar toggle */}
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <Menu className="w-5 h-5" />
        </button>
        {/* Role Switcher */}
        <div ref={roleRef} className="relative">
          <button
            onClick={() => setRoleOpen(!roleOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Shield className="w-4 h-4 text-emerald-500" />
            {role}
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          {roleOpen && (
            <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
              {(['Admin', 'Location HR'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    setRoleOpen(false);
                    if (r === 'Admin') setBranch('All');
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${
                    role === r ? 'text-emerald-600 font-medium' : 'text-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Branch Picker */}
        {role === 'Location HR' && (
          <div ref={branchRef} className="relative">
            <button
              onClick={() => setBranchOpen(!branchOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <MapPin className="w-4 h-4 text-emerald-500" />
              {branch === 'All' ? 'Select Branch' : branch}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {branchOpen && (
              <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                {branches.filter((b) => b !== 'All').map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      setBranch(b);
                      setBranchOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${
                      branch === b ? 'text-emerald-600 font-medium' : 'text-slate-700'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
          <span className="text-xs font-bold text-emerald-700">HR</span>
        </div>
      </div>
    </header>
  );
}
