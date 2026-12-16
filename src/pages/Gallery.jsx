import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Grid2X2, Orbit } from "lucide-react";
import { getPublicUrl } from "../lib/imageFetch";
import { LazyImage } from "../components/LazyImage";
import GalleryLightbox from "../components/GalleryLightbox";
import DomeGallery from "../components/DomeGallery";
import PageHeader from "../components/PageHeader";
import { fetchGallery, getCachedData } from "../lib/dataService";

const ALL_CATEGORY = "All";
const PREFERRED_CATEGORIES = ["Photos", "Sketches", "3D Renders"];
const MASONRY_CLASS = "columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4";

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
  const [galleryItems, setGalleryItems] = useState(() => {
    const cached = getCachedData("gallery");
    return cached ? cached.map((item) => ({ ...item, publicUrl: resolveGalleryUrl(item.img) })) : [];
  });
  const [status, setStatus] = useState(() => (getCachedData("gallery") ? "ready" : "loading"));
  const [sphere, setSphere] = useState(true);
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

  const domeImages = useMemo(
    () =>
      filteredItems.map((item) => ({
        src: item.publicUrl,
        alt: item.title || "Gallery frame",
      })),
    [filteredItems],
  );

  const selectCategory = (category) => {
    setLightboxIndex(null);
    setActiveCategory(category);
  };

  const hasImages = status === "ready" && galleryItems.length > 0;
  const orbiting = hasImages && sphere;

  return (
    <section className="archive-page gallery-page">
      <div className={orbiting ? "grid min-h-[95svh] items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,3.75fr)]" : ""}>
        <div className={orbiting ? "gallery-intro" : ""}>
          <PageHeader archive eyebrow="Photography & digital art" title="My Gallery" />
          {hasImages && (
            <>
              <div role="group" aria-label="Gallery view" className="mb-8 flex items-center gap-7 font-body text-base font-semibold">
                {[[true, Orbit, "Orbit"], [false, Grid2X2, "Grid"]].map(([value, Icon, label]) => (
                  <button key={label} type="button" aria-pressed={sphere === value} onClick={() => setSphere(value)}
                    className="cursor-target flex items-center gap-2 border-b border-transparent py-2 text-white/55 hover:text-white aria-pressed:border-bright-purple aria-pressed:text-white">
                    <Icon className="size-4" />{label}
                  </button>
                ))}
              </div>
              {categories.length > 1 && (
                <div role="group" aria-label="Gallery categories" className={`flex flex-wrap gap-x-6 gap-y-2 ${orbiting ? "lg:flex-col lg:items-start" : "mb-10"}`}>
                  {categories.map((category) => (
                    <button key={category} type="button" onClick={() => selectCategory(category)} aria-pressed={activeCategory === category}
                      className="cursor-target flex items-baseline gap-2 py-1.5 font-body text-sm font-medium text-white/60 hover:text-white aria-pressed:text-bright-purple lg:text-base">
                      {category}
                      <span className="font-mono text-xs tabular-nums opacity-70">{counts[category]}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        {status === "error" && (
          <div role="alert" className="flex items-center gap-6 font-body">
            <p>Couldn’t load the gallery.</p>
            <button type="button" onClick={retry} className="cursor-target text-bright-purple underline">Retry</button>
          </div>
        )}
        {status === "ready" && !hasImages && <p className="font-body text-white/60">No images yet.</p>}
        {orbiting && (
          <div className="relative h-[80svh] min-h-[580px] w-full lg:h-[calc(100svh-5rem)]">
            <DomeGallery
              key={activeCategory}
              images={domeImages}
              overlayBlurColor="#000000"
              grayscale={false}
              imageBorderRadius="0px"
              openedImageBorderRadius="0px"
              fit={0.74}
              minRadius={500}
              segments={32}
            />
          </div>
        )}
        {hasImages && !sphere && (
          <div className={MASONRY_CLASS}>
            {filteredItems.map((item, index) => (
              <button
                key={item.id ?? item.publicUrl}
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Open ${item.title || "image"} in viewer`}
                className="group cursor-target relative mb-5 block w-full break-inside-avoid text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-purple"
              >
                <LazyImage src={item.publicUrl} alt={item.title || ""} />
                {item.title && <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-4 pt-10 font-body text-sm opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{item.title}</span>}
              </button>
            ))}
          </div>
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
