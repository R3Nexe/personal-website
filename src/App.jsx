import React, { Suspense, lazy, useEffect, useLayoutEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Navbar } from "./components/Navbar";
import Loader from "./components/Loader";
import HudChrome from "./components/HudChrome";
import TargetCursor from "./components/TargetCursor";
import CosmicCanvas from "./components/CosmicCanvas";
import RulerScrollbar from "./components/RulerScrollbar";
import BlackHoleTransition from "./components/BlackHoleTransition";
import ToastViewport from "./components/ToastViewport";
import SiteReadyContext from "./context/SiteReadyContext";
import { ToastProvider } from "./context/ToastContext";

import { setupGlobalErrorHandling } from "./lib/errorLogger";

import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Tools from "./pages/Tools";
import Uses from "./pages/Uses";
import Gallery from "./pages/Gallery";
import { AsciiPageSkeleton } from "./components/AsciiSkeletons";

const Admin = lazy(() => import("./pages/Admin"));

const AppShell = ({ isLoading, setIsLoading }) => {
  const { pathname, hash } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/crm");
  const isHomeRoute = pathname === "/";

  useLayoutEffect(() => {
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // An invalid escape can still be part of a literal element ID.
    }
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  useEffect(() => {
    document.documentElement.classList.toggle("admin-native-scroll", isAdminRoute);
    document.body.classList.toggle("admin-native-scroll", isAdminRoute);
    return () => {
      document.documentElement.classList.remove("admin-native-scroll");
      document.body.classList.remove("admin-native-scroll");
    };
  }, [isAdminRoute]);

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && <Loader key="loader" setLoading={setIsLoading} />}
      </AnimatePresence>

      {!isAdminRoute && <BlackHoleTransition />}
      {!isAdminRoute && <HudChrome />}
      {!isAdminRoute && <RulerScrollbar />}
      {!isAdminRoute && (
        <TargetCursor
          targetSelector=".cursor-target"
          spinDuration={8}
          hideDefaultCursor={true}
          parallaxOn={true}
          cursorColor="rgba(234, 234, 234, 0.7)"
          cursorColorOnTarget="#9A70F5"
        />
      )}
      {!isAdminRoute && !isHomeRoute && <CosmicCanvas showSingularity={pathname !== "/gallery"} />}

      <main>
        {!isAdminRoute && <Navbar />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/uses" element={<Uses />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<AsciiPageSkeleton label="Loading Mission Control" />}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="/crm" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>

      {!isLoading && !isAdminRoute && pathname !== "/gallery" && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-16 bg-linear-to-t from-black/85 to-transparent" />
      )}
      <ToastViewport />
    </>
  );
};

const App = () => {
  const [isLoading, setIsLoading] = useState(
    () =>
      !window.location.pathname.startsWith("/admin") &&
      !window.location.pathname.startsWith("/crm")
  );

  // Setup global error handling
  useEffect(() => {
    setupGlobalErrorHandling();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SiteReadyContext.Provider value={!isLoading}>
        <ToastProvider>
          <Router>
            <AppShell isLoading={isLoading} setIsLoading={setIsLoading} />
          </Router>
        </ToastProvider>
      </SiteReadyContext.Provider>
    </MotionConfig>
  );
};

export default App;
