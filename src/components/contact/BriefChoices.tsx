import type { BriefField } from "@/lib/brief";
import { fieldId } from "./useBrief";

type Props = {
  field: Extract<BriefField, "kind" | "now">;
  legend: string;
  options: readonly { label: string }[];
  value: string;
  onChange: (value: string) => void;
};

/** One question as radio keycaps: the chosen answer is pressed down. */
export function BriefChoices({
  field,
  legend,
  options,
  value,
  onChange,
}: Props) {
  return (
    <fieldset>
      <legend className="mb-2.5 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(({ label }, index) => (
          <label
            key={label}
            className="keycap keycap-small flex min-h-11 cursor-pointer items-center bg-ground px-[13px] text-[0.96875rem] leading-tight has-checked:keycap-dark has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={field}
              id={`${fieldId(field)}-${index}`}
              value={label}
              checked={value === label}
              onChange={() => onChange(label)}
              className="absolute size-px opacity-0"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
