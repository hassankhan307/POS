import React, { useState, useMemo } from 'react';
import { Plus, X, ArrowLeftRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/format';

export default function StaffPage() {
  const { staff, transactions, activeUser, setActiveUserId, addStaff, updateStaff } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'CASHIER',
    shift: 'MORNING (09:00 - 17:00)',
    phone: '+92 ',
    status: 'ACTIVE',
  });

  const enrichedStaff = useMemo(() => {
    return staff.map((member) => {
      const txns = transactions.filter(
        (t) => t.cashierId === member.id && t.status === 'COMPLETED'
      );
      const volume = txns.reduce((s, t) => s + t.total, 0);
      return {
        ...member,
        txnCount: txns.length,
        volume,
      };
    });
  }, [staff, transactions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    addStaff({
      ...form,
      pin: String(2000 + staff.length + 1),
    });
    setModalOpen(false);
    setForm({
      name: '',
      role: 'CASHIER',
      shift: 'MORNING (09:00 - 17:00)',
      phone: '+92 ',
      status: 'ACTIVE',
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-4 border-b border-[#191919] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono-num text-xs font-bold text-[#FF5A1F]">07</span>
          <h1 className="font-display text-sm font-bold tracking-[0.12em] uppercase">
            STAFF ROSTER / ACCESS CONTROL
          </h1>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="bg-[#FF5A1F] text-white px-4 py-2 font-mono-num text-xs font-bold tracking-wider uppercase hover:bg-[#e14b14] flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          ADD STAFF MEMBER
        </button>
      </header>

      <div className="p-6 flex-1">
        <div className="border border-[#191919] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#191919] bg-[#EAE7DE] font-mono-num text-[10px] tracking-wider uppercase">
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">NAME</th>
                <th className="py-2.5 px-4">ROLE</th>
                <th className="py-2.5 px-4">SHIFT</th>
                <th className="py-2.5 px-4">PHONE</th>
                <th className="py-2.5 px-4 text-right">ORDERS</th>
                <th className="py-2.5 px-4 text-right">SALES VOLUME</th>
                <th className="py-2.5 px-4 text-center">STATUS</th>
                <th className="py-2.5 px-4 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#191919]/15 text-xs">
              {enrichedStaff.map((member) => {
                const isCurrent = member.id === activeUser?.id;
                return (
                  <tr key={member.id} className="hover:bg-[#F2F0E9]/70">
                    <td className="py-3 px-4 font-mono-num font-bold">{member.id}</td>
                    <td className="py-3 px-4 font-semibold">
                      {member.name}
                      {isCurrent && (
                        <span className="ml-2 font-mono-num text-[9px] bg-[#FF5A1F] text-white px-1.5 py-0.5">
                          ACTIVE SESSION
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-mono-num text-[10px] px-2 py-0.5 font-bold ${
                          member.role === 'ADMIN'
                            ? 'bg-[#191919] text-[#F2F0E9]'
                            : 'border border-[#191919]'
                        }`}
                      >
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[11px] text-[#96958E]">
                      {member.shift}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-[11px]">{member.phone}</td>
                    <td className="py-3 px-4 font-mono-num text-right">{member.txnCount}</td>
                    <td className="py-3 px-4 font-mono-num font-bold text-right">
                      {formatPKR(member.volume)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() =>
                          updateStaff(member.id, {
                            status: member.status === 'ACTIVE' ? 'OFF-DUTY' : 'ACTIVE',
                          })
                        }
                        className={`font-mono-num text-[10px] px-2 py-0.5 font-semibold cursor-pointer ${
                          member.status === 'ACTIVE'
                            ? 'bg-[#191919] text-white'
                            : 'bg-[#EAE7DE] text-[#96958E]'
                        }`}
                      >
                        {member.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isCurrent && member.status === 'ACTIVE' && (
                        <button
                          onClick={() => setActiveUserId(member.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#191919] bg-white hover:bg-[#191919] hover:text-white font-mono-num text-[10px] cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          SWITCH TO
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#191919]/70 flex items-center justify-center p-4">
          <div className="bg-[#F2F0E9] border border-[#191919] w-full max-w-md">
            <div className="px-5 py-3 bg-[#191919] text-[#F2F0E9] flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold tracking-widest uppercase">
                ADD STAFF OPERATOR
              </span>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#96958E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                  FULL NAME *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white border border-[#191919] px-3 py-2 text-xs focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    ROLE
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                  >
                    <option value="CASHIER">CASHIER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                    PHONE *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono-num text-[10px] uppercase text-[#96958E] mb-1">
                  SHIFT SCHEDULE
                </label>
                <input
                  type="text"
                  value={form.shift}
                  onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  className="w-full bg-white border border-[#191919] px-3 py-2 font-mono-num text-xs focus:outline-none"
                />
              </div>
              <div className="pt-3 border-t border-[#191919] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-[#191919] bg-white font-mono-num text-xs uppercase cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#FF5A1F] text-white font-mono-num text-xs font-bold uppercase cursor-pointer"
                >
                  CREATE OPERATOR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
