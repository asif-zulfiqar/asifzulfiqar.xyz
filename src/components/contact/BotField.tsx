import { BOT_FIELD } from "@/lib/brief";

/**
 * A field that people never see and bots fill in. Its name means nothing to
 * autofill, and the data attributes ask password managers to leave it alone.
 */
export function BotField() {
  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-[-10000px] size-px overflow-hidden"
    >
      <input
        type="text"
        name={BOT_FIELD}
        id={BOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
        data-1p-ignore=""
        data-lpignore="true"
        data-bwignore=""
        data-form-type="other"
      />
    </div>
  );
}
