/**
 * Four fixed vertical hairlines aligned to the page container.
 * Purely decorative; hidden on small viewports where space is scarce.
 */
export function GridOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden justify-center lg:flex"
    >
      <div className="container-page grid h-full grid-cols-4">
        {[0, 1, 2, 3].map((column) => (
          <div
            key={column}
            className="h-full border-l border-[color:var(--line)] opacity-40 last:border-r"
          />
        ))}
      </div>
    </div>
  );
}
