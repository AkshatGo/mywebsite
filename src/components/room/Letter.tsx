import { letterIntro } from "@/data/room";
import { site } from "@/lib/site";

/** Contact as a short letter on the desk. Unpublished addresses stay visibly blank. */
export function Letter() {
  return (
    <section id="contact" aria-labelledby="letter-title" className="desk-surface scroll-mt-16">
      <div className="container-page py-20 sm:py-28">
        <div className="paper-sheet mx-auto max-w-[40rem] rotate-[0.5deg] px-8 py-10 shadow-[0_18px_50px_rgba(30,40,60,0.16)] sm:px-12">
          <h2 id="letter-title" className="text-[clamp(2rem,4vw,2.8rem)] font-semibold leading-none text-ink">
            {letterIntro.title}
          </h2>
          <p className="mt-5 text-[1.125rem] leading-relaxed text-ink2">{letterIntro.body}</p>
          <dl className="mt-8 grid grid-cols-[6.5rem_1fr] gap-y-3 font-mono text-[0.9375rem]">
            <dt className="text-ink3">GitHub</dt>
            <dd>
              <a className="ink-link" href={site.links.github} target="_blank" rel="noreferrer noopener">
                github.com/AkshatGo
              </a>
            </dd>
            <dt className="text-ink3">Email</dt>
            <dd>
              {site.links.email ? (
                <a className="ink-link" href={`mailto:${site.links.email}`}>
                  {site.links.email}
                </a>
              ) : (
                <span className="blank-line">not published yet</span>
              )}
            </dd>
            <dt className="text-ink3">LinkedIn</dt>
            <dd>
              {site.links.linkedin ? (
                <a className="ink-link" href={site.links.linkedin} target="_blank" rel="noreferrer noopener">
                  {site.links.linkedin.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              ) : (
                <span className="blank-line">not published yet</span>
              )}
            </dd>
          </dl>
          <p className="signature mt-10 text-[2rem] text-ink">{letterIntro.signoff}</p>
        </div>
      </div>
    </section>
  );
}
