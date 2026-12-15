import { Split } from "./Split";

export function SectionHead({ index, eyebrow, title, intro, align = "left" }: { index: string; eyebrow: string; title: string; intro?: string; align?: "left" | "split" }) {
  return (
    <div className={align === "split" ? "grid gap-8 lg:grid-cols-12 lg:items-end" : ""}>
      <div className={align === "split" ? "lg:col-span-7" : ""}>
        <p data-reveal className="eyebrow flex items-center gap-4">
          <span className="text-cyan">{index}</span>
          <span className="h-px w-8 bg-line" />
          {eyebrow}
        </p>
        <h2 className="display mt-6 text-[clamp(2.3rem,5.4vw,5rem)]">
          <Split text={title} />
        </h2>
      </div>
      {intro && (
        <p data-reveal className={`max-w-xl text-[16px] leading-relaxed text-titanium/70 ${align === "split" ? "lg:col-span-5 lg:pb-3" : "mt-6"}`}>
          {intro}
        </p>
      )}
    </div>
  );
}
