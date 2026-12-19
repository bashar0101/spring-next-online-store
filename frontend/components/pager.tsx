import { Button } from "./ui";

export function Pager({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <Button variant="secondary" disabled={page === 0} onClick={() => onChange(page - 1)}>Newer</Button>
      <span className="text-soft">Page {page + 1} of {totalPages}</span>
      <Button variant="secondary" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>Older</Button>
    </nav>
  );
}
