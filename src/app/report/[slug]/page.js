import { notFound } from "next/navigation";
import { API_URL } from "@/config/site";

// A report is written by Geobuild, stored as a file, and read through the API by its slug. Only people with the link
// can find it, and search engines are told to skip it.
export const revalidate = 60;

const REPORTS_API = process.env.REPORTS_API_URL || API_URL;

async function loadReport(slug) {
  if (!/^[a-z0-9][a-z0-9-]{5,63}$/.test(slug)) return null;
  const response = await fetch(`${REPORTS_API}/public/experiment-reports/${slug}`, { next: { revalidate: 60 } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Report request failed with ${response.status}`);
  return response.json();
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const report = await loadReport(slug).catch(() => null);
  return {
    title: report ? `${report.site_name} experiments | Geobuild` : "Experiment report | Geobuild",
    robots: { index: false, follow: false },
  };
}

function Label({ children }) {
  return <p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-3">{children}</p>;
}

function Experiment({ number, item }) {
  return (
    <article className="space-y-4 rounded-2xl border border-line bg-surface-soft p-4 md:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-3">Experiment {number}</span>
        <span className="rounded-full bg-brand-tint px-3 py-0.5 text-xs font-bold text-brand-600">{item.page_label}</span>
      </div>
      <h3 className="text-lg font-semibold leading-snug tracking-tight md:text-2xl">{item.title}</h3>
      <div>
        <Label>What to change</Label>
        <p className="text-ink-2 [overflow-wrap:anywhere]">{item.change}</p>
      </div>
      <div>
        <Label>Why it can work</Label>
        <p className="text-ink-2 [overflow-wrap:anywhere]">{item.proof.title}</p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <Label>Conversion uplift</Label>
        <p className="text-base font-semibold leading-snug md:text-lg [overflow-wrap:anywhere]">{item.proof.figure}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-[32px] items-center rounded-full bg-surface-muted px-3 text-xs font-semibold text-ink-2">
            {item.proof.how_sure}
          </span>
          {item.proof.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-brand-200 bg-brand-tint px-4 text-sm font-semibold text-brand-600 transition hover:bg-brand-200"
            >
              {source.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export default async function ReportPage({ params }) {
  const { slug } = await params;
  const report = await loadReport(slug);
  if (!report) notFound();
  const count = report.experiments.length;

  return (
    <div className="bg-surface-muted">
      <div className="mx-auto grid max-w-[1240px] items-start gap-6 px-3 py-6 sm:px-5 md:py-10 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="hidden space-y-6 rounded-[22px] bg-brand-tint p-6 lg:sticky lg:top-24 lg:block">
          <div className="flex items-center gap-4">
            <div
              role="img"
              aria-label={`${count} experiments ready`}
              className="grid h-[84px] w-[84px] flex-none place-items-center rounded-full border-8 border-surface-ink text-3xl font-semibold"
            >
              {count}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-ink-3">Report for {report.site_name}</p>
              <h1 className="text-xl font-semibold leading-tight">{count} experiments ready</h1>
              <p className="text-sm text-ink-2 [overflow-wrap:anywhere]">{report.site_domain}</p>
            </div>
          </div>
          <ul className="space-y-3">
            {report.checks.map((check) => (
              <li key={check.label} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid h-[22px] w-[22px] flex-none place-items-center rounded-full text-xs font-bold ${
                    check.done ? "bg-brand text-white" : "border border-dashed border-ink-3 text-ink-3"
                  }`}
                >
                  {check.done ? "✓" : "–"}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{check.label}</p>
                  <p className="text-sm text-ink-2">{check.note}</p>
                </div>
              </li>
            ))}
          </ul>
          {report.next_step && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-3">Deeper analysis</p>
              <p className="font-semibold">{report.next_step.title}</p>
              <p className="mt-1 text-sm text-ink-2">{report.next_step.text}</p>
            </div>
          )}
        </aside>

        <main className="space-y-5 rounded-[22px] bg-surface p-4 md:space-y-6 md:p-8">
          <div>
            <p className="text-sm font-semibold text-ink-2 lg:hidden">
              {count} experiments for {report.site_domain}
            </p>
            <h2 className="hidden text-3xl font-semibold tracking-tight lg:block">Your {count} experiments</h2>
            <p className="mt-2 max-w-[62ch] text-sm text-ink-2 md:text-base">{report.intro}</p>
          </div>
          {report.note && <p className="rounded-xl bg-brand-tint px-4 py-3 text-sm">{report.note}</p>}
          {report.experiments.map((item, index) => (
            <Experiment key={item.title} number={index + 1} item={item} />
          ))}
          <div className="space-y-1 text-sm text-ink-3">
            {report.footer.map((line) => <p key={line}>{line}</p>)}
          </div>
        </main>
      </div>
    </div>
  );
}
