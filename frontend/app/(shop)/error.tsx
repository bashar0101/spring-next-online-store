"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-semibold">The shop is not answering</h1>
      <p className="mb-8 mt-3 text-soft">Please wait a moment and try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
