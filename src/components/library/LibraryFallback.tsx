import { AISLE_END, ENTRANCE_END, HALL_END, shelfStop, shelves } from "@/data/library";
import { cn } from "@/lib/cn";

/**
 * The library for phones, browsers without WebGL, and while the 3D room
 * loads: stills rendered from the same 3D scene, one per stop, cross-faded and
 * slowly pushed in as you scroll so it still reads as walking forward.
 */

const STILLS = [
  { src: "/library/stills/aisle.webp", at: ENTRANCE_END + 0.005 },
  ...shelves.map((_, index) => ({ src: `/library/stills/shelf-${index}.webp`, at: shelfStop(index) })),
  { src: "/library/stills/hall.webp", at: (AISLE_END + HALL_END) / 2 },
  { src: "/library/stills/desk.webp", at: 0.97 },
];

/** How visible a still is, and how far it has been pushed in, at this point of the walk. */
function stillState(index: number, progress: number) {
  const here = STILLS[index]?.at ?? 0;
  const previous = STILLS[index - 1]?.at ?? here - 0.12;
  const next = STILLS[index + 1]?.at ?? here + 0.12;
  let opacity = 0;
  if (progress <= here) opacity = index === 0 ? 1 : Math.max(0, (progress - previous) / (here - previous));
  else opacity = index === STILLS.length - 1 ? 1 : Math.max(0, 1 - (progress - here) / (next - here));
  const push = Math.max(-1, Math.min(1, (progress - here) / (next - previous)));
  return { opacity: Math.min(1, opacity * 1.6), scale: 1.06 + push * 0.06 };
}

export function LibraryFallback({
  progress,
  hidden,
  focus,
}: {
  progress: number;
  hidden: boolean;
  /** The shelf the visitor has entered, shown up close. */
  focus: number | null;
}) {
  const door = Math.min(1, progress / ENTRANCE_END);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 isolate z-0 overflow-hidden transition-opacity duration-700",
        hidden ? "opacity-0" : "opacity-100",
      )}
    >
      <div className="absolute inset-0 bg-[#e9dfca]" />
      {STILLS.map((still, index) => {
        const focused = focus !== null && index === focus + 1;
        const { opacity, scale } =
          focus === null ? stillState(index, progress) : { opacity: focused ? 1 : 0, scale: focused ? 1.22 : 1 };
        if (opacity <= 0) return null;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- plain stills, already sized for phones
          <img
            key={still.src}
            src={still.src}
            alt=""
            decoding="async"
            loading={index < 2 ? "eager" : "lazy"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover will-change-transform",
              focus !== null && "transition-[opacity,transform] duration-500 ease-out",
            )}
            style={{ opacity, transform: `scale(${scale})`, zIndex: index }}
          />
        );
      })}

      {/* the dark facade with the lit doorway, opening as you approach */}
      <div
        className="absolute inset-0 z-50 bg-[#111110]"
        style={{
          opacity: door >= 1 ? 0 : 1,
          clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${50 - 9 - door * 60}% ${30 - door * 40}%, ${50 - 9 - door * 60}% ${100}%, ${50 + 9 + door * 60}% 100%, ${50 + 9 + door * 60}% ${30 - door * 40}%, ${50 - 9 - door * 60}% ${30 - door * 40}%)`,
        }}
      />
    </div>
  );
}
