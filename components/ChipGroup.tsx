"use client";

type Props = {
  label: string;
  options: string[];
  value: string[];
  multi?: boolean;
  onChange: (next: string[]) => void;
};

/** Tap-to-select pill buttons. Single-select groups toggle off when tapped again. */
export default function ChipGroup({ label, options, value, multi = false, onChange }: Props) {
  const pick = (t: string, on: boolean) => {
    if (multi) onChange(on ? value.filter((x) => x !== t) : [...value, t]);
    else onChange(on ? [] : [t]);
  };
  return (
    <fieldset className="chips">
      <legend>{label}</legend>
      <div className="chip-row">
        {options.map((t) => {
          const on = value.includes(t);
          return (
            <button key={t} type="button" aria-pressed={on} className={`chip${on ? " is-on" : ""}`} onClick={() => pick(t, on)}>
              {t}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
