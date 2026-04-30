import { useState, useEffect, useMemo, Fragment } from 'react';
import { useApp } from '../context/AppContext';
import { BranchConfig, getBranchConfigs, saveBranchConfigs } from '../data/seedData';
import { Settings, Building2, Pencil, Save, X, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const departments = ['Sales', 'Service', 'Accounts', 'HR', 'CRM'];

export default function SettingsPage() {
  const { role, filteredEmployees } = useApp();
  const [configs, setConfigs] = useState<BranchConfig[]>([]);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<BranchConfig | null>(null);

  useEffect(() => {
    setConfigs(getBranchConfigs());
  }, []);

  const isAdmin = role === 'Admin';

  const vacancyData = useMemo(() => {
    return configs.map((cfg) => {
      const branchEmps = filteredEmployees.filter((e) => e.branch === cfg.name && e.status === 'joined');
      const actualByDept: Record<string, number> = {};
      departments.forEach((d) => {
        actualByDept[d] = branchEmps.filter((e) => e.department === d).length;
      });
      const totalActual = branchEmps.length;
      const totalSanctioned = Object.values(cfg.sanctionedHeadcount).reduce((s, v) => s + v, 0);
      return { config: cfg, actualByDept, totalActual, totalSanctioned, gap: totalSanctioned - totalActual };
    });
  }, [configs, filteredEmployees]);

  const startEdit = (idx: number) => {
    setEditingIdx(idx);
    setEditForm({ ...configs[idx], sanctionedHeadcount: { ...configs[idx].sanctionedHeadcount } });
  };

  const cancelEdit = () => {
    setEditingIdx(null);
    setEditForm(null);
  };

  const saveEdit = () => {
    if (!editForm) return;
    const updated = [...configs];
    updated[editingIdx!] = editForm;
    setConfigs(updated);
    saveBranchConfigs(updated);
    setEditingIdx(null);
    setEditForm(null);
    toast.success('Branch config updated');
  };

  const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors';
  const labelCls = 'block text-xs font-medium text-slate-600 mb-1';

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Admin access required</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <Settings className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700">Access Restricted</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-md">
            Settings are only available for Admin users. Switch to Admin role to manage branch configurations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Branch master and sanctioned headcount</p>
      </div>

      {/* Branch Master */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-700">Branch Master</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Branch</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Region</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Branch Manager</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Sanctioned HC</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {configs.map((cfg, idx) => (
                <tr key={cfg.name} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  {editingIdx === idx && editForm ? (
                    <>
                      <td className="py-3 px-4 font-medium text-slate-800">{cfg.name}</td>
                      <td className="py-3 px-4">
                        <input className={inputCls} value={editForm.region} onChange={(e) => setEditForm({ ...editForm, region: e.target.value })} />
                      </td>
                      <td className="py-3 px-4">
                        <input className={inputCls} value={editForm.manager} onChange={(e) => setEditForm({ ...editForm, manager: e.target.value })} />
                      </td>
                      <td className="py-3 px-4 text-center text-slate-700">
                        {Object.values(editForm.sanctionedHeadcount).reduce((s, v) => s + v, 0)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={saveEdit} className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors" title="Save">
                            <Save className="w-4 h-4" />
                          </button>
                          <button onClick={cancelEdit} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors" title="Cancel">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4 font-medium text-slate-800">{cfg.name}</td>
                      <td className="py-3 px-4 text-slate-600">{cfg.region}</td>
                      <td className="py-3 px-4 text-slate-600">{cfg.manager}</td>
                      <td className="py-3 px-4 text-center text-slate-700">
                        {Object.values(cfg.sanctionedHeadcount).reduce((s, v) => s + v, 0)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button onClick={() => startEdit(idx)} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sanctioned Headcount by Department */}
      {editingIdx !== null && editForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Sanctioned Headcount — {editForm.name}
          </h3>
          <div className="grid grid-cols-5 gap-4">
            {departments.map((dept) => (
              <div key={dept}>
                <label className={labelCls}>{dept}</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={editForm.sanctionedHeadcount[dept] || 0}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      sanctionedHeadcount: { ...editForm.sanctionedHeadcount, [dept]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vacancy Gap Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-slate-700">Vacancy Gap: Sanctioned vs Actual</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Branch</th>
                {departments.map((d) => (
                  <th key={d} className="text-center py-3 px-4 font-semibold text-slate-600" colSpan={3}>
                    {d}
                  </th>
                ))}
                <th className="text-center py-3 px-4 font-semibold text-slate-600" colSpan={3}>Total</th>
              </tr>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-2 px-4" />
                {departments.map((d) => (
                  <Fragment key={`sub-${d}`}>
                    <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Sanc</th>
                    <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Actual</th>
                    <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Gap</th>
                  </Fragment>
                ))}
                <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Sanc</th>
                <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Actual</th>
                <th className="text-center py-2 px-2 text-[11px] font-medium text-slate-500">Gap</th>
              </tr>
            </thead>
            <tbody>
              {vacancyData.map(({ config, actualByDept, totalActual, totalSanctioned, gap }) => (
                <tr key={config.name} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="py-2.5 px-4 font-medium text-slate-800">{config.name}</td>
                  {departments.map((dept) => {
                    const sanc = config.sanctionedHeadcount[dept] || 0;
                    const actual = actualByDept[dept] || 0;
                    const deptGap = sanc - actual;
                    return (
                      <Fragment key={`cell-${config.name}-${dept}`}>
                        <td className="text-center py-2.5 px-2 text-slate-600">{sanc}</td>
                        <td className="text-center py-2.5 px-2 text-slate-700 font-medium">{actual}</td>
                        <td className="text-center py-2.5 px-2">
                          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                            deptGap > 0 ? 'bg-amber-100 text-amber-700' : deptGap < 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {deptGap > 0 ? `+${deptGap}` : deptGap}
                          </span>
                        </td>
                      </Fragment>
                    );
                  })}
                  <td className="text-center py-2.5 px-2 text-slate-600 font-semibold">{totalSanctioned}</td>
                  <td className="text-center py-2.5 px-2 text-slate-700 font-semibold">{totalActual}</td>
                  <td className="text-center py-2.5 px-2">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                      gap > 0 ? 'bg-amber-100 text-amber-700' : gap < 0 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {gap > 0 ? `+${gap}` : gap}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
