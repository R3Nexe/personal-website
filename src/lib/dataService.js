import { supabase } from "./supabaseClient";

const STORAGE_BUCKETS = new Set(["gallery", "assets"]);
const dataCache = new Map();

export function getCachedData(table) {
  return dataCache.has(table) ? dataCache.get(table) : null;
}

const OPTIONAL_EXTENDED_KEYS = new Set([
  "tech_stack",
  "metrics",
  "image_url",
  "featured",
  "status",
  "year",
  "architecture",
  "specs",
  "proficiency",
  "sort_order",
]);

const handleError = (context, error) => {
  console.error(`📦 DATA SERVICE ERROR [${context}]:`, error.message);
  throw error;
};

const isMissingTableError = (error) => {
  if (!error) return false;
  const msg = String(error.message || "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
};

const isSchemaMismatchError = (error) => {
  if (!error) return false;
  const msg = String(error.message || "").toLowerCase();
  return (
    error.code === "PGRST204" ||
    error.code === "42703" ||
    (msg.includes("column") &&
      (msg.includes("does not exist") || msg.includes("could not find")))
  );
};

const enrichSchemaMismatchError = (table, error) => {
  const err = new Error(
    `Database schema for "${table}" is missing extended columns (${error.message}). Run supabase/schema.sql in your Supabase SQL Editor and retry.`
  );
  err.code = error.code;
  err.isSchemaMismatch = true;
  err.cause = error;
  return err;
};

// Normalize Supabase rows: rename `description` back to `desc`
// so existing component props don't need to change, while keeping `description`
// available for CRM forms.
const normalizeRow = (row) => {
  if (!row || typeof row !== "object") return row;
  const { description, ...rest } = row;
  const text = description ?? rest.desc ?? "";
  return { ...rest, desc: text, description: text };
};

const normalize = (rows) =>
  Array.isArray(rows) ? rows.map(normalizeRow) : [];

// Client-side stable sort so queries never fail on legacy tables lacking `sort_order`.
const sortItems = (rows) =>
  [...rows].sort((a, b) => {
    const orderDiff = (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return (a.id ?? 0) - (b.id ?? 0);
  });

const preparePayload = (payload = {}, { isCreate = false } = {}) => {
  const { id: _id, created_at: _createdAt, desc, description, ...rest } = payload;
  const cleaned = {};

  const resolvedDescription = description !== undefined ? description : desc;
  if (resolvedDescription !== undefined) {
    cleaned.description = resolvedDescription;
  }

  for (const [key, value] of Object.entries(rest)) {
    if (value === undefined) continue;

    if (OPTIONAL_EXTENDED_KEYS.has(key)) {
      if (value === "") continue;
      if (isCreate && Array.isArray(value) && value.length === 0) continue;
      if (isCreate && key === "featured" && value === false) continue;
      if (isCreate && key === "sort_order" && (value === 0 || value === null)) continue;
      if (isCreate && key === "status" && value === "Shipped") continue;
    }

    cleaned[key] = value;
  }

  return cleaned;
};

export async function fetchProjects() {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("id", { ascending: true });

  if (error) handleError("fetchProjects", error);
  const result = sortItems(normalize(data));
  dataCache.set("projects", result);
  return result;
}

export async function fetchUses() {
  const { data, error } = await supabase
    .from("uses")
    .select("*")
    .order("id", { ascending: true });

  if (error) handleError("fetchUses", error);
  const result = sortItems(normalize(data));
  dataCache.set("uses", result);
  return result;
}

export async function fetchTechStack() {
  const { data, error } = await supabase
    .from("techstack")
    .select("*")
    .order("id", { ascending: true });

  if (error) handleError("fetchTechStack", error);
  const result = sortItems(normalize(data));
  dataCache.set("techstack", result);
  return result;
}

export async function fetchGallery() {
  const { data, error } = await supabase
    .from("gallery")
    .select("*")
    .order("id", { ascending: true });

  if (error) handleError("fetchGallery", error);
  const result = sortItems(normalize(data));
  dataCache.set("gallery", result);
  return result;
}

export async function fetchTools() {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      return { items: [], tableMissing: true };
    }
    handleError("fetchTools", error);
  }

  return { items: sortItems(normalize(data)), tableMissing: false };
}

