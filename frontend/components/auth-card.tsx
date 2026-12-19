export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto my-6 max-w-md rounded-3xl border border-line bg-card p-6 shadow-xl shadow-ink/5 sm:p-9">
      <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
      {children}
    </div>
  );
}
