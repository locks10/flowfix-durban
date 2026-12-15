import { MAPS_QUERY, DIRECTIONS_LINK, MAPS_LINK, FULL_ADDRESS } from "@/lib/site";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

/** Google Maps: Embed API when a key is configured, standard embed otherwise. */
export function MapEmbed({ className = "" }: { className?: string }) {
  const src = KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${KEY}&q=${MAPS_QUERY}&zoom=15`
    : `https://www.google.com/maps?q=${MAPS_QUERY}&z=15&output=embed`;
  return (
    <div className={`brackets panel relative overflow-hidden ${className}`}>
      <iframe
        title={`Map: ${FULL_ADDRESS}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_invert(.92)_contrast(.85)_brightness(.95)]"
        allowFullScreen
      />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_rgba(5,6,8,.9)]" />
      <div className="absolute right-3 bottom-3 left-3 flex flex-wrap gap-2">
        <a href={DIRECTIONS_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-primary !h-10 !px-4" data-cta="map_directions">
          Get directions
        </a>
        <a href={MAPS_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !h-10 !px-4" data-cta="map_open">
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}
