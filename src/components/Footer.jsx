import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

const formatUtcClock = (date) =>
  date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });

const ROUTE_LINKS = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Tools", to: "/tools" },
  { label: "Uses", to: "/uses" },
  { label: "Gallery", to: "/gallery" },
];

export default function Footer() {
  const [utcTime, setUtcTime] = useState(() => formatUtcClock(new Date()));

  useEffect(() => {
    const id = setInterval(() => {
      setUtcTime(formatUtcClock(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="relative z-10 mt-20 border-t border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between">
        {/* Left: Identity & live telemetry */}
        <div className="flex flex-col gap-1.5">
          <p className="font-head text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/90">
            Nishant Kumar <span className="text-bright-purple">//</span> Event Horizon Archive
          </p>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#EAEAEA]/45">
            <span>ODISHA · INDIA</span>
            <span className="text-white/15">|</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full bg-green shadow-[0_0_6px_rgba(130,255,158,0.7)] motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span className="tabular-nums">{utcTime} UTC</span>
            </span>
          </div>
        </div>

        {/* Center: Quick routes + Resume */}
        <nav
          aria-label="Footer"
          className="static z-auto w-auto flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          {ROUTE_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="cursor-target font-sub-head text-xs uppercase tracking-[0.1em] text-[#EAEAEA]/65 hover:text-bright-purple active:scale-[0.97] transition-[color,transform] duration-200 ease-out"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="/resume/nishant_kumar.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-target font-sub-head text-xs uppercase tracking-[0.1em] text-bright-purple/85 hover:text-bright-purple active:scale-[0.97] transition-[color,transform] duration-200 ease-out"
          >
            Resume ↗
          </a>
        </nav>

        {/* Right: Socials + Discreet CRM access */}
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://github.com/R3Nexe"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-target font-mono text-[11px] uppercase tracking-[0.1em] text-[#EAEAEA]/60 hover:text-[#EAEAEA] transition-[color] duration-200 ease-out"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/nishant-kumar-b91a96325/"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-target font-mono text-[11px] uppercase tracking-[0.1em] text-[#EAEAEA]/60 hover:text-[#EAEAEA] transition-[color] duration-200 ease-out"
          >
            LinkedIn
          </a>
          <a
            href="https://www.instagram.com/notsoshaant_/"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-target font-mono text-[11px] uppercase tracking-[0.1em] text-[#EAEAEA]/60 hover:text-[#EAEAEA] transition-[color] duration-200 ease-out"
          >
            Instagram
          </a>
          <span className="text-white/15" aria-hidden="true">
            |
          </span>
          <Link
            to="/admin"
            className="cursor-target inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#EAEAEA]/45 hover:text-bright-purple active:scale-[0.97] transition-[color,transform] duration-200 ease-out"
          >
            <Lock className="size-3" aria-hidden="true" />
            <span>SYS.CRM</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
