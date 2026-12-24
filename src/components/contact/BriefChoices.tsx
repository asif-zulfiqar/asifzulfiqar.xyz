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
      <legend className="mb-2.5 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ label }, index) => (
          <label
            key={label}
            className="relative flex min-h-11 cursor-pointer items-center rounded-[10px] bg-ground px-[15px] text-[0.96875rem] leading-tight shadow-[0_3px_0_var(--edge)] has-checked:translate-y-[3px] has-checked:bg-ink has-checked:text-white has-checked:shadow-none has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink motion-safe:transition-[translate,box-shadow,background-color] motion-safe:duration-100"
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
