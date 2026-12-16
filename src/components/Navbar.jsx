import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Projects", path: "/projects" },
  { name: "Tools", path: "/tools" },
  { name: "Uses", path: "/uses" },
  { name: "Gallery", path: "/gallery" },
];

export const Navbar = () => {
  const { pathname } = useLocation();
  const [openPath, setOpenPath] = useState(null);
  const isOpen = openPath === pathname;
  const reduceMotion = useReducedMotion();
  const panelRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);

  // While the mobile menu is open, treat it as a real modal: lock body scroll,
  // move focus into the panel, trap Tab within it, close on Escape, and return
  // focus to the hamburger on close.
  useEffect(() => {
    if (!isOpen) return;

    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenPath(null);
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = panelRef.current?.querySelectorAll(
        'a[href], button:not([disabled])'
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      menuButton?.focus();
    };
  }, [isOpen]);

  // Admin Console renders its own navigation shell.
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const linkClasses = (path) =>
    `cursor-target relative inline-flex items-center active:scale-[0.97] transition-[color,transform] duration-200 ease-out hover:text-bright-purple ${
      pathname === path
        ? "text-bright-purple font-bold"
        : "text-neutral-300 font-medium hover:font-bold"
    }`;

  return (
    <nav
      aria-label="Primary"
      className="fixed top-0 left-0 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))]"
    >
      {/* Desktop navigation bar */}
      <div className="w-fit mx-auto hidden md:flex justify-center items-center border px-5 py-2.5 border-white/25 bg-black/55 rounded-full backdrop-blur-xl">
        <ul className="flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.path;
            return (
              <li key={link.name} className="uppercase font-sub-head">
                  <Link
                    to={link.path}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm tracking-[0.06em] ${linkClasses(link.path)}`}
                  >
                    <span
                      data-label={link.name}
                      className="inline-grid place-items-center after:content-[attr(data-label)] after:col-start-1 after:row-start-1 after:font-bold after:invisible after:pointer-events-none"
                    >
                      <span className="col-start-1 row-start-1">{link.name}</span>
                    </span>
                    {isActive && (
                    <motion.span
                      layoutId={reduceMotion ? undefined : "nav-active-dot"}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-bright-purple shadow-[0_0_8px_rgba(154,112,245,0.8)]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Mobile menu button */}
      <div className="md:hidden flex justify-end px-4 py-3">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label="Open menu"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          className="cursor-target p-2 backdrop-blur-3xl rounded-full active:scale-[0.97] transition-transform duration-150 ease-out"
          onClick={() => setOpenPath(pathname)}
        >
          <Menu className="size-9" />
        </button>
      </div>

      {/* Mobile menu — full-screen modal takeover */}
      {isOpen && (
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed md:hidden inset-0 h-full w-full bg-black/60 backdrop-blur-2xl z-40 p-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] flex flex-col"
        >
          <div className="flex flex-row justify-end w-full">
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close menu"
              className="cursor-target p-2 active:scale-[0.97] transition-transform duration-150 ease-out"
              onClick={() => setOpenPath(null)}
            >
              <X className="size-10" />
            </button>
          </div>
          <div className="flex flex-1 flex-col w-full overflow-y-auto min-h-0">
            <ul className="flex flex-col w-full gap-4 [@media(min-height:601px)]:my-auto [@media(max-height:600px)]:py-4">
              {NAV_LINKS.map((link) => (
                <li
                  key={link.name}
                  className="uppercase font-sub-head text-5xl sm:text-7xl [@media(max-height:600px)]:text-4xl"
                >
                  <Link
                    to={link.path}
                    aria-current={pathname === link.path ? "page" : undefined}
                    className={linkClasses(link.path)}
                    onClick={() => setOpenPath(null)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </nav>
  );
};
