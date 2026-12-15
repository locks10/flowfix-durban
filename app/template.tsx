export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-wipe pointer-events-none fixed inset-0 z-[70] origin-top bg-gradient-to-b from-graphite to-obsidian" />
      <div className="page-enter">{children}</div>
    </>
  );
}
