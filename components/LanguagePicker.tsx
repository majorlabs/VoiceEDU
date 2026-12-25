import { LANGUAGES, type LanguageCode } from "@/lib/languages";

export function LanguagePicker({
  value,
  onChange,
  disabled,
}: {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="label">My notes are in</span>
      <select
        className="field"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as LanguageCode)}
      >
        {LANGUAGES.map(({ code, name, native }) => (
          <option key={code} value={code}>
            {name === native ? name : `${native} (${name})`}
          </option>
        ))}
      </select>
    </label>
  );
}
