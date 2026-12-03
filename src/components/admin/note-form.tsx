"use client";

import { useActionState, useEffect, useRef } from "react";
import { initialState, type ActionState } from "@/lib/admin/forms";
import { SubmitButton } from "./admin-form";
import { adminTextarea } from "./fields";

/** Internal note composer (clears itself after a successful save). */
export function NoteForm({ action }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState> }) {
  const [state, formAction] = useActionState(action, initialState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={formAction} className="space-y-3">
      <label htmlFor="note-body" className="sr-only">
        Internal note
      </label>
      <textarea id="note-body" name="body" rows={3} placeholder="Add an internal note (visible to the team only)…" className={adminTextarea} />
      {state.errors?.body && (
        <p role="alert" className="text-xs font-semibold text-red-600">
          {state.errors.body}
        </p>
      )}
      <div className="flex items-center gap-3">
        <SubmitButton>Add note</SubmitButton>
        {state.ok && <span role="status" className="text-sm font-semibold text-emerald-600">{state.message}</span>}
      </div>
    </form>
  );
}
