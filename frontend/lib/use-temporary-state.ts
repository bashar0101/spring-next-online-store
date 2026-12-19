"use client";

import { useLayoutEffect, useState } from "react";

// Like useState, but goes back to the first value when the user leaves the page.
// Next.js keeps the last few pages alive but hidden (React <Activity>), so normal state is still there
// when the user comes back. That is good for half-written forms, but wrong for "Saved." or an old error.
export function useTemporaryState<T>(initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [first] = useState(initial);
  useLayoutEffect(() => () => setValue(first), [first]);
  return [value, setValue] as const;
}
