import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutGrid,
  Terminal,
  Boxes,
  ReceiptText,
  Package,
  Users,
  UserCog,
  TrendingUp,
  RotateCcw,
  Menu,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { num: '01', label: 'OVERVIEW', path: '/', icon: LayoutGrid, adminOnly: false },
  { num: '02', label: 'TERMINAL', path: '/pos', icon: Terminal, adminOnly: false },
  { num: '03', label: 'INVENTORY', path: '/inventory', icon: Boxes, adminOnly: false },
  { num: '04', label: 'SALES', path: '/sales', icon: ReceiptText, adminOnly: false },
  { num: '05', label: 'CATALOGUE', path: '/products', icon: Package, adminOnly: true },
  { num: '06', label: 'CUSTOMERS', path: '/customers', icon: Users, adminOnly: false },
  { num: '07', label: 'STAFF', path: '/staff', icon: UserCog, adminOnly: true },
  { num: '08', label: 'ANALYTICS', path: '/analytics', icon: TrendingUp, adminOnly: true },
];

export default function Layout() {
  const {
    activeUser,
    isAdmin,
    staff,
    setActiveUserId,
    storeOpen,
    setStoreOpen,
    resetDemo,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const railContent = (
    <div className="flex flex-col h-full bg-[#191919] text-[#F2F0E9] border-r border-[#191919] select-none">
      {/* Brand Wordmark */}
      <div className="px-5 py-5 border-b border-[#F2F0E9]/15">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#FF5A1F] inline-block" />
              <span className="font-display font-bold text-xl tracking-[-0.03em] leading-none text-[#F2F0E9]">
                HS RETAIL
              </span>
            </div>
            <div className="font-mono-num text-[9px] tracking-[0.2em] text-[#96958E] mt-2 uppercase">
              BY HS WEB STUDIO
            </div>
          </div>
          <span className="font-mono-num text-[9px] border border-[#F2F0E9]/30 text-[#96958E] px-1.5 py-0.5 font-semibold">
            POS.01
          </span>
        </div>
      </div>

      {/* Numbered Navigation Rail */}
      <nav className="flex-1 overflow-y-auto py-1" aria-label="Primary Navigation">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center justify-between px-5 py-3.5 border-b border-[#F2F0E9]/10 transition-colors ${
                  isActive
                    ? 'bg-[#F2F0E9] text-[#191919]'
                    : 'text-[#F2F0E9]/85 hover:bg-[#242424] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#FF5A1F]" />
                  )}
                  <div className="flex items-baseline gap-3.5">
                    <span
                      className={`font-mono-num text-sm font-bold tracking-tight ${
                        isActive ? 'text-[#FF5A1F]' : 'text-[#96958E] group-hover:text-[#FF5A1F]'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span className="font-display text-xs font-bold tracking-[0.1em]">
                      {item.label}
                    </span>
                  </div>
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-[#191919]' : 'text-[#96958E] group-hover:text-[#F2F0E9]'
                    }`}
                    strokeWidth={1.75}
                  />
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Store Status & User Info */}
      <div className="border-t border-[#F2F0E9]/20 bg-[#141414]">
        {/* Store Status Row */}
        <div className="px-5 py-3 border-b border-[#F2F0E9]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 ${
                storeOpen ? 'bg-[#FF5A1F]' : 'bg-[#96958E]'
              }`}
            />
            <span className="font-mono-num text-[10px] font-bold tracking-widest uppercase text-[#F2F0E9]">
              STORE: {storeOpen ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
          {isAdmin && (
            <button
              onClick={() => setStoreOpen(!storeOpen)}
              className="font-mono-num text-[9px] underline text-[#96958E] hover:text-[#FF5A1F] cursor-pointer uppercase"
            >
              {storeOpen ? 'CLOSE' : 'OPEN'}
            </button>
          )}
        </div>

        {/* Active Operator */}
        <div className="px-5 py-3.5 relative">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono-num text-[9px] text-[#96958E] tracking-widest uppercase">
              OPERATOR
            </span>
            <span
              className={`font-mono-num text-[9px] px-1.5 py-0.5 font-bold tracking-wider ${
                isAdmin
                  ? 'bg-[#FF5A1F] text-white'
                  : 'border border-[#F2F0E9]/30 text-[#F2F0E9]'
              }`}
            >
              {activeUser?.role}
            </span>
          </div>
          <div className="font-display text-xs font-bold truncate text-[#F2F0E9]">
            {activeUser?.name}
          </div>
          <div className="font-mono-num text-[10px] text-[#96958E] mt-0.5">
            ID: {activeUser?.id}
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            <button
              onClick={() => setShowUserSwitcher(!showUserSwitcher)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 border border-[#F2F0E9]/30 bg-transparent hover:bg-[#F2F0E9] hover:text-[#191919] font-mono-num text-[10px] font-semibold uppercase transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3" />
              SWITCH ROLE
            </button>
            <button
              onClick={() => {
                if (window.confirm('Reset all demo data to initial factory state?')) {
                  resetDemo();
                }
              }}
              title="Reset Demo Data"
              className="p-1.5 border border-[#F2F0E9]/30 bg-transparent hover:bg-[#FF5A1F] hover:text-white hover:border-[#FF5A1F] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Role Switcher Popover */}
          {showUserSwitcher && (
            <div className="absolute bottom-full left-3 right-3 mb-1 bg-white text-[#191919] border border-[#191919] z-40">
              <div className="px-3 py-1.5 bg-[#191919] text-[#F2F0E9] font-mono-num text-[9px] tracking-widest uppercase flex justify-between items-center border-b border-[#191919]">
                <span>SELECT OPERATOR</span>
                <button
                  onClick={() => setShowUserSwitcher(false)}
                  className="hover:text-[#FF5A1F] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <div className="divide-y divide-[#191919]/15">
                {staff
                  .filter((s) => s.status === 'ACTIVE')
                  .map((member) => (
                    <button
                      key={member.id}
                      onClick={() => {
                        setActiveUserId(member.id);
                        setShowUserSwitcher(false);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#F2F0E9] cursor-pointer ${
                        member.id === activeUser?.id ? 'bg-[#F2F0E9] font-bold' : ''
                      }`}
                    >
                      <div>
                        <div className="text-xs font-medium">{member.name}</div>
                        <div className="font-mono-num text-[9px] text-[#96958E]">
                          {member.id} · {member.role}
                        </div>
                      </div>
                      {member.id === activeUser?.id && (
                        <span className="w-1.5 h-1.5 bg-[#FF5A1F]" />
                      )}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Studio Signature */}
        <div className="px-5 py-2.5 border-t border-[#F2F0E9]/10 font-mono-num text-[8px] tracking-[0.18em] text-[#96958E] uppercase">
          BUILT FOR BUSINESS.
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F2F0E9] text-[#191919]">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#191919] bg-[#191919] text-[#F2F0E9] sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#FF5A1F]" />
          <span className="font-display font-bold text-base tracking-tight">HS RETAIL</span>
          <span className="ml-1 font-mono-num text-[10px] text-[#96958E]">
            // {activeUser?.role}
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 border border-[#F2F0E9]/30 text-[#F2F0E9] cursor-pointer"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-60 h-full">{railContent}</div>
          <div
            className="flex-1 bg-[#191919]/60"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Narrow Vertical Rail */}
      <aside className="hidden lg:block w-[228px] shrink-0 h-screen sticky top-0">
        {railContent}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
