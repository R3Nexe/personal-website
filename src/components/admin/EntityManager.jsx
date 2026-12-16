import { useEffect, useId, useState } from "react";
import {
  ArrowUpRight, ImagePlus, LoaderCircle, Pencil, RefreshCw, Search, Trash2, X,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { publicUrl } from "../../lib/assets";
import { getPublicUrl } from "../../lib/imageFetch";
import {
  createRecord, deleteRecord, deleteStorageFile, fetchGallery, fetchProjects,
  fetchTechStack, fetchTools, fetchUses, updateRecord,
} from "../../lib/dataService";
import MediaUploader, { MediaPreview } from "./MediaUploader";
import { AdminDialog } from "./SetupGuideModal";

const title = { key: "title", label: "Title", required: true };
const description = { key: "description", label: "Description", kind: "textarea" };
const requiredDescription = { ...description, required: true };
const categories = (options) => ({ key: "categories", label: "Categories", kind: "chips", options });
const status = (options) => ({ key: "status", label: "Status", kind: "select", options });
const featured = { key: "featured", label: "Featured", kind: "toggle" };
const order = { key: "sort_order", label: "Sort order", kind: "number" };

const entities = {
  projects: {
    label: "Projects", singular: "Project", fetch: fetchProjects,
    media: { key: "image_url", label: "Project image", folder: "projects" },
    fields: [
      title, requiredDescription,
      categories(["Web", "Machine Learning", "Computer Vision", "AI", "Space", "Systems"]),
      { key: "git_link", label: "Git repository", kind: "url" },
      { key: "live_link", label: "Live URL", kind: "url" },
      { key: "tech_stack", label: "Tech stack", kind: "chips" },
      status(["Shipped", "In Progress", "Research", "Archived"]),
      { key: "year", label: "Year" },
      { key: "metrics", label: "Metrics" },
      { key: "architecture", label: "Architecture", kind: "textarea" },
      featured, order,
    ],
  },
  uses: {
    label: "Uses", singular: "Use", fetch: fetchUses,
    media: { key: "img", label: "Image", folder: "photos/edc" },
    fields: [
      title, requiredDescription,
      categories(["Hardware", "Software", "Development", "EveryDay Carry", "Productivity", "Gaming", "Art", "Security"]),
      { key: "specs", label: "Specs" },
      { key: "link", label: "Link", kind: "url" },
      featured, order,
    ],
  },
  tools: {
    label: "Tools", singular: "Tool", fetch: fetchTools,
    media: { key: "icon", label: "Tool icon", folder: "tools" },
    fields: [
      title, requiredDescription,
      categories(["AI / ML", "CLI", "Web Utility", "Automation", "Space", "DevTools"]),
      { key: "url", label: "URL", kind: "url" },
      { key: "repo_link", label: "Repository URL", kind: "url" },
      status(["Live", "Beta", "Experiment", "CLI"]),
      featured, order,
    ],
  },
  gallery: {
    label: "Gallery", singular: "Gallery Item", fetch: fetchGallery,
    media: { key: "img", label: "Image", folder: "sketches", bucket: "gallery", required: true },
    fields: [title, description, categories(["Photos", "Sketches", "3D Renders"]), order],
  },
  techstack: {
    label: "Tech Stack", singular: "Tech Stack Item", fetch: fetchTechStack,
    media: { key: "icon", label: "Icon", folder: "icons", required: true },
    fields: [
      { key: "name", label: "Name", required: true }, description,
      { key: "type", label: "Type", kind: "select", required: true, options: ["language", "library", "framework", "software"] },
      order,
    ],
  },
};

const inputStyle = "w-full min-w-0 border border-white/20 bg-black px-3 py-2.5 text-base text-white placeholder:text-white/45 focus:border-bright-purple sm:text-sm";
const primary = "inline-flex shrink-0 items-center justify-center gap-2 bg-bright-purple px-4 py-2.5 font-mono text-sm font-semibold text-black enabled:hover:bg-[#b697ff] disabled:opacity-60";
const secondary = "inline-flex items-center justify-center gap-2 border border-white/20 px-3 py-2.5 text-sm hover:border-bright-purple disabled:opacity-60";
const pill = "max-w-full border border-white/15 px-2 py-1 text-xs break-words text-white/75";

function previewUrl(media, value) {
  const val = value?.trim();
  if (!val) return null;
  if (/^https?:\/\//i.test(val) || val.startsWith("/")) return val;
  return media.bucket === "gallery" ? getPublicUrl(val) : publicUrl(val);
}

function tags(row) {
  return row.type ? [row.type] : row.categories ?? [];
}

function initialValues(config, row) {
  const values = {};
  for (const { key, kind, options } of [...config.fields, config.media]) {
    let fallback = "";
    if (kind === "chips") fallback = [];
    if (kind === "toggle") fallback = false;
    if (kind === "number") fallback = 0;
    if (kind === "select") fallback = options[0];
    values[key] = row?.[key] ?? fallback;
  }
  return values;
}

function buildPayload(values, row) {
  const payload = {};
  for (const [key, raw] of Object.entries(values)) {
    let value = typeof raw === "string" ? raw.trim() : raw;
    if (key === "sort_order") value = Number(value);
    // All description columns are NOT NULL, including the two optional descriptions.
    if (value === "" && key !== "description") {
      if (!row?.[key]) continue;
      value = null;
    }
    payload[key] = value;
  }
  return payload;
}

function ChipInput({ field, value, onChange }) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const presets = field.options ?? [];

  function commit() {
    const additions = draft.split(",").map((part) => part.trim()).filter(Boolean);
    if (additions.length) onChange([...new Set([...value, ...additions])]);
    setDraft("");
  }

  function toggle(chip) {
    onChange(value.includes(chip) ? value.filter((item) => item !== chip) : [...value, chip]);
  }

  return (
    <div className="space-y-2 sm:col-span-2">
      <label htmlFor={id} className="block text-sm font-medium">{field.label}</label>
      <div className="flex flex-wrap gap-1.5">
        {[...new Set([...presets, ...value])].map((chip) => (
          <button
            type="button"
            key={chip}
            aria-pressed={value.includes(chip)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => toggle(chip)}
            className={`${pill} inline-flex items-center gap-1 hover:border-bright-purple aria-pressed:border-bright-purple/70 aria-pressed:bg-bright-purple/15 aria-pressed:text-white`}
          >
            {chip}{value.includes(chip) && <X size={13} />}
          </button>
        ))}
      </div>
      <input
        id={id}
        className={inputStyle}
        placeholder="Add tags with Enter or a comma"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (!event.nativeEvent.isComposing && (event.key === "Enter" || event.key === ",")) {
            event.preventDefault();
            commit();
          }
        }}
      />
    </div>
  );
}

