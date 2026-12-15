import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center bg-obsidian px-5 text-center">
      <div>
        <p className="eyebrow text-cyan">Error 404 · No flow detected</p>
        <h1 className="display mt-6 text-7xl">Dead end.</h1>
        <p className="mt-5 text-titanium/70">This page doesn&apos;t exist. Let&apos;s get you back on the main line.</p>
        <Link href="/" className="btn btn-primary mt-10">Back home →</Link>
      </div>
    </section>
  );
}
