import React, { useState } from 'react';
import { RiAddLine, RiDeleteBin6Line, RiEdit2Line, RiCoupon3Line, RiCloseLine } from 'react-icons/ri';

const EMPTY = { code: '', discountType: 'percentage', value: '', minSpend: '', active: true };

const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500';
const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1';

// Admin > Coupons: add, edit, switch on/off and delete discount codes.
const AdminCoupons = ({ coupons = [], onSave, triggerToast }) => {
  const [form, setForm] = useState(EMPTY);
  const [editingCode, setEditingCode] = useState(null); // code being edited, null = adding
  const [isFormOpen, setIsFormOpen] = useState(false);

  const openAdd = () => {
    setForm(EMPTY);
    setEditingCode(null);
    setIsFormOpen(true);
  };

  const openEdit = (coupon) => {
    setForm({
      code: coupon.code,
      discountType: coupon.discountType || 'percentage',
      value: String(coupon.value ?? ''),
      minSpend: String(coupon.minSpend ?? 0),
      active: coupon.active !== false
    });
    setEditingCode(coupon.code);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase().replace(/\s+/g, '');
    const value = Number(form.value);
    const minSpend = Number(form.minSpend || 0);

    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
      triggerToast('Code must be 3-30 letters/numbers (no spaces).', 'warning');
      return;
    }
    if (!(value > 0) || (form.discountType === 'percentage' && value > 100)) {
      triggerToast(form.discountType === 'percentage' ? 'Percentage must be between 1 and 100.' : 'Amount must be more than 0.', 'warning');
      return;
    }
    if (minSpend < 0) {
      triggerToast('Minimum spend cannot be negative.', 'warning');
      return;
    }
    const clash = coupons.some((c) => c.code.toUpperCase() === code && c.code !== editingCode);
    if (clash) {
      triggerToast(`A coupon "${code}" already exists.`, 'warning');
      return;
    }

    const coupon = { code, discountType: form.discountType, value, minSpend, active: form.active };
    const next = editingCode
      ? coupons.map((c) => (c.code === editingCode ? coupon : c))
      : [coupon, ...coupons];
    if (await onSave(next)) setIsFormOpen(false);
  };

  const toggleActive = (coupon) =>
    onSave(coupons.map((c) => (c.code === coupon.code ? { ...c, active: c.active === false } : c)));

  const remove = (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    onSave(coupons.filter((c) => c.code !== coupon.code));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customers enter these codes in the cart. Switch a code off to stop it working without deleting it.
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
        >
          <RiAddLine className="w-4 h-4" /> Add Coupon
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {editingCode ? `Edit ${editingCode}` : 'New Coupon'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close"
            >
              <RiCloseLine className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelClass}>Code *</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="EID25"
                className={`${inputClass} font-mono font-bold uppercase`}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Type</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed amount (AED)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{form.discountType === 'percentage' ? 'Discount %' : 'Discount AED'} *</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder={form.discountType === 'percentage' ? '10' : '50'}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Minimum spend (AED)</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.minSpend}
                onChange={(e) => setForm({ ...form, minSpend: e.target.value })}
                placeholder="0"
                className={inputClass}
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="rounded text-primary-600 focus:ring-primary-500"
            />
            Active (customers can use it)
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-md cursor-pointer"
            >
              {editingCode ? 'Save Changes' : 'Add Coupon'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        {coupons.length === 0 ? (
          <div className="py-14 text-center text-slate-400 text-sm">
            <RiCoupon3Line className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No coupons yet. Click "Add Coupon" to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400 bg-slate-50 dark:bg-slate-950/40">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Discount</th>
                  <th className="py-3 px-4">Min. spend</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {coupons.map((c) => (
                  <tr key={c.code} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono font-black text-slate-900 dark:text-white">{c.code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      {c.discountType === 'percentage' ? `${c.value}% off` : `AED ${Number(c.value).toFixed(2)} off`}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{Number(c.minSpend) > 0 ? `AED ${Number(c.minSpend).toFixed(2)}` : 'None'}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer transition ${
                          c.active !== false
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                        title="Click to switch on/off"
                      >
                        {c.active !== false ? 'Active' : 'Off'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 rounded-xl cursor-pointer"
                          title="Edit coupon"
                        >
                          <RiEdit2Line className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(c)}
                          className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl cursor-pointer"
                          title="Delete coupon"
                        >
                          <RiDeleteBin6Line className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCoupons;
