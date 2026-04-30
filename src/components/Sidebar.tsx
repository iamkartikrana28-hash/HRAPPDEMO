import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserMinus,
  BarChart3,
  Settings,
  Car,
} from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/exit-management', label: 'Exit Management', icon: UserMinus },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface Props {
  isOpen: boolean;
}

export default function Sidebar({ isOpen }: Props) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen w-60 bg-[#0F172A] text-white flex flex-col z-30 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700">
        <Car className="w-7 h-7 text-emerald-400" />
        <div>
          <h1 className="text-base font-bold leading-tight">HR Suite</h1>
          <p className="text-[11px] text-slate-400 leading-tight">By Kartik Rana</p>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${isActive
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
              }`
            }
          >
            <link.icon className="w-[18px] h-[18px]" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-slate-700">
        <p className="text-[11px] text-slate-500">v1.0.0</p>
      </div>
    </aside>
  );
}
