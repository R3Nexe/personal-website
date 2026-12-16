import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, X } from "lucide-react";
import schemaSql from "../../../supabase/schema.sql?raw";

// Native dialogs keep focus and Escape on the topmost panel, including setup over an editor.
export function AdminDialog({ children, labelledBy, onClose, drawer = false, wide = false }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`overflow-hidden bg-transparent p-0 text-white backdrop:bg-black/75 ${
        drawer
          ? "my-0 mr-0 ml-auto h-dvh max-h-dvh w-full max-w-2xl"
          : `m-auto max-h-[90dvh] w-[calc(100%-2rem)] ${wide ? "max-w-3xl" : "max-w-md"}`
      }`}
    >
      <motion.div
        initial={reduced ? false : drawer ? { x: "100%" } : { opacity: 0, y: 8 }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.22, ease: [0.23, 1, 0.32, 1] }}
        className={`flex flex-col border border-white/15 bg-[#0c0c10] ${
          drawer ? "h-full" : "max-h-[90dvh] overflow-y-auto overscroll-contain"
        }`}
      >
        {children}
      </motion.div>
    </dialog>
  );
}

function SetupGuide({ onClose }) {
  const [copyStatus, setCopyStatus] = useState("");

  async function copySql() {
    try {
      await navigator.clipboard.writeText(schemaSql);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select and copy the SQL below manually.");
    }
  }

  return (
    <AdminDialog labelledBy="setup-title" onClose={onClose} wide>
      <header className="sticky top-0 flex items-center justify-between gap-3 border-b border-white/10 bg-[#0c0c10] px-5 py-4 sm:px-7">
        <h2 id="setup-title" className="font-head text-base font-semibold sm:text-lg">SQL &amp; Supabase Setup Guide</h2>
        <button onClick={onClose} aria-label="Close setup guide" className="p-2 hover:text-bright-purple">
          <X size={20} />
        </button>
      </header>
      <ol className="list-decimal space-y-7 py-6 pr-5 pl-10 text-sm leading-relaxed text-white/75 marker:font-mono marker:text-bright-purple sm:pr-7 sm:pl-12">
        <li className="pl-1">
          <h3 className="mb-2 text-base font-semibold text-white">Connect your project</h3>
          Add the project URL and public anon key to <code>.env</code> in the project root.
          Restart Vite or redeploy after changing these values. Keep service role keys out of the browser.
          <pre className="mt-3 overflow-x-auto border border-white/10 bg-black p-3 font-mono text-xs text-white" tabIndex={0}>
            VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co{"\n"}VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
          </pre>
        </li>
        <li className="pl-1">
          <h3 className="mb-2 text-base font-semibold text-white">Run the database migration</h3>
          Open the SQL Editor in your Supabase project, paste <code>supabase/schema.sql</code> into a new query and run it.
          This sets up the tables, storage buckets and access policies.
          <div className="my-3 flex flex-wrap items-center gap-3">
            <button onClick={copySql} className="flex items-center gap-2 bg-bright-purple px-4 py-2 font-semibold text-black hover:bg-[#b697ff]">
              {copyStatus === "Copied" ? <Check size={16} /> : <Copy size={16} />} Copy SQL
            </button>
            <span role="status">{copyStatus}</span>
          </div>
          <pre tabIndex={0} aria-label="SQL migration" className="max-h-60 overflow-auto border border-white/10 bg-black p-4 font-mono text-xs leading-relaxed text-white">
            <code>{schemaSql}</code>
          </pre>
        </li>
        <li className="pl-1">
          <h3 className="mb-2 text-base font-semibold text-white">Create the admin account</h3>
          In Supabase, open Authentication → Users and create your admin user.
          Disable public Email Sign-ups in Authentication settings. The supplied policies allow
          every authenticated user to modify content and storage, so review existing accounts
          and disable any other public sign-up methods before going live.
        </li>
      </ol>
    </AdminDialog>
  );
}

export default function SetupGuideModal({ isOpen, onClose }) {
  return isOpen ? <SetupGuide onClose={onClose} /> : null;
}
