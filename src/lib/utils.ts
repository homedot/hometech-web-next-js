type ClassValue = string | false | null | undefined;

/** Join class names, skipping falsy values. */
export function cn(...classes: ClassValue[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

/** onInput for email boxes: an address never contains spaces, so drop them as they are typed or pasted */
export function stripSpaces(e: {
  currentTarget: {
    value: string;
    selectionStart?: number | null;
    setSelectionRange?: (start: number, end: number) => void;
  };
}) {
  // Needs type="text": email/url inputs hide leading and trailing spaces from `value`
  const input = e.currentTarget;
  const clean = input.value.replace(/\s+/g, "");
  if (clean === input.value) return;
  const caret = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\s+/g, "").length;
  input.value = clean;
  input.setSelectionRange?.(caret, caret);
}

/** onBlur for text boxes: remove leading/trailing spaces, so "   " also fails `required` */
export function trimValue(e: { currentTarget: { value: string } }) {
  const input = e.currentTarget;
  const clean = input.value.trim();
  if (clean !== input.value) input.value = clean;
}

/** name@domain.tld, with a top-level domain of at least 2 letters and no spaces */
export const isEmail = (value: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(value);

/** "+91 9876543210": country code, a space, then 6–14 digits */
export const isPhone = (value: string) => /^\+\d{1,4} \d{6,14}$/.test(value);

/** 858000 → "8.6 lakh views", 54000 → "54K views" */
export function formatViews(views: number) {
  if (views >= 100_000) return `${(views / 100_000).toFixed(1).replace(/\.0$/, "")} lakh views`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K views`;
  return `${views} views`;
}
