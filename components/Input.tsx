import { Fragment, useId, type ComponentProps, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Form fields shared by /concept and /contact.
 *
 * The rules live in the HTML attributes (required, type, pattern), so the
 * browser checks them even without JS. With JS, useFormSubmit reads the same
 * rules and shows `missing` / `invalid` (kept on the field as data-*) as the
 * error under it.
 *
 * Two looks: "box" (the default, /concept and the hero boxes) and "line",
 * a label and a borderless field on a dashed rule, for the order slip on
 * /contact. "line" sits in an `@container/slip`: once that's 32rem wide the
 * label moves into a 180px column beside the field. Errors go under the rule.
 */

type FieldProps = {
  label: string;
  name: string;
  /** Small help text under the label. */
  hint?: ReactNode;
  /** The error to show (from useFormSubmit). */
  error?: string;
  /** Message when a required field is empty. */
  missing?: string;
  /** Message when the value doesn't fit its type / pattern. */
  invalid?: string;
  /** Show "(optional)" after the label. Defaults to !required. */
  optional?: boolean;
  /** box: a rounded box. line: the order slip's ruled line. */
  variant?: "box" | "line";
};

const labelClass = "text-[15px] font-semibold";
const hintClass = "text-sm text-ink/70";

/** 16px text (no zoom on iOS); ink/50 border is 3.6:1 on ivory. */
const boxClass =
  "w-full rounded-2xl border border-ink/50 bg-transparent px-4 text-base text-ink " +
  "transition-[border-color,outline-color] duration-300 ease-kinetic placeholder:text-ink/45 " +
  "hover:border-ink/80 focus:border-ink focus:outline-2 focus:outline-offset-2 focus:outline-wine";

/**
 * "line": the row with the label and the field, ruled underneath. The field
 * has no box; its focus ring is the wine outline. Placeholders are ink/65
 * (5.9:1 on the paper) and never stand in for the label.
 */
const lineRowClass =
  "border-b border-dashed border-ink @lg/slip:grid @lg/slip:grid-cols-[180px_minmax(0,1fr)] @lg/slip:items-start";
const lineLabelClass = "block pt-4 text-base font-semibold @lg/slip:py-5";
const lineFieldClass =
  "block w-full rounded-sm border-0 bg-transparent pt-0.5 pb-[15px] text-lg leading-normal font-medium text-ink " +
  "placeholder:text-ink/65 focus:outline-2 focus:outline-offset-2 focus:outline-wine @lg/slip:py-[18px]";

function Label({
  htmlFor,
  label,
  optional,
  className = labelClass,
}: {
  htmlFor: string;
  label: string;
  optional: boolean;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={className}>
      {label}
      {optional && <span className="font-normal text-ink/70"> (optional)</span>}
    </label>
  );
}

export function FieldError({ id, children, className }: { id: string; children?: string; className?: string }) {
  if (!children) return null;
  return (
    <p id={id} className={cn("flex items-start gap-2 text-sm font-semibold text-error", className)}>
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

/** The "line" look around a field: label and field on one ruled row, the error under the rule. */
function LineField({
  id,
  label,
  optional,
  error,
  errorId,
  children,
}: {
  id: string;
  label: string;
  optional: boolean;
  error?: string;
  errorId: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className={cn(lineRowClass, error && "border-error")}>
        <Label htmlFor={id} label={label} optional={optional} className={lineLabelClass} />
        {children}
      </div>
      <FieldError id={errorId} className="pt-2 @lg/slip:pl-[180px]">
        {error}
      </FieldError>
    </div>
  );
}

type InputProps = FieldProps & {
  /** Fixed text inside the box, before the value (e.g. "@"). */
  prefix?: string;
  /** Shown under the box, after any error (e.g. <HandleCheck>). */
  after?: ReactNode;
  // ComponentProps: `ref` too (React 19 passes it like any prop, on to the <input>).
} & Omit<ComponentProps<"input">, "name" | "prefix">;

export function Input({
  label,
  name,
  hint,
  error,
  missing,
  invalid,
  prefix,
  after,
  required,
  optional = !required,
  variant = "box",
  className,
  ...rest
}: InputProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;

  // The slip's fields take no hint, prefix or `after`.
  if (variant === "line") {
    return (
      <LineField id={id} label={label} optional={optional} error={error} errorId={errorId}>
        <input
          id={id}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          data-missing={missing}
          data-invalid={invalid}
          className={cn(lineFieldClass, className)}
          {...rest}
        />
      </LineField>
    );
  }

  const input = (
    <input
      id={id}
      name={name}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(hintId, error && errorId)}
      data-missing={missing}
      data-invalid={invalid}
      className={cn(
        boxClass,
        "h-14",
        error && "border-error",
        prefix && "rounded-l-none border-l-0 pl-1 focus:outline-none",
        className,
      )}
      {...rest}
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} label={label} optional={optional} />
      {hint && (
        <p id={hintId} className={hintClass}>
          {hint}
        </p>
      )}
      {prefix ? (
        // The outline moves to the wrapper so it goes round the prefix too.
        // focus-within, never has-focus: a state inside :has() makes Chromium
        // restyle the whole page on every DOM change (CLAUDE.md, Motion).
        <div className="group/prefix flex rounded-2xl focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine">
          <span
            aria-hidden="true"
            className={cn(
              "grid h-14 place-items-center rounded-l-2xl border border-r-0 border-ink/50 pl-4 text-base text-ink/70",
              "transition-colors duration-300 group-hover/prefix:border-ink/80 group-focus-within/prefix:border-ink",
              error && "border-error",
            )}
          >
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
      <FieldError id={errorId}>{error}</FieldError>
      {after}
    </div>
  );
}

type TextareaProps = FieldProps & Omit<ComponentPropsWithoutRef<"textarea">, "name">;

export function Textarea({
  label,
  name,
  hint,
  error,
  missing,
  invalid,
  required,
  optional = !required,
  variant = "box",
  className,
  rows = 4,
  ...rest
}: TextareaProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;

  // Four lines on a narrow slip, nine on a wide one; it scrolls past that.
  if (variant === "line") {
    return (
      <LineField id={id} label={label} optional={optional} error={error} errorId={errorId}>
        <textarea
          id={id}
          name={name}
          rows={rows}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          data-missing={missing}
          data-invalid={invalid}
          className={cn(lineFieldClass, "resize-none @lg/slip:h-[calc(9lh+36px)]", className)}
          {...rest}
        />
      </LineField>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} label={label} optional={optional} />
      {hint && (
        <p id={hintId} className={hintClass}>
          {hint}
        </p>
      )}
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, error && errorId)}
        data-missing={missing}
        data-invalid={invalid}
        className={cn(boxClass, "min-h-32 resize-y py-3.5", error && "border-error", className)}
        {...rest}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

/** The option value that opens a <Choices> group's `other` field. */
export const CHOICE_OTHER = "other";

type ChoicesProps = {
  legend: string;
  name: string;
  options: readonly { value: string; label: string }[];
  /** Any number of options (checkboxes) instead of one (radios). */
  multiple?: boolean;
  /** With `multiple`: at least one (checked by useFormSubmit, so only with JS). */
  required?: boolean;
  error?: string;
  missing?: string;
  /** A field under the options that opens while the CHOICE_OTHER option is picked. */
  other?: ReactNode;
  className?: string;
};

/**
 * One choice from a few, as pills. Native radios underneath, so arrow keys
 * move between them and the browser checks `required` without JS.
 * With `multiple`, checkboxes: HTML can't say "at least one of these", so the
 * fieldset is marked `data-required-group` and useFormSubmit checks it.
 *
 * Each input sits right before its pill (a <label for>), and the `other`
 * field after them all, so the checked and focus looks and the field opening
 * are plain sibling selectors, in CSS, so they work without JS too. Not
 * :has(:checked): a state inside :has() makes Chromium restyle the whole page
 * on every DOM change, which froze the page while headings were split.
 */
export function Choices({
  legend,
  name,
  options,
  multiple = false,
  required,
  error,
  missing,
  other,
  className,
}: ChoicesProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      data-required-group={multiple && required ? "" : undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <legend className={cn(labelClass, "mb-3")}>
        {legend}
        {!required && <span className="font-normal text-ink/70"> (optional)</span>}
      </legend>
      {/* relative: the visually hidden inputs are placed here, at the first pill. */}
      <div className="relative flex flex-wrap gap-2">
        {options.map((option) => {
          const optionId = `${id}-${option.value}`;
          return (
            <Fragment key={option.value}>
              <input
                id={optionId}
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={option.value}
                required={multiple ? undefined : required}
                data-missing={missing}
                className="sr-only"
              />
              <label
                htmlFor={optionId}
                className={cn(
                  "inline-flex h-11 cursor-pointer items-center rounded-full border border-ink/50 px-4 text-[15px] font-medium select-none",
                  "transition-[background-color,border-color,color] duration-300 ease-kinetic hover:border-ink",
                  error && "border-error",
                  "[input:checked+&]:border-ink [input:checked+&]:bg-ink [input:checked+&]:text-ivory",
                  "[input:focus-visible+&]:outline-2 [input:focus-visible+&]:outline-offset-2 [input:focus-visible+&]:outline-wine",
                )}
              >
                {option.label}
              </label>
            </Fragment>
          );
        })}
        {other && (
          // A row of its own under the pills: 8px row gap + 12px = the 20px it had.
          // The selector spells CHOICE_OTHER out: Tailwind only sees literal class names.
          <div className="hidden basis-full pt-3 [input[value=other]:checked~&]:block">{other}</div>
        )}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </fieldset>
  );
}
