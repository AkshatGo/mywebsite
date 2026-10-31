import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-svh items-center border-b border-line">
      <div className="container-page py-24">
        <p className="mono-label">Error — 404</p>

        <h1 className="display mt-6 text-[clamp(3rem,12vw,8rem)] leading-none text-ink">
          Not found.
        </h1>

        <p className="prose-body mt-6 text-ink2">
          This route does not exist. The work, research and contact pages do.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-solid">
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Home
          </Link>
          <Link href="/work" className="btn">
            Work
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
