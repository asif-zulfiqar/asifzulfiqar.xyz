import type { InputHTMLAttributes } from "react";
import { contact, type FieldError } from "@/content/contact";
import { LIMITS, type BriefField as Field } from "@/lib/brief";
import { errorId, fieldId } from "./useBrief";

type Props = {
  field: Exclude<Field, "kind" | "now">;
  label: string;
  value: string;
  error: FieldError | undefined;
  onChange: (value: string) => void;
  /** Mobile keyboard, autofill and the native checks without JavaScript. */
  input?: Pick<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "autoComplete" | "inputMode" | "required"
  >;
  multiline?: boolean;
};

function errorText(field: Props["field"], error: FieldError): string {
  if (error === "tooLong") return contact.errors.tooLong(LIMITS[field]);
  if (field === "name") return contact.errors.name.missing;
  if (field === "email") return contact.errors.email[error];
  return "";
}

const CONTROL =
  "block min-h-11 w-full rounded-none border-0 border-b-2 border-ink bg-transparent px-0 py-2 text-[1.0625rem] focus-visible:outline-ink aria-invalid:border-hot-edge";

/** A labelled text field with its error, in words, right below it. */
export function BriefField({
  field,
  label,
  value,
  error,
  onChange,
  input = {},
  multiline = false,
}: Props) {
  const message = error === undefined ? "" : errorText(field, error);
  const shared = {
    id: fieldId(field),
    name: field,
    value,
    maxLength: LIMITS[field],
    "aria-invalid": message === "" ? undefined : true,
    "aria-describedby": message === "" ? undefined : errorId(field),
  } as const;
  return (
    <div>
      <label htmlFor={shared.id} className="mb-2.5 block font-bold">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          onChange={(event) => onChange(event.target.value)}
          className={`${CONTROL} min-h-[74px] resize-y`}
        />
      ) : (
        <input
          {...shared}
          {...input}
          type={input.type ?? "text"}
          onChange={(event) => onChange(event.target.value)}
          className={CONTROL}
        />
      )}
      {message !== "" && (
        <p id={errorId(field)} className="mt-2 text-small font-semibold">
          {message}
        </p>
      )}
    </div>
  );
}
