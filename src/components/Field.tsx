import { useId } from "react";

type Props = { label: string; name: string; hint?: string; error?: string; area?: boolean } & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, name, hint, error, area, ...rest }: Props) {
  const id = useId();
  const shared = { id, name, "aria-invalid": !!error, "aria-describedby": error || hint ? `${id}-d` : undefined };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area
        ? <textarea {...shared} rows={3} defaultValue={rest.defaultValue as string} maxLength={rest.maxLength} autoComplete={rest.autoComplete} />
        : <input {...shared} {...rest} />}
      {(error || hint) && <small id={`${id}-d`} className={error ? "error" : undefined}>{error ?? hint}</small>}
    </div>
  );
}
