import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Maximize2 } from "lucide-react";
import { getPublicUrl } from "../lib/imageFetch";
import { LazyImage } from "../components/LazyImage";
import GalleryLightbox from "../components/GalleryLightbox";
import CategoryFilter from "../components/CategoryFilter";
import PageHeader from "../components/PageHeader";
import { AsciiGallerySkeleton, AsciiReveal } from "../components/AsciiSkeletons";
import { fetchGallery } from "../lib/dataService";

const ALL_CATEGORY = "Show all";
const PREFERRED_CATEGORIES = ["Photos", "Sketches", "3D Renders"];
const MASONRY_CLASS = "w-full columns-1 gap-3 pb-28 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5";
const FINE_POINTER_HOVER = "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100";

const isDirectUrl = (path) => /^(https?:\/\/|\/)/.test(path);

const resolveGalleryUrl = (img) => (img && isDirectUrl(img) ? img : getPublicUrl(img));

const categoriesOf = (item) => (Array.isArray(item.categories) ? item.categories : []);

const orderCategories = (items) => {
  const present = new Set(items.flatMap(categoriesOf));
  const preferred = PREFERRED_CATEGORIES.filter((category) => present.has(category));
  const extras = [...present].filter((category) => !PREFERRED_CATEGORIES.includes(category));
  return [ALL_CATEGORY, ...preferred, ...extras];
};

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [galleryItems, setGalleryItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchGallery()
      .then((items) => {
        if (cancelled) return;
        setGalleryItems(items.map((item) => ({ ...item, publicUrl: resolveGalleryUrl(item.img) })));
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("🖼️ GALLERY ERROR [FETCH_GALLERY]:", {
          timestamp: new Date().toISOString(),
          context: "FETCH_GALLERY",
          error: error.message,
          severity: "HIGH",
          impact: "Gallery cannot display frames",
          solution: "Check Supabase connection and the gallery table",
        });
        setErrorMessage(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const retry = () => {
    setStatus("loading");
    setReloadToken((token) => token + 1);
  };

  const categories = useMemo(() => orderCategories(galleryItems), [galleryItems]);

  const counts = useMemo(() => {
    const result = { [ALL_CATEGORY]: galleryItems.length };
    for (const item of galleryItems) {
      for (const category of categoriesOf(item)) {
        result[category] = (result[category] || 0) + 1;
      }
    }
    return result;
  }, [galleryItems]);

  const filteredItems = useMemo(
    () =>
      activeCategory === ALL_CATEGORY
        ? galleryItems
        : galleryItems.filter((item) => categoriesOf(item).includes(activeCategory)),
    [galleryItems, activeCategory],
  );

  const selectCategory = (category) => {
    setLightboxIndex(null);
    setActiveCategory(category);
  };

  return (
    <section className="z-10 flex min-h-screen w-full flex-col items-center justify-start tabular-nums">
      <div className="z-10 w-full px-5 pb-28 sm:px-8 lg:px-12 lg:pr-20">
        <PageHeader
          align="left"
          eyebrow="Visual Archive // Optics & 3D"
          title="My Gallery"
          meta={status === "loading" ? "SCANNING ARCHIVE" : `${galleryItems.length} ARCHIVED FRAMES`}
        />

        {status === "ready" && categories.length > 1 && (
          <CategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onSelect={selectCategory}
            counts={counts}
            layoutId="gallery-category-pill"
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-30 max-w-[95vw] -translate-x-1/2"
          />
        )}

        {status === "error" ? (
          <div
            role="alert"
            className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 border border-white/10 bg-[#0c0c10]/70 p-8 text-center"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bright-purple">
              Signal Lost // Archive Unreachable
            </p>
            <p className="font-body text-sm text-[#EAEAEA]/65">{errorMessage}</p>
            <button type="button" onClick={retry} className="btn-bracket btn-bracket--ghost cursor-target">
              <span className="btn-bracket-corner" />
              Retry
            </button>
          </div>
        ) : (
          <>
            <AsciiReveal loading={status === "loading"} preset="decode" duration="fast">
              {status === "loading" ? (
                <AsciiGallerySkeleton className={MASONRY_CLASS} />
              ) : (
              <div className={MASONRY_CLASS}>
            {filteredItems.length === 0 && (
              <p className="py-16 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
                No frames in this category
              </p>
            )}

            {filteredItems.map((item, index) => (
                <button
                  key={item.id ?? `${item.title}-${index}`}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open ${item.title || "image"} in viewer`}
                  className="group cursor-target relative mb-3 block w-full break-inside-avoid overflow-hidden border border-white/10 text-left active:scale-[0.97] transition-[transform,border-color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-purple [@media(hover:hover)_and_(pointer:fine)]:hover:border-bright-purple/50"
                >
                  <LazyImage src={item.publicUrl} alt={item.title || ""} />
                  <div
                    className={`pointer-events-none absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/80 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-focus-visible:opacity-100 ${FINE_POINTER_HOVER}`}
                  >
                    <div className="flex items-end justify-between gap-3">
                      <div className="flex min-w-0 flex-col items-start gap-1.5">
                        {item.title && (
                          <span className="truncate font-sub-head text-sm font-semibold text-[#EAEAEA]">
                            {item.title}
                          </span>
                        )}
                        {categoriesOf(item)[0] && (
                          <span className="border-l border-bright-purple bg-black/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-bright-purple/90">
                            {categoriesOf(item)[0]}
                          </span>
                        )}
                      </div>
                      <Maximize2 className="size-4 shrink-0 text-[#EAEAEA]/80" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              ))}
              </div>
              )}
            </AsciiReveal>
          </>
        )}
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <GalleryLightbox
            items={filteredItems}
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onIndexChange={setLightboxIndex}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
