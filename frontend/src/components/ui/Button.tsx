import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "light" | "glass";
type Size = "sm" | "md" | "lg";

/* ------------------------------------------------------------------ *
 * Design standard: clean and minimal, one signature hover per variant.
 *
 *   primary   solid brand fill; a darker fill wipes in from the left
 *   secondary frosted glass; a soft light sheen sweeps across
 *   danger    outlined; a danger-colored fill wipes in from the left
 *   ghost     text only; an underline draws in from the left
 *   light     for dark/colored backgrounds: white fill, brand wipe on hover
 *   glass     for dark/colored backgrounds: white glass with a light sheen
 *
 * Effects use ::before / ::after layers placed behind the content (-z-10 inside
 * an isolated stacking context), so they also work with buttonStyles() on
 * <Link> / <a>.
 * ------------------------------------------------------------------ */

const base =
  "relative isolate inline-flex select-none items-center justify-center overflow-hidden rounded-lg font-semibold " +
  "transition-[color,background-color,border-color,box-shadow,transform] duration-300 motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

// Left-to-right fill wipe (primary, danger). Add the wipe color per variant.
const wipe =
  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 " +
  "before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "motion-reduce:before:transition-none hover:before:scale-x-100";

// Focus ring colors: brand on light surfaces, white on dark/colored ones
const focusBrand = "focus-visible:outline-brand-red";
const focusWhite = "focus-visible:outline-white";

// Diagonal light sheen that sweeps across on hover (glass variants)
const sheen =
  "before:pointer-events-none before:absolute before:-z-10 before:inset-y-0 before:left-0 before:w-1/2 " +
  "before:-translate-x-full before:skew-x-[-20deg] " +
  "before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent " +
  "before:transition-transform before:duration-700 before:ease-out " +
  "motion-reduce:before:transition-none hover:before:translate-x-[300%]";

const variants: Record<Variant, string> = {
  primary:
    `${wipe} ` +
    `${focusBrand} ` +
    "bg-brand-red text-white before:bg-brand-dark " +
    "hover:shadow-md",

  // Frosted glass with a diagonal light sheen on hover
  secondary:
    `${sheen} ${focusBrand} ` +
    "border border-black/10 bg-black/5 text-fg backdrop-blur-md " +
    "dark:border-white/20 dark:bg-white/10 " +
    "hover:bg-black/10 dark:hover:bg-white/15",

  // Underline draws in from the left
  ghost:
    `${focusBrand} ` +
    "text-fg-muted hover:text-fg " +
    "after:pointer-events-none after:absolute after:-z-10 after:bottom-1 after:left-3 after:right-3 after:h-px " +
    "after:origin-left after:scale-x-0 after:bg-current " +
    "after:transition-transform after:duration-300 after:ease-out " +
    "motion-reduce:after:transition-none hover:after:scale-x-100",

  danger:
    `${wipe} ` +
    `${focusBrand} ` +
    "border border-danger-line bg-card text-danger before:bg-danger " +
    "hover:border-danger hover:text-white",

  // On dark/colored backgrounds: white fill, brand-colored wipe on hover
  light:
    `${wipe} ${focusWhite} ` +
    "bg-white text-brand-red before:bg-brand-red " +
    "hover:text-white hover:shadow-lg",

  // On dark/colored backgrounds: white glass with a light sheen
  glass:
    `${sheen} ${focusWhite} ` +
    "border border-white/30 bg-white/10 text-white backdrop-blur-md " +
    "hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

type Options = {
  variant?: Variant;
  size?: Size;
};

export function buttonStyles({
  variant = "primary",
  size = "md",
}: Options = {}) {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  Options & {
    loading?: boolean;
    loadingText?: string;
    fullWidth?: boolean;
  };

export default function Button({
  variant,
  size,
  loading = false,
  loadingText,
  fullWidth = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${buttonStyles({ variant, size })} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {loading && loadingText ? loadingText : children}
      </span>
    </button>
  );
}