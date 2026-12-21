import { notFound } from "next/navigation";
import { API_URL } from "@/config/site";
import BookDemoButton from "@/components/demo/BookDemoButton";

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
    title: report ? `${report.site_name} conversion audit | Geobuild` : "Conversion audit | Geobuild",
    robots: { index: false, follow: false },
  };
}

function Label({ children, className = "text-ink-3" }) {
  return <p className={`mb-1 text-xs font-bold uppercase tracking-wider ${className}`}>{children}</p>;
}

function proofHeading(howSure = "") {
  const s = howSure.toLowerCase();
  if (s.includes("test") && !s.includes("not a test") && !s.includes("did not help")) return "Proven sales uplift";
  return "UX research & benchmark";
}

function Experiment({ number, item }) {
  const isHigh = (item.impact || "").toLowerCase() === "high";
  const isQuick = (item.effort || "").toLowerCase() === "small";
  const heading = proofHeading(item.proof?.how_sure);
  const badge = (item.proof?.how_sure || "").toLowerCase().includes("did not help")
    ? "Industry UX benchmark"
    : item.proof?.how_sure;

  return (
    <article className={`space-y-4 rounded-2xl border bg-surface-soft p-4 md:p-6 ${isHigh ? "border-red-200" : "border-amber-200"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink-3">Leak #{number}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${isHigh ? "bg-red-600 text-white" : "bg-amber-100 text-amber-900"}`}>
          {isHigh ? "High Impact" : `${item.impact || "Medium"} Impact`}
        </span>
        {isQuick && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Quick fix</span>}
        <span className="rounded-full bg-brand-tint px-3 py-0.5 text-xs font-bold text-brand-600">{item.page_label}</span>
      </div>

      <h3 className="text-lg font-bold leading-snug tracking-tight md:text-2xl">{item.title}</h3>

      {item.saw && (
        <div className={`rounded-xl border p-3.5 ${isHigh ? "border-red-200 bg-red-50/80 text-red-950" : "border-amber-200 bg-amber-50/80 text-amber-950"}`}>
          <Label className={isHigh ? "text-red-700" : "text-amber-800"}>What&apos;s hurting your sales</Label>
          <p className="text-sm leading-relaxed [overflow-wrap:anywhere]">{item.saw}</p>
        </div>
      )}

      <div>
        <Label>What we&apos;ll fix &amp; test</Label>
        <p className="text-ink-2 [overflow-wrap:anywhere]">{item.change}</p>
      </div>

      {item.judged_by && (
        <p className="text-xs text-ink-2">
          <span className="font-bold text-ink">Metrics impacted: </span>
          {item.judged_by}
        </p>
      )}

      <div className="rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className={heading === "Proven sales uplift" ? "text-emerald-700" : "text-brand-600"}>{heading}</Label>
          {badge && <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-ink-2">{badge}</span>}
        </div>
        <p className="mt-1 text-base font-semibold leading-snug md:text-lg [overflow-wrap:anywhere]">{item.proof.figure}</p>
        {item.proof.sources?.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            <span>Sources:</span>
            {item.proof.sources.map((source, i) => (
              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                {source.label} {item.proof.sources.length > 1 ? `(${i + 1}) ` : ""}↗
              </a>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

export default async function ReportPage({ params }) {
  const { slug } = await params;
  const report = await loadReport(slug);
  if (!report) notFound();

  const count = report.experiments.length;
  const leaksByPage = report.experiments.reduce((acc, e) => {
    const k = (e.page_label || "").toLowerCase();
    if (k) acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="bg-surface-muted pb-20 lg:pb-0">
      {/* Compact mobile urgency header (previously hidden below 1024px) */}
      <div className="border-b border-red-200 bg-red-50/90 px-4 py-4 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 flex-none place-items-center rounded-full border-4 border-red-600 bg-white text-lg font-bold text-red-600">
            {count}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-red-700">Conversion audit</p>
            <h1 className="text-base font-bold leading-tight">{count} leaks costing {report.site_name} sales</h1>
            <p className="truncate text-xs text-ink-2">{report.site_domain}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1240px] items-start gap-6 px-3 py-6 sm:px-5 md:py-10 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="hidden space-y-5 rounded-[22px] border border-red-200 bg-surface p-6 lg:sticky lg:top-24 lg:block">
          <div className="flex items-center gap-4">
            <div
              role="img"
              aria-label={`${count} revenue leaks found`}
              className="grid h-[78px] w-[78px] flex-none place-items-center rounded-full border-[7px] border-red-600 bg-red-50 text-3xl font-bold text-red-600"
            >
              {count}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-red-700">Conversion audit</p>
              <h1 className="text-xl font-bold leading-tight">{count} revenue leaks found</h1>
              <p className="text-xs text-ink-2 [overflow-wrap:anywhere]">{report.site_name} · {report.site_domain}</p>
            </div>
          </div>

          <ul className="space-y-3">
            {report.checks.map((check) => {
              const leaks = leaksByPage[(check.label || "").toLowerCase()] || 0;
              const hasLeaks = check.done && leaks > 0;
              return (
                <li key={check.label} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 grid h-[22px] w-[22px] flex-none place-items-center rounded-full text-xs font-bold ${
                      hasLeaks
                        ? "bg-red-600 text-white"
                        : check.done
                          ? "bg-surface-muted text-ink-2"
                          : "border border-dashed border-amber-500 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {hasLeaks ? "!" : check.done ? "✓" : "–"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{check.label}</p>
                    <p className={`text-xs ${hasLeaks ? "font-semibold text-red-700" : "text-ink-2"}`}>
                      {hasLeaks ? `${leaks} conversion ${leaks === 1 ? "leak" : "leaks"} found` : check.note}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          {report.next_step && (
            <div className="rounded-2xl border border-brand-200 bg-brand-tint p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Deeper analysis</p>
              <p className="mt-0.5 font-semibold">{report.next_step.title}</p>
              <p className="mt-1 text-xs text-ink-2">{report.next_step.text}</p>
              <BookDemoButton
                label="Connect GA & unlock full audit"
                event="button_clicked/report_sidebar_ga_cta"
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-600"
              />
            </div>
          )}
        </aside>

        <section className="space-y-5 rounded-[22px] bg-surface p-4 md:space-y-6 md:p-8">
          <div className="hidden lg:block">
            <h2 className="text-3xl font-bold tracking-tight">{count} leaks costing {report.site_name} sales</h2>
            <p className="mt-2 max-w-[62ch] text-sm text-ink-2 md:text-base">
              Every issue below adds friction between visitors and checkout on{" "}
              <strong className="font-semibold text-ink">{report.site_domain}</strong>. Each can be fixed and A/B tested without rebuilding your store.
            </p>
          </div>
          {report.note && <p className="rounded-xl border border-line bg-surface-soft px-4 py-3 text-sm text-ink-2">{report.note}</p>}
          {report.experiments.map((item, index) => (
            <Experiment key={item.title} number={index + 1} item={item} />
          ))}

          <div className="rounded-2xl bg-surface-ink p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-200">Ready to stop the leaks?</p>
            <h3 className="mt-1 text-xl font-bold">We can fix &amp; A/B test all {count} leaks on {report.site_domain}</h3>
            <p className="mt-1.5 max-w-[56ch] text-sm text-white/75">
              No theme rebuilds. Geobuild ships each fix as a controlled test so you see the exact sales lift in your own numbers.
            </p>
            <BookDemoButton
              label="Book a 15-min walkthrough"
              event="button_clicked/report_bottom_cta"
              className="mt-4 inline-flex items-center gap-1 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
            />
          </div>

          <div className="space-y-1 border-t border-line pt-4 text-xs text-ink-3">
            {report.intro && <p>{report.intro}</p>}
            {report.footer.map((line) => <p key={line}>{line}</p>)}
          </div>
        </section>
      </div>

      {/* Sticky mobile bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="text-xs font-bold text-red-600">{count} revenue leaks found</p>
          <p className="truncate text-xs text-ink-2">Fix &amp; A/B test with Geobuild</p>
        </div>
        <BookDemoButton
          label="Book 15-min call"
          event="button_clicked/report_mobile_sticky_cta"
          className="flex-none rounded-full bg-brand px-4 py-2 text-xs font-bold text-white"
        />
      </div>
    </div>
  );
}
