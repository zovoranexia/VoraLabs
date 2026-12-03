"use client";

import { useEffect } from "react";

/** Clears a thread's unread counter once an admin actually opens it (kept out of GET rendering on purpose). */
export function MarkRead({ threadId, unread, action }: { threadId: string; unread: number; action: (id: string) => Promise<void> }) {
  useEffect(() => {
    if (unread > 0) void action(threadId);
  }, [threadId, unread, action]);
  return null;
}
