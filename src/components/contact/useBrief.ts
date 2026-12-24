import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from "react";
import { pressKeys } from "@/components/keyboard/keyboardControl";
import { CONTACT_KEY } from "@/content/keys";
import {
  checkBrief,
  firstError,
  readBrief,
  type BriefErrors,
  type BriefField,
  type BriefState,
  type BriefValues,
} from "@/lib/brief";
import { createPressLimit } from "@/lib/pressLimit";

/** At most two presses a second, however fast someone types. */
const PRESS_GAP_MS = 500;

export const fieldId = (field: BriefField) => `brief-${field}`;
export const errorId = (field: BriefField) => `brief-${field}-error`;

function focusField(form: HTMLFormElement | null, field: BriefField) {
  const target =
    form?.querySelector<HTMLElement>(`[name="${field}"]:checked`) ??
    form?.querySelector<HTMLElement>(`[name="${field}"]`);
  target?.focus();
}

/**
 * The form's own state: what the visitor typed (kept through a failed send and
 * a visit to a case study), the errors on show, and the key presses.
 * `state` is the last answer of the Server Action, or the initial state.
 */
export function useBrief(
  state: BriefState,
  form: RefObject<HTMLFormElement | null>,
) {
  const [values, setValues] = useState<BriefValues>(state.values);
  const [errors, setErrors] = useState<BriefErrors>(state.errors);
  const [answered, setAnswered] = useState(state);
  // Counts sends, so the same failure is announced again.
  const [attempt, setAttempt] = useState(0);
  const [allowPress] = useState(() => createPressLimit(PRESS_GAP_MS));
  const focused = useRef(state);

  // A new answer from the server replaces the errors on show.
  if (answered !== state) {
    setAnswered(state);
    setErrors(state.errors);
  }

  // Only a new answer moves focus, not a page that is shown again.
  useEffect(() => {
    if (focused.current === state) return;
    focused.current = state;
    const field = firstError(state.errors);
    if (state.status === "invalid" && field !== undefined) {
      focusField(form.current, field);
    }
  }, [state, form]);

  const setField = (field: BriefField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field] !== undefined) {
      setErrors((current) => {
        const rest = { ...current };
        delete rest[field];
        return rest;
      });
    }
  };

  const press = () => {
    if (allowPress(performance.now())) pressKeys([CONTACT_KEY]);
  };

  /**
   * Checks in the browser first, so most errors need no round trip, then calls
   * `send`. The native submit is always stopped: React's own form action would
   * reset the radios after a failure and queue a second send while one runs.
   */
  const submit = (
    event: FormEvent<HTMLFormElement>,
    pending: boolean,
    send: (data: FormData) => void,
  ) => {
    event.preventDefault();
    if (pending) return;
    const found = checkBrief(readBrief((field) => values[field]));
    const field = firstError(found);
    if (field !== undefined) {
      setErrors(found);
      focusField(event.currentTarget, field);
      return;
    }
    setErrors({});
    setAttempt((count) => count + 1);
    const data = new FormData(event.currentTarget);
    startTransition(() => send(data));
  };

  return { values, errors, attempt, setField, press, submit };
}
