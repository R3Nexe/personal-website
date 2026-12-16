import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight, Boxes, BriefcaseBusiness, Database, FolderGit2, Images,
  RefreshCw, Wrench,
} from "lucide-react";
import AdminAuthGate from "../components/admin/AdminAuthGate";
import AdminSidebar from "../components/admin/AdminSidebar";
import EntityManager from "../components/admin/EntityManager";
import SetupGuideModal from "../components/admin/SetupGuideModal";
import { useToast } from "../context/ToastContext";
import {
  checkSchemaHealth, getAuthSession, onAuthStateChange, signOutAdmin,
} from "../lib/dataService";
import { isSupabaseConfigured, supabaseProjectUrl } from "../lib/supabaseClient";

const collections = [
  { key: "projects", label: "Projects", icon: FolderGit2 },
  { key: "uses", label: "Uses", icon: BriefcaseBusiness },
  { key: "tools", label: "Tools", icon: Wrench },
  { key: "gallery", label: "Gallery", icon: Images },
  { key: "techstack", label: "Tech Stack", icon: Boxes },
];

function Overview({ email, health, refreshing, onRefresh, onSelect, onOpenSetup }) {
  const connected = health && Object.values(health).some((table) => table.ok);

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-white/15 pb-7">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-wider text-bright-purple">
            EVENT HORIZON CMS // AUTHENTICATED
          </p>
          <h1 className="mt-3 font-head text-2xl font-semibold sm:text-4xl">System Telemetry</h1>
          <p className="mt-3 text-sm break-all text-white/70">{email}</p>
        </div>
        <div className="flex items-center gap-4">
          <span
            title={supabaseProjectUrl}
            className={`flex items-center gap-2 font-mono text-xs ${connected ? "text-[#82FF9E]" : "text-white/70"}`}
          >
            <span className="size-2 rounded-full bg-current" />
            {connected ? "Supabase connected" : health ? "Check Supabase" : "Checking Supabase…"}
          </span>
          <button
            aria-label="Refresh counts"
            title="Refresh counts"
            onClick={onRefresh}
            disabled={refreshing}
            className="border border-white/15 p-2.5 hover:border-bright-purple"
          >
            <RefreshCw size={16} className={refreshing ? "motion-safe:animate-spin" : ""} />
          </button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy={refreshing}>
        {collections.map(({ key, label, icon: Icon }) => {
          const stats = health?.[key];
          return (
            <article key={key} className="border border-white/15 bg-[#0c0c10] p-5 hover:border-bright-purple/55">
              <h2>
                <button
                  className="flex w-full items-center gap-3 font-head text-sm font-medium hover:text-bright-purple"
                  onClick={() => onSelect(key)}
                >
                  <Icon size={20} className="text-bright-purple" /> {label}
                  <ArrowRight className="ml-auto text-white/50" size={16} />
                </button>
              </h2>
              <p className="my-6 font-mono text-5xl tracking-tight">{stats?.ok ? stats.count : "–"}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-xs">
                {stats && !stats.ok ? (
                  <button className="text-amber-200 underline underline-offset-4" title={stats.error} onClick={onOpenSetup}>
                    RUN SCHEMA.SQL
                  </button>
                ) : (
                  <span className={stats ? "text-[#82FF9E]" : "text-white/60"}>{stats ? "READY" : "CHECKING"}</span>
                )}
                <button
                  className="px-2 py-2 text-white hover:bg-bright-purple/15 hover:text-bright-purple"
                  aria-label={`New entry in ${label}`}
                  onClick={() => onSelect(key, true)}
                >
                  + New
                </button>
              </div>
            </article>
          );
        })}
        <button
          onClick={onOpenSetup}
          className="flex flex-col items-start gap-4 border border-dashed border-bright-purple/45 p-5 text-left hover:border-bright-purple hover:bg-bright-purple/5"
        >
          <Database size={22} className="text-bright-purple" />
          <span className="font-head text-sm">SQL &amp; Supabase Setup Guide</span>
          <span className="text-sm text-white/65">Configure the connection, tables, storage and admin access.</span>
          <ArrowRight size={19} className="mt-auto text-bright-purple" />
        </button>
      </div>
    </>
  );
}

function MissionControl({ email, onOpenSetup }) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [pendingCreateTab, setPendingCreateTab] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [health, setHealth] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const healthRequest = useRef(0);
  const shell = useRef(null);

  const refreshHealth = useCallback(async () => {
    const request = ++healthRequest.current;
    setRefreshing(true);
    try {
      const result = await checkSchemaHealth();
      if (request === healthRequest.current) setHealth(result);
    } catch (err) {
      toast.error(err.message || "Could not check the database.");
    } finally {
      if (request === healthRequest.current) setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  function selectTab(tab, create = false) {
    setPendingCreateTab(create ? tab : null);
    setActiveTab(tab);
    shell.current.scrollTop = 0;
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await signOutAdmin();
    } catch (err) {
      toast.error(err.message || "Could not sign out.");
      setSigningOut(false);
    }
  }

  return (
    <div ref={shell} className="flex h-dvh min-h-screen flex-col overflow-y-auto bg-black text-[#EAEAEA] supports-[height:100dvh]:min-h-dvh lg:flex-row">
      <AdminSidebar
        collections={collections}
        activeTab={activeTab}
        onSelect={selectTab}
        health={health}
        onOpenSetup={onOpenSetup}
        onSignOut={signOut}
        signingOut={signingOut}
      />
      <section className="mx-auto w-full min-w-0 max-w-7xl shrink-0 p-4 sm:p-8 lg:flex-1 lg:self-start xl:p-12">
        {activeTab === "overview" ? (
          <Overview
            email={email}
            health={health}
            refreshing={refreshing}
            onRefresh={refreshHealth}
            onSelect={selectTab}
            onOpenSetup={onOpenSetup}
          />
        ) : (
          <EntityManager
            key={activeTab}
            entityType={activeTab}
            initialCreate={pendingCreateTab === activeTab}
            onConsumedInitialCreate={() => setPendingCreateTab(null)}
            onDataChanged={refreshHealth}
            onOpenSetup={onOpenSetup}
          />
        )}
      </section>
    </div>
  );
}

export default function Admin() {
  const { toast } = useToast();
  const [session, setSession] = useState(isSupabaseConfigured ? undefined : null);
  const [showSetup, setShowSetup] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let checking = true;
    const unsubscribe = onAuthStateChange((current) => {
      checking = false;
      setSession(current);
    });
    getAuthSession()
      .then((current) => {
        if (checking) setSession(current);
      })
      .catch((err) => {
        if (!checking) return;
        setSession(null);
        toast.error(err.message || "Unable to verify your session. Sign in again.");
      });
    return () => {
      checking = false;
      unsubscribe();
    };
  }, [toast]);

  const openSetup = () => setShowSetup(true);

  return (
    <div className="bg-black font-body text-[#EAEAEA] scheme-dark has-[dialog[open]]:[&>div]:overflow-hidden [&_button:disabled]:cursor-not-allowed [&_button:enabled]:cursor-pointer">
      {session === undefined ? (
        <div role="status" className="grid min-h-dvh place-items-center font-mono text-sm text-white/70">
          Checking session…
        </div>
      ) : session ? (
        <MissionControl key={session.user.id} email={session.user.email} onOpenSetup={openSetup} />
      ) : (
        <AdminAuthGate onOpenSetup={openSetup} />
      )}
      <SetupGuideModal isOpen={showSetup} onClose={() => setShowSetup(false)} />
    </div>
  );
}
