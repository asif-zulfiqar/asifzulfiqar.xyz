import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/contact";
import { briefText, type BriefValues } from "@/lib/brief";
import { PLAIN_LINK } from "./styles";

const SHOW_RESULT_MS = 2200;

/** Copies the whole email. Hidden without JavaScript, which it needs. */
export function CopyBrief({
  values,
  onPress,
}: {
  values: BriefValues;
  onPress: () => void;
}) {
  const [result, setResult] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    onPress();
    let text: string = contact.copied;
    try {
      await navigator.clipboard.writeText(briefText(values));
    } catch {
      text = contact.copyFailed;
    }
    setResult(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(null), SHOW_RESULT_MS);
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={`${PLAIN_LINK} hidden scripted:inline-flex`}
    >
      <span aria-live="polite">{result ?? contact.copy}</span>
    </button>
  );
}