export async function checkSchemaHealth() {
  const tables = ["projects", "uses", "tools", "gallery", "techstack"];
  const checks = await Promise.all(
    tables.map(async (table) => {
      try {
        const { count, error } = await supabase
          .from(table)
          .select("id", { count: "exact", head: true });

        if (error) {
          return [
            table,
            {
              count: 0,
              ok: false,
              error: error.message,
              missingTable: isMissingTableError(error),
            },
          ];
        }

        return [
          table,
          {
            count: count ?? 0,
            ok: true,
            error: null,
            missingTable: false,
          },
        ];
      } catch (err) {
        return [
          table,
          {
            count: 0,
            ok: false,
            error: err.message || "Unknown error",
            missingTable: isMissingTableError(err),
          },
        ];
      }
    })
  );

  return Object.fromEntries(checks);
}

export async function createRecord(table, payload) {
  const cleanPayload = preparePayload(payload, { isCreate: true });
  const { data, error } = await supabase
    .from(table)
    .insert(cleanPayload)
    .select()
    .single();

  if (error) {
    if (isSchemaMismatchError(error)) {
      const enriched = enrichSchemaMismatchError(table, error);
      handleError(`createRecord:${table}`, enriched);
    }
    handleError(`createRecord:${table}`, error);
  }

  dataCache.delete(table);
  return normalizeRow(data);
}

export async function updateRecord(table, id, payload) {
  const cleanPayload = preparePayload(payload, { isCreate: false });
  const { data, error } = await supabase
    .from(table)
    .update(cleanPayload)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (isSchemaMismatchError(error)) {
      const enriched = enrichSchemaMismatchError(table, error);
      handleError(`updateRecord:${table}`, enriched);
    }
    handleError(`updateRecord:${table}`, error);
  }

  dataCache.delete(table);
  return normalizeRow(data);
}

export async function deleteRecord(table, id) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) handleError(`deleteRecord:${table}`, error);
  dataCache.delete(table);
  return true;
}

export async function uploadStorageFile(bucket, folder, file) {
  if (!STORAGE_BUCKETS.has(bucket)) {
    throw new Error(`Invalid storage bucket "${bucket}". Expected "gallery" or "assets".`);
  }
  if (!file) {
    throw new Error("No file selected for upload.");
  }

  const cleanName = String(file.name || "upload")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
  const cleanFolder = String(folder || "").replace(/^\/+|\/+$/g, "");
  const objectPath = cleanFolder
    ? `${cleanFolder}/${Date.now()}-${cleanName}`
    : `${Date.now()}-${cleanName}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) handleError(`uploadStorageFile:${bucket}`, error);

  const storedPath = data?.path || objectPath;
  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(storedPath);

  return {
    path: storedPath,
    publicUrl: urlData?.publicUrl || null,
  };
}

export async function deleteStorageFile(bucket, path) {
  if (!STORAGE_BUCKETS.has(bucket)) {
    throw new Error(`Invalid storage bucket "${bucket}". Expected "gallery" or "assets".`);
  }
  if (!path || typeof path !== "string" || /^https?:\/\//i.test(path) || path.startsWith("/")) {
    return { skipped: true };
  }

  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) handleError(`deleteStorageFile:${bucket}`, error);
  return { skipped: false };
}

export async function getAuthSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) handleError("getAuthSession", error);
  return data?.session ?? null;
}

export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session ?? null);
  });
  return () => {
    data?.subscription?.unsubscribe();
  };
}

export async function signInAdmin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) handleError("signInAdmin", error);
  return data;
}

export async function signOutAdmin() {
  const { error } = await supabase.auth.signOut();
  if (error) handleError("signOutAdmin", error);
}
