"use client";

export type ChipOption = string | { value: string; label: string };

type Props = {
  label: string;
  options: ChipOption[];
  value: string[];
  multi?: boolean;
  /** When set, the selected values are submitted with the form under this name. */
  name?: string;
  onChange: (next: string[]) => void;
};

/** Tap-to-select pill buttons. Single-select groups toggle off when tapped again. */
export default function ChipGroup({ label, options, value, multi = false, name, onChange }: Props) {
  const pick = (v: string, on: boolean) => {
    if (multi) onChange(on ? value.filter((x) => x !== v) : [...value, v]);
    else onChange(on ? [] : [v]);
  };
  return (
    <fieldset className="chips">
      <legend>{label}</legend>
      <div className="chip-row">
        {options.map((o) => {
          const opt = typeof o === "string" ? { value: o, label: o } : o;
          const on = value.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={on}
              className={`chip${on ? " is-on" : ""}`}
              onClick={() => pick(opt.value, on)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {name && value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
    </fieldset>
  );
}
