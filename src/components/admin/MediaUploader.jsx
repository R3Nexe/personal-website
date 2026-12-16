import { useId, useRef, useState } from "react";
import { ImageOff, LoaderCircle, Upload } from "lucide-react";
import { uploadStorageFile } from "../../lib/dataService";
import { useToast } from "../../context/ToastContext";

export function MediaPreview({ src, alt = "", className }) {
  const [failedUrl, setFailedUrl] = useState(null);
  if (!src || src === failedUrl) {
    return (
      <div className={`grid place-items-center bg-white/5 text-white/45 ${className}`} role="img" aria-label={src ? "Preview unavailable" : "No image"}>
        <ImageOff size={20} />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedUrl(src)} className={className} />;
}

export default function MediaUploader({
  bucket, folder, value, onChange, label, resolvePreview, required, onUploadingChange,
}) {
  const { toast } = useToast();
  const inputId = useId();
  const fileInput = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(file) {
    if (!file || uploading || fileInput.current.matches(":disabled")) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image of 10 MB or less.");
      return;
    }
    setError("");
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const { path } = await uploadStorageFile(bucket, folder, file);
      onChange(path);
      toast.success("Image uploaded.");
    } catch (err) {
      const message = err.message || "Could not upload the image. Try again.";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  function changePath(path) {
    setError("");
    onChange(path);
  }

  return (
    <div className="space-y-2 text-sm" aria-busy={uploading}>
      <label htmlFor={inputId} className="font-medium">{label}{required && " *"}</label>
      <div className="mt-2 flex gap-3">
        {value && (
          <MediaPreview src={resolvePreview(value)} alt={`${label} preview`} className="size-24 shrink-0 border border-white/15 object-contain" />
        )}
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          disabled={uploading}
          hidden
          onChange={(event) => {
            upload(event.target.files[0]);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInput.current.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            upload(event.dataTransfer.files[0]);
          }}
          className={`flex min-h-24 flex-1 flex-col items-center justify-center gap-1 border border-dashed px-2 text-white/80 hover:border-bright-purple [&>*]:pointer-events-none ${
            dragging ? "border-bright-purple bg-bright-purple/15" : "border-white/25"
          }`}
        >
          {uploading ? (
            <><LoaderCircle size={18} className="motion-safe:animate-spin" /> Uploading…</>
          ) : (
            <><Upload size={18} /> Drop image or browse <span className="text-xs text-white/60">10 MB maximum</span></>
          )}
        </button>
      </div>
      <div className="flex items-center gap-3">
        <input
          id={inputId}
          value={value}
          required={required}
          disabled={uploading}
          onChange={(event) => changePath(event.target.value)}
          placeholder="Storage path or image URL"
          className="min-w-0 flex-1 border border-white/20 bg-black px-3 py-2.5 text-base sm:text-sm"
        />
        {value && <button type="button" disabled={uploading} onClick={() => changePath("")} className="py-2 text-white/70 hover:text-white">Clear</button>}
      </div>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
