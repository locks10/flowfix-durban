import Image from "next/image";
import { DEMO_IMAGES, type DemoImageKey } from "@/lib/site";

/** Stock image clearly labelled as a demonstration, not Richard's work. */
export function DemoImage({ k, className = "", sizes = "100vw", priority = false }: { k: DemoImageKey; className?: string; sizes?: string; priority?: boolean }) {
  const img = DEMO_IMAGES[k];
  return (
    <figure className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden ${className}`}>
      <Image src={img.src} alt={img.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      <figcaption className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-obsidian/75 px-2.5 py-1.5 font-mono text-[9px] tracking-[0.16em] text-titanium uppercase backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ffb020]" />
        Demonstration image · Photo:{" "}
        <a href={`${img.creditUrl}?utm_source=richard_special_projects&utm_medium=referral`} target="_blank" rel="noopener noreferrer" className="underline decoration-steel">
          {img.credit}
        </a>
        /Unsplash
      </figcaption>
    </figure>
  );
}
