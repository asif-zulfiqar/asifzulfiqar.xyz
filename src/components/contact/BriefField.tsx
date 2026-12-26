import type { InputHTMLAttributes } from "react";
import { contact, type FieldError } from "@/content/contact";
import { LIMITS, type BriefField as Field } from "@/lib/brief";
import { errorId, fieldId } from "./useBrief";

type Props = {
  field: Exclude<Field, "kind" | "now">;
  label: string;
  /** An example of what to write, never the only label. */
  placeholder: string;
  optional?: boolean;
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

/** A labelled text field in its well, with its error in words right below it. */
export function BriefField({
  field,
  label,
  placeholder,
  optional = false,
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
    placeholder,
    maxLength: LIMITS[field],
    "aria-invalid": message === "" ? undefined : true,
    "aria-describedby": message === "" ? undefined : errorId(field),
  } as const;
  return (
    <div>
      <label
        htmlFor={shared.id}
        className="mb-2.5 flex items-baseline justify-between gap-2.5 font-semibold"
      >
        {label}
        {optional && (
          <span className="text-small font-normal text-muted">
            {" "}
            {contact.optional}
          </span>
        )}
      </label>
      <div className="well">
        {multiline ? (
          <textarea
            {...shared}
            onChange={(event) => onChange(event.target.value)}
            className="min-h-32 resize-y"
          />
        ) : (
          <input
            {...shared}
            {...input}
            type={input.type ?? "text"}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      </div>
      {message !== "" && (
        <p
          id={errorId(field)}
          className="mt-2 text-small font-semibold text-hot-edge"
        >
          {message}
        </p>
      )}
    </div>
  );
}
