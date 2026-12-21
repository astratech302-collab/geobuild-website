export const metadata = { robots: { index: false, follow: false } };

export default function ReportNotFound() {
  return (
    <div className="mx-auto max-w-md px-5 py-28 text-center">
      <h1 className="text-xl font-semibold">This report is not available</h1>
      <p className="mt-2 text-ink-2">We could not find this report. Check the link you were sent.</p>
    </div>
  );
}
