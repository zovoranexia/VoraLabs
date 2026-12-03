"use client";

import { Send } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { initialState, type ActionState } from "@/lib/admin/forms";
import { SubmitButton } from "./admin-form";
import { adminTextarea } from "./fields";

export function ReplyForm({ action }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState> }) {
  const [state, formAction] = useActionState(action, initialState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={formAction} className="flex items-end gap-3 border-t border-border p-4">
      <div className="flex-1">
        <label htmlFor="reply-body" className="sr-only">
          Reply
        </label>
        <textarea
          id="reply-body"
          name="body"
          rows={2}
          maxLength={2000}
          placeholder="Reply to the visitor…"
          className={adminTextarea}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
          }}
        />
        {state.errors?.body && <p role="alert" className="mt-1 text-xs font-semibold text-red-600">{state.errors.body}</p>}
      </div>
      <SubmitButton>
        <Send className="size-4" aria-hidden /> Send
      </SubmitButton>
    </form>
  );
}
