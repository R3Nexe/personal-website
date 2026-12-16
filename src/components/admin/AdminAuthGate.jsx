import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Database, LoaderCircle } from "lucide-react";
import { signInAdmin } from "../../lib/dataService";
import { isSupabaseConfigured } from "../../lib/supabaseClient";
import { HorizonMark } from "./AdminSidebar";

const input = "mt-2 block w-full border border-white/20 bg-black/60 px-3 py-2.5 text-base text-white focus:border-bright-purple";

export default function AdminAuthGate({ onOpenSetup }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event) {
    event.preventDefault();
    if (pending || !isSupabaseConfigured) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await signInAdmin(form.get("email").trim(), form.get("password"));
    } catch (err) {
      setError(err.message || "Unable to sign in. Check your credentials and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="relative isolate grid min-h-dvh w-full place-items-center overflow-hidden px-4 py-10">
      <div aria-hidden="true" className="absolute -z-10 flex size-[max(68vw,44rem)] rotate-[-22deg] items-center justify-center rounded-full border border-bright-purple/10">
        <div className="absolute size-4/5 rounded-full border border-dashed border-bright-purple/15" />
        <div className="absolute h-1/4 w-[175%] rounded-[100%] border border-bright-purple/30 shadow-[0_0_48px_#9a70f51a]" />
        <div className="absolute h-[28%] w-[180%] rounded-[100%] border border-bright-purple/10" />
      </div>
      <div className="w-full max-w-md border border-white/15 bg-[#0c0c10]/95 p-8 shadow-2xl max-sm:px-5">
        <HorizonMark className="mx-auto mb-5 size-20 text-bright-purple" />
        <h1 className="text-center font-head text-base font-semibold tracking-wide sm:text-xl">
          MISSION CONTROL <span className="text-bright-purple">// AUTH</span>
        </h1>
        {!isSupabaseConfigured && (
          <p role="alert" className="mt-5 border border-amber-300/30 bg-amber-300/5 p-3 text-sm break-words text-amber-200">
            Supabase is disconnected. Set <code>VITE_SUPABASE_URL</code> and{" "}
            <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> and restart the app.
          </p>
        )}
        <form className="mt-7 space-y-5 text-sm text-white/80" onSubmit={signIn}>
          <label className="block">
            Email
            <input name="email" type="email" autoComplete="username" required className={input} />
          </label>
          <label className="block">
            Password
            <input name="password" type="password" autoComplete="current-password" required className={input} />
          </label>
          {error && <p role="alert" className="text-red-300">{error}</p>}
          <button
            disabled={pending || !isSupabaseConfigured}
            className="flex w-full items-center justify-center gap-3 bg-bright-purple py-3 font-head text-sm font-bold text-black enabled:hover:bg-[#b697ff] disabled:opacity-55"
          >
            {pending ? <>Signing in… <LoaderCircle size={17} className="motion-safe:animate-spin" /></> : <>Sign In <ArrowRight size={17} /></>}
          </button>
        </form>
        <div className="mt-7 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-5 text-sm text-white/70">
          <Link className="flex items-center gap-1.5 hover:text-white" to="/">
            <ArrowLeft size={15} /> Back to Portfolio
          </Link>
          <button className="flex items-center gap-1.5 hover:text-white" onClick={onOpenSetup}>
            <Database size={14} /> SQL &amp; Supabase Setup Guide
          </button>
        </div>
      </div>
    </section>
  );
}
