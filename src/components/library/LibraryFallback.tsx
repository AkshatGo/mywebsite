import { exhibits, type Exhibit } from "@/data/exhibits";
import {
  AISLE_END,
  ENTRANCE_END,
  HALL_END,
  exhibitStop,
  shelfStop,
  shelves,
  type LibraryShelf,
} from "@/data/library";
import { cn } from "@/lib/cn";

/**
 * The 2.5D library: drawn with HTML layers, no WebGL. Each shelf and pedestal
 * grows toward the viewer as you scroll and slides to its side as you pass,
 * which reads as walking forward. Used on phones, without WebGL, and while
 * the 3D room loads.
 */

const SHELF_SPAN = (AISLE_END - ENTRANCE_END) / shelves.length;
const EXHIBIT_SPAN = (HALL_END - AISLE_END) / exhibits.length;

/** Scale, opacity and sideways shift for a layer `d` spans away from the viewer. */
function walk(d: number, reach: number) {
  const scale = Math.pow(2.4, d * 1.4);
  const opacity = d < -1.6 ? 0 : d < -0.9 ? (d + 1.6) / 0.7 : d > 0.55 ? Math.max(0, 1 - (d - 0.55) / 0.35) : 1;
  const shift = d > 0 ? d * reach : d * 8;
  return { scale, opacity, shift };
}

function DomShelf({ shelf }: { shelf: LibraryShelf }) {
  const rows = [shelf.books.slice(0, 6), shelf.books.slice(6, 12), shelf.books.slice(12)];
  return (
    <div className="flex h-full flex-col justify-between border-x-[10px] border-t-[14px] border-[#7a5230] bg-[#5a3b22] px-2 pb-2 shadow-[0_30px_60px_rgba(60,35,15,0.35)]">
      <div className="mx-auto mt-1 h-3 w-24 bg-[#c9a45c]" />
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex h-[24%] items-end gap-[3px] border-b-[6px] border-[#7a5230] px-1">
          {row.map((book) => (
            <span
              key={book.id}
              className="flex h-[88%] items-center justify-center overflow-hidden border-y-[3px] border-[#c9a45c]/70 font-serif text-[0.8125rem] leading-none text-[#efe2bf] [writing-mode:vertical-rl]"
              style={{ backgroundColor: book.color, width: `${18 + book.weight * 22}px` }}
            >
              <span className="truncate px-0.5 py-1">{book.title}</span>
            </span>
          ))}
          {Array.from({ length: Math.max(0, 7 - row.length) }, (_, index) => (
            <span
              key={`f${index}`}
              className="w-[14px] bg-[#a08463]"
              style={{ height: `${70 + ((index * 7 + rowIndex * 5) % 20)}%`, opacity: 0.7 + (index % 3) * 0.1 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function DomPedestal({ exhibit }: { exhibit: Exhibit }) {
  return (
    <div className="flex h-full flex-col items-center justify-end">
      <div
        className="flex aspect-[3/4] w-[62%] flex-col items-center justify-center border-[3px] border-[#c9a45c]/80 px-3 text-center shadow-[0_18px_40px_rgba(60,35,15,0.35)]"
        style={{ backgroundColor: exhibit.color }}
      >
        <span className="font-serif text-[1.35rem] leading-tight text-[#efe2bf]">{exhibit.name}</span>
        <span className="mt-2 h-px w-10 bg-[#c9a45c]" />
      </div>
      <div className="mt-1 h-2 w-[86%] bg-[#c9a45c]" />
      <div className="h-[38%] w-[78%] bg-[#efe8d8] shadow-[inset_-12px_0_24px_rgba(90,70,40,0.18)]" />
    </div>
  );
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
  const inHall = progress > AISLE_END - SHELF_SPAN * 0.4;
  const desk = Math.max(0, Math.min(1, (progress - HALL_END) / (1 - HALL_END)));

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 isolate z-0 overflow-hidden transition-opacity duration-700",
        hidden ? "opacity-0" : "opacity-100",
      )}
    >
      {/* the day-lit room */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3ecdd_0%,#e8dfcc_58%,#7a5230_58%,#5a3b22_100%)]" />
      <div
        className={cn(
          "absolute left-1/2 top-[14%] h-[40%] -translate-x-1/2 bg-[#fff4dc] shadow-[0_0_120px_40px_rgba(255,244,220,0.8)] transition-[width] duration-700",
          inHall ? "w-[46%]" : "w-[22%]",
        )}
      />
      <div className="absolute bottom-0 left-1/2 h-[42%] w-[30%] -translate-x-1/2 bg-[#2f4a3a] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]" />

      {shelves.map((shelf, index) => {
        const focused = focus === index;
        const d = focus === null ? (progress - shelfStop(index)) / SHELF_SPAN : focused ? 0.15 : 3;
        const { scale, opacity, shift } = walk(d, 55);
        const side = shelf.side === "left" ? -1 : 1;
        return (
          <div
            key={shelf.id}
            className={cn(
              "absolute left-1/2 top-1/2 h-[50svh] w-[min(78vw,30rem)] will-change-transform md:h-[58svh]",
              focus !== null && "transition-transform duration-500 ease-out",
            )}
            style={{
              opacity,
              zIndex: 20 - index,
              transform: `translate(-50%, -78%) translateX(${side * shift}vw) scale(${scale})`,
            }}
          >
            <DomShelf shelf={shelf} />
          </div>
        );
      })}

      {exhibits.map((exhibit, index) => {
        const d = focus === null ? (progress - exhibitStop(index, exhibits.length)) / EXHIBIT_SPAN : 3;
        const { scale, opacity, shift } = walk(d * 0.8, 40);
        const side = index % 2 === 0 ? -1 : 1;
        return (
          <div
            key={exhibit.id}
            className="absolute left-1/2 top-1/2 h-[46svh] w-[min(56vw,17rem)] will-change-transform"
            style={{
              opacity,
              zIndex: 40 - index,
              transform: `translate(-50%, -62%) translateX(${side * (14 + shift)}vw) scale(${scale})`,
            }}
          >
            <DomPedestal exhibit={exhibit} />
          </div>
        );
      })}

      {/* the librarian's desk */}
      <div
        className="absolute bottom-[18%] left-1/2 h-[16svh] w-[min(70vw,28rem)] origin-bottom bg-[#7a5230] shadow-[0_-6px_0_#5a3b22_inset]"
        style={{ opacity: desk, transform: `translateX(-50%) scale(${0.6 + desk * 0.5})` }}
      />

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
