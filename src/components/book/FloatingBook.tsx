"use client";

import { forwardRef } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/cn";

/**
 * A small leather-bound book, turning slowly in the corner. It is a real
 * button: click, Enter or Space opens the case book.
 */
export const FloatingBook = forwardRef<
  HTMLButtonElement,
  { title: string; color: string; visible: boolean; onOpen: () => void }
>(function FloatingBook({ title, color, visible, onOpen }, ref) {
  // Rendered at the top level so it sits above the page's own layers.
  return createPortal(
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`Open the ${title} book`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "group fixed bottom-[max(1.5rem,5svh)] right-[max(1.25rem,4vw)] z-[60] flex flex-col items-center gap-3 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        visible ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <span className="book-float block [perspective:900px]">
        <span
          className="book-turn relative block h-[150px] w-[108px] [--w:54px] sm:[--w:63px] [transform-style:preserve-3d] group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused] sm:h-[176px] sm:w-[126px]"
          style={{ ["--book" as string]: color }}
        >
          {/* front cover */}
          <span className="absolute inset-0 flex flex-col items-center justify-center border-[3px] border-[#c9a45c]/70 bg-[var(--book)] px-2 text-center [transform:translateZ(14px)] [backface-visibility:hidden]">
            <span className="font-serif text-[1.05rem] leading-tight text-[#efe2bf] sm:text-[1.2rem]">{title}</span>
            <span className="mt-2 h-px w-10 bg-[#c9a45c]" />
          </span>
          {/* back cover */}
          <span className="absolute inset-0 bg-[var(--book)] [transform:rotateY(180deg)_translateZ(14px)] [backface-visibility:hidden]" />
          {/* spine */}
          <span className="absolute inset-y-0 left-1/2 -ml-[14px] w-[28px] border-y-[3px] border-[#c9a45c]/70 bg-[var(--book)] brightness-90 [transform:rotateY(-90deg)_translateZ(var(--half))]" style={{ ["--half" as string]: "calc(var(--w, 54px))" }} />
          {/* page block */}
          <span className="absolute inset-y-[4px] left-1/2 -ml-[13px] w-[26px] bg-[repeating-linear-gradient(90deg,#efe6d2_0_2px,#d9cdb2_2px_3px)] [transform:rotateY(90deg)_translateZ(var(--half))]" style={{ ["--half" as string]: "calc(var(--w, 54px) - 3px)" }} />
        </span>
      </span>
      <span className="bg-[#111110]/95 px-3 py-1.5 text-[0.8125rem] text-ink transition-[color] duration-200 group-hover:text-[#c9a45c]">
        Open the book
      </span>
    </button>,
    document.body,
  );
});