function EditorField({ field, value, onChange }) {
  const { label, kind, required, options } = field;
  if (kind === "chips") return <ChipInput field={field} value={value} onChange={onChange} />;
  if (kind === "toggle") {
    return (
      <label className="flex cursor-pointer items-center gap-3 self-end py-2.5 text-sm font-medium">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="inline-flex w-10 items-center rounded-full bg-white/30 p-1 after:size-3.5 after:rounded-full after:bg-black peer-checked:justify-end peer-checked:bg-bright-purple peer-focus-visible:outline-2 peer-focus-visible:outline-bright-purple" />
        {label}
      </label>
    );
  }

  const props = { value, required, className: inputStyle, onChange: (event) => onChange(event.target.value) };
  return (
    <label className={`block min-w-0 text-sm font-medium ${kind === "textarea" || (required && !kind) ? "sm:col-span-2" : ""}`}>
      <span className="mb-2 block">{label}{required && " *"}</span>
      {kind === "textarea" ? (
        <textarea {...props} rows={4} />
      ) : kind === "select" ? (
        <select {...props}>
          {[...new Set([...options, value])].map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : kind === "url" ? (
        <input {...props} type="url" pattern="[Hh][Tt][Tt][Pp][Ss]?://.+" placeholder="https://" title="Enter an HTTP or HTTPS URL" />
      ) : (
        <input {...props} type={kind || "text"} />
      )}
    </label>
  );
}

function Editor({ entityType, config, row, onClose, onSaved, onOpenSetup }) {
  const { toast } = useToast();
  const { fields, media, singular } = config;
  const [values, setValues] = useState(() => initialValues(config, row));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const busy = saving || uploading;

  function change(key, value) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const missing = [...fields, media].find((field) => field.required && !values[field.key].trim());
    if (missing) {
      setError({ message: `${missing.label} is required.` });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = buildPayload(values, row);
      if (row) await updateRecord(entityType, row.id, payload);
      else await createRecord(entityType, payload);
      toast.success(`${singular} ${row ? "updated" : "created"}.`);
      onSaved();
    } catch (err) {
      setError(err);
      toast.error(err.message || "Could not save the record.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminDialog drawer labelledBy="editor-title" onClose={() => { if (!busy) onClose(); }}>
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
        <h2 id="editor-title" className="font-head text-lg font-semibold">{row ? "Edit" : "New"} {singular}</h2>
        <button disabled={busy} onClick={onClose} aria-label="Close editor" className="p-2 hover:text-bright-purple"><X size={20} /></button>
      </header>
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={save}>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
          <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <EditorField
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={(value) => change(field.key, value)}
              />
            ))}
            <div className="min-w-0 sm:col-span-2">
              <MediaUploader
                bucket={media.bucket ?? "assets"}
                folder={media.folder}
                label={media.label}
                required={media.required}
                value={values[media.key]}
                onChange={(path) => change(media.key, path)}
                resolvePreview={(path) => previewUrl(media, path)}
                onUploadingChange={setUploading}
              />
            </div>
          </fieldset>
        </div>
        <footer className="border-t border-white/10 p-5 sm:px-7">
          {error && (
            <div role="alert" className="mb-4 max-h-[25dvh] overflow-auto border border-red-300/25 p-3 text-sm break-words text-red-200">
              <p>{error.message || "Could not save the record. Try again."}</p>
              {error.isSchemaMismatch && (
                <button type="button" className="mt-2 underline" onClick={onOpenSetup}>Open SQL Setup Guide</button>
              )}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" disabled={busy} onClick={onClose} className={secondary}>Cancel</button>
            <button disabled={busy} className={primary}>
              {saving && <LoaderCircle size={16} className="motion-safe:animate-spin" />}
              {saving ? "Saving…" : row ? "Save changes" : "Create"}
            </button>
          </div>
        </footer>
      </form>
    </AdminDialog>
  );
}

function DeleteConfirmation({ entityType, config, row, onClose, onDeleted }) {
  const { toast } = useToast();
  const [removeImage, setRemoveImage] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const path = row[config.media.key]?.trim();
  const storagePath = path && !/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(path);

  async function confirm() {
    if (deleting) return;
    setDeleting(true);
    setError("");
    try {
      await deleteRecord(entityType, row.id);
    } catch (err) {
      const message = err.message || "Could not delete this record.";
      setError(message);
      toast.error(message);
      setDeleting(false);
      return;
    }

    if (storagePath && removeImage) {
      try {
        await deleteStorageFile(config.media.bucket ?? "assets", path);
      } catch (err) {
        toast.error(`Record deleted, but the image remains in storage. ${err.message || path}`);
        onDeleted();
        return;
      }
    }
    toast.success(`${config.singular} deleted.`);
    onDeleted();
  }

  return (
    <AdminDialog labelledBy="delete-title" onClose={() => { if (!deleting) onClose(); }}>
      <div className="space-y-5 p-6">
        <h2 id="delete-title" className="font-head text-lg">Delete {config.singular}?</h2>
        <p className="break-words text-white/75">
          This permanently removes <strong className="text-white">{row.title ?? row.name}</strong> from the portfolio.
        </p>
        {storagePath && (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 accent-bright-purple"
              disabled={deleting}
              checked={removeImage}
              onChange={(event) => setRemoveImage(event.target.checked)}
            />
            <span>
              Also delete image from Supabase Storage
              <span className="mt-1 block font-mono text-xs break-all text-white/60">{path}</span>
            </span>
          </label>
        )}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <div className="flex justify-end gap-3">
          <button disabled={deleting} className={secondary} onClick={onClose}>Cancel</button>
          <button disabled={deleting} onClick={confirm} className="bg-red-300 px-4 text-sm font-semibold text-black hover:bg-red-200">
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </AdminDialog>
  );
}

function RecordItem({ config, row, onEdit, onDelete }) {
  const { media } = config;
  const gallery = media.bucket === "gallery";
  const name = row.title ?? row.name;
  const link = [row.live_link, row.git_link, row.link, row.url, row.repo_link]
    .find((url) => /^https?:\/\//i.test(url));
  return (
    <li className={gallery
      ? "flex min-w-0 flex-col border border-white/15 bg-[#0c0c10]"
      : "flex flex-wrap items-center gap-4 border-b border-white/10 py-4 hover:bg-white/[.025] sm:flex-nowrap sm:px-3"
    }>
      <MediaPreview
        src={previewUrl(media, row[media.key])}
        className={gallery
          ? "aspect-[4/3] w-full object-cover"
          : `size-14 shrink-0 border border-white/10 ${media.key === "icon" ? "object-contain p-2" : "object-cover"}`
        }
      />
      <div className={gallery ? "flex-1 p-4" : "min-w-0 flex-1"}>
        <h2 className="font-semibold break-words">{name}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 empty:hidden">
          {tags(row).map((tag) => <span key={tag} className={pill}>{tag}</span>)}
          {row.status && <span className="px-1 font-mono text-xs text-white/75">{row.status}</span>}
          {row.featured && <span className="bg-bright-purple/15 px-2 py-1 text-xs text-[#cbb6ff]">Featured</span>}
        </div>
      </div>
      <div className={`flex shrink-0 items-center justify-end gap-1 text-sm text-white/70 ${
        gallery ? "border-t border-white/10 px-2 py-1" : "max-sm:w-full"
      }`}>
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name}`} className="p-2.5 hover:text-bright-purple">
            <ArrowUpRight size={18} />
          </a>
        )}
        <button type="button" onClick={onEdit} className="flex items-center gap-2 p-2.5 hover:text-white" aria-label={`Edit ${name}`}>
          <Pencil size={15} /> Edit
        </button>
        <button type="button" onClick={onDelete} className="flex items-center gap-2 p-2.5 hover:text-red-300" aria-label={`Delete ${name}`}>
          <Trash2 size={15} /> Delete
        </button>
      </div>
    </li>
  );
}

export default function EntityManager({
  entityType, initialCreate, onConsumedInitialCreate, onDataChanged, onOpenSetup,
}) {
  const config = entities[entityType];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [dialog, setDialog] = useState(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    config.fetch()
      .then((result) => {
        if (!active) return;
        setTableMissing(Boolean(result.tableMissing));
        setRows(result.items ?? result);
      })
      .catch((err) => {
        if (active) setLoadError(err.message || "Unable to load records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [config, revision]);

  useEffect(() => {
    if (!initialCreate || loading) return;
    if (!tableMissing && !loadError) setDialog({ mode: "edit", row: null });
    onConsumedInitialCreate();
  }, [initialCreate, loading, tableMissing, loadError, onConsumedInitialCreate]);

  function refresh() {
    setRevision((value) => value + 1);
    onDataChanged();
  }

  function finishMutation() {
    setDialog(null);
    setFilter("");
    setQuery("");
    refresh();
  }

  const filterField = config.fields.find(({ key }) => key === "categories" || key === "type");
  const options = new Set([...filterField.options, ...rows.flatMap(tags)]);
  const search = query.trim().toLowerCase();
  const results = rows.filter((row) => {
    if (filter && !tags(row).includes(filter)) return false;
    return !search || config.fields.some(({ key }) => String(row[key] ?? "").toLowerCase().includes(search));
  });
  const unavailable = tableMissing || Boolean(loadError);

  return (
    <>
      <header className="mb-7">
        <p className="font-mono text-xs tracking-wider text-bright-purple">EVENT HORIZON CMS // COLLECTIONS</p>
        <h1 className="mt-3 font-head text-2xl font-semibold sm:text-4xl">{config.label}</h1>
      </header>
      <div className="mb-5 flex flex-wrap gap-3">
        <label className="relative min-w-0 flex-1 basis-full sm:basis-52">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-white/60" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${config.label}`}
            aria-label={`Search ${config.label}`}
            className={`${inputStyle} h-full pl-10`}
          />
        </label>
        <select
          className={`${inputStyle} basis-full sm:basis-44`}
          aria-label={filterField.label}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">{filterField.key === "type" ? "All types" : "All categories"}</option>
          {Array.from(options, (option) => <option key={option}>{option}</option>)}
        </select>
        <button type="button" title="Refresh" aria-label="Refresh" className={`${secondary} max-sm:w-11`} onClick={refresh} disabled={loading}>
          <RefreshCw size={17} className={loading ? "motion-safe:animate-spin" : ""} />
        </button>
        <button
          type="button"
          className={`${primary} max-sm:flex-1 max-sm:px-2 max-sm:text-xs`}
          disabled={unavailable || loading}
          onClick={() => setDialog({ mode: "edit", row: null })}
        >
          [ + New {config.singular} ]
        </button>
      </div>

      {loading ? (
        <p role="status" className="py-12 text-center font-mono text-sm text-white/65">Loading {config.label}…</p>
      ) : unavailable ? (
        <div className="space-y-4 border border-amber-200/25 bg-amber-200/5 p-6" role="alert">
          <h2 className="font-head text-lg">{tableMissing ? "Tools table missing" : "Collection unavailable"}</h2>
          <p className="text-white/75">
            {loadError || "Run supabase/schema.sql in the Supabase SQL Editor to create the tools table, then refresh this collection."}
          </p>
          <button className={secondary} onClick={onOpenSetup}>[ Open SQL Setup Guide ]</button>
        </div>
      ) : !results.length ? (
        <div className="flex flex-col items-center gap-4 border border-dashed border-white/15 px-4 py-14 text-center text-white/70">
          {rows.length ? (
            <>
              <p>No matching records.</p>
              <button className={secondary} onClick={() => { setQuery(""); setFilter(""); }}>Clear filters</button>
            </>
          ) : (
            <>
              {entityType === "gallery" && <ImagePlus size={28} />}
              <p>This collection is empty. Choose “New {config.singular}” to add the first entry.</p>
            </>
          )}
        </div>
      ) : (
        <ul className={entityType === "gallery" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "border-t border-white/10"}>
          {results.map((row) => (
            <RecordItem
              key={row.id}
              config={config}
              row={row}
              onEdit={() => setDialog({ mode: "edit", row })}
              onDelete={() => setDialog({ mode: "delete", row })}
            />
          ))}
        </ul>
      )}

      {dialog?.mode === "edit" && (
        <Editor
          entityType={entityType}
          config={config}
          row={dialog.row}
          onClose={() => setDialog(null)}
          onSaved={finishMutation}
          onOpenSetup={onOpenSetup}
        />
      )}
      {dialog?.mode === "delete" && (
        <DeleteConfirmation
          entityType={entityType}
          config={config}
          row={dialog.row}
          onClose={() => setDialog(null)}
          onDeleted={finishMutation}
        />
      )}
    </>
  );
}
