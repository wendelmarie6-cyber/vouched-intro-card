// The handful of class strings that appear on more than one page. Not a
// design system — just the places where two pages must look the same and
// would otherwise drift. Colours and fonts come from the tokens in
// app/globals.css (the Revenue without Noise palette).
export const pageClass = "mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16";
export const pageTitleClass = "font-serif text-3xl font-medium leading-tight sm:text-4xl";
export const sectionTitleClass = "font-serif text-xl font-medium";
export const mutedTextClass = "text-muted-fg";
export const errorTextClass = "text-sm text-danger";
export const labelClass = "text-sm font-medium text-paper";
export const inputClass =
  "mt-2 w-full rounded-md border border-input bg-card px-3 py-2.5 text-paper transition-colors placeholder:text-muted-fg/70 focus:border-brand-light focus:outline-none";
export const primaryButtonClass =
  "rounded-md bg-brand px-4 py-2.5 font-semibold text-ink transition-colors hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light disabled:cursor-not-allowed disabled:opacity-50";
export const quietButtonClass =
  "rounded-md border border-input px-4 py-2.5 font-medium transition-colors hover:border-brand-light hover:text-brand-light disabled:cursor-not-allowed disabled:opacity-50";
export const dangerButtonClass =
  "rounded-md border border-danger px-4 py-2.5 font-medium text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-50";
export const linkClass = "text-brand-light underline underline-offset-4 hover:no-underline";
export const tileClass =
  "block rounded-lg border border-line bg-card p-5 transition-colors hover:border-brand";
