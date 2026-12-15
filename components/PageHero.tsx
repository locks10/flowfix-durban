import { Split } from "./Split";

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-obsidian pt-40 pb-20 sm:pt-48 sm:pb-28">
      <div className="grid-bg absolute inset-0 opacity-50 [mask-image:linear-gradient(180deg,black,transparent)]" />
      <div className="absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-electric/10 blur-[120px]" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
        <p data-reveal className="eyebrow flex items-center gap-3">
          <span className="h-px w-10 bg-cyan" /> {eyebrow}
        </p>
        <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.8rem,7.5vw,7rem)]">
          <Split text={title} className="metal-text" delay={300} />
        </h1>
        {intro && (
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-titanium/70" style={{ ["--d" as string]: "500ms" }}>
            {intro}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
