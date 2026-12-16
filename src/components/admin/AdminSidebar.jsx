import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Database, LayoutDashboard, LogOut } from "lucide-react";

export function HorizonMark({ className }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" aria-hidden="true" className={className}>
      <circle cx="40" cy="40" r="33" opacity=".36" strokeDasharray="1 3" />
      <path d="M40 0v13m0 54v13M0 40h13m54 0h13" opacity=".65" />
      <g transform="rotate(-22 40 40)">
        <ellipse cx="40" cy="40" rx="41" ry="9" />
        <circle cx="40" cy="40" r="20" fill="black" strokeWidth="2" />
        <path d="M2 43Q40 56 78 43" stroke="#EAEAEA" strokeWidth="2" />
        <path d="M23 40a17 17 0 0 1 34 0" stroke="#EAEAEA" />
      </g>
    </svg>
  );
}

const action = "flex items-center gap-3 p-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white lg:px-4";

export default function AdminSidebar({
  collections, activeTab, onSelect, health, onOpenSetup, onSignOut, signingOut,
}) {
  const tabs = [{ key: "overview", label: "Overview", icon: LayoutDashboard }, ...collections];
  const selected = useRef(null);

  useEffect(() => {
    selected.current?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }, [activeTab]);

  return (
    <aside className="sticky top-0 z-20 flex w-full shrink-0 flex-wrap items-center justify-between border-b border-white/10 bg-[#0c0c10] lg:h-dvh lg:w-64 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex items-center gap-2 px-4 py-3 lg:gap-3 lg:border-b lg:border-white/10 lg:px-5 lg:py-7">
        <HorizonMark className="size-9 text-bright-purple lg:size-11" />
        <div>
          <p className="font-mono text-[10px] tracking-widest text-bright-purple">EVENT HORIZON</p>
          <p className="font-head text-xs font-semibold lg:text-sm">Mission Control</p>
        </div>
      </div>

      <nav aria-label="Mission Control" className="order-last flex w-full gap-1 overflow-x-auto px-3 pb-2 lg:order-none lg:flex-col lg:overflow-visible lg:py-6">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          const stats = health?.[key];
          return (
            <button
              key={key}
              ref={active ? selected : null}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(key)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium lg:gap-3 lg:border-b-0 lg:border-l-2 lg:text-base ${
                active
                  ? "border-bright-purple bg-bright-purple/10 text-bright-purple"
                  : "border-transparent text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={17} />
              {label}
              {key !== "overview" && (
                <span className="ml-auto font-mono text-xs" title={stats?.error}>
                  {stats?.ok ? stats.count : stats ? "!" : "–"}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex pr-2 lg:mt-auto lg:flex-col lg:border-t lg:border-white/10 lg:p-3">
        <Link to="/" title="View Live Site" className={action}>
          <ArrowUpRight size={18} />
          <span className="max-lg:sr-only">View Live Site ↗</span>
        </Link>
        <button type="button" onClick={onOpenSetup} title="SQL & Setup" className={action}>
          <Database size={17} />
          <span className="max-lg:sr-only">SQL &amp; Setup</span>
        </button>
        <button type="button" onClick={onSignOut} disabled={signingOut} title="Sign Out" className={action}>
          <LogOut size={17} />
          <span className="max-lg:sr-only">{signingOut ? "Signing out…" : "Sign Out"}</span>
        </button>
      </div>
    </aside>
  );
}
