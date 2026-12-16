import React, { Suspense, lazy, useEffect, useState } from "react";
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
import GradualBlur from "./components/GradualBlur";
import CosmicCanvas from "./components/CosmicCanvas";
import Footer from "./components/Footer";
import RulerScrollbar from "./components/RulerScrollbar";
import BlackHoleTransition from "./components/BlackHoleTransition";
import ToastViewport from "./components/ToastViewport";
import SiteReadyContext from "./context/SiteReadyContext";
import { ToastProvider } from "./context/ToastContext";

import { setupGlobalErrorHandling } from "./lib/errorLogger";

// Pages (route-level code splitting: each page ships in its own chunk)
const Home = lazy(() => import("./pages/Home"));
const Projects = lazy(() => import("./pages/Projects"));
const Tools = lazy(() => import("./pages/Tools"));
const Uses = lazy(() => import("./pages/Uses"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Admin = lazy(() => import("./pages/Admin"));

// Site-wide scroll edge: content dissolves into the void at the bottom of the
// viewport as it scrolls past — the Event Horizon read applied to scrolling
// itself. Yields on /gallery (bottom-fixed filter bar) and /admin.
const ScrollEdgeBlur = ({ isLoading }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/crm");
  if (isLoading || isAdminRoute || pathname === "/gallery") return null;
  return (
    <GradualBlur
      target="page"
      position="bottom"
      height="6.5rem"
      strength={2}
      divCount={6}
      curve="bezier"
      exponential
      opacity={1}
      style={{ zIndex: 20 }}
    />
  );
};

const AppShell = ({ isLoading, setIsLoading }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/crm");
  const isHomeRoute = pathname === "/";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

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
      {!isAdminRoute && !isHomeRoute && <CosmicCanvas showSingularity={true} />}

      <main>
        {!isAdminRoute && <Navbar />}
        <Suspense fallback={<div className="min-h-screen w-full bg-black" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/uses" element={<Uses />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/crm" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
        {!isAdminRoute && <Footer />}
      </main>

      <ScrollEdgeBlur isLoading={isLoading} />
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
