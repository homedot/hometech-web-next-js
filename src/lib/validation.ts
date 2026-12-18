import { isEmail } from "./utils";

/** Field rules shared by the contact and careers forms. Each returns a warning, or undefined when valid. */

export const requiredText = (message: string) => (value: string) => (value.trim() ? undefined : message);

export const personName = (value: string) => {
  const v = value.trim();
  if (!v) return "Please enter your full name.";
  if (!/\p{L}/u.test(v)) return "Your name should contain letters.";
  if (v.replace(/[^\p{L}]/gu, "").length < 2) return "Please enter your full name.";
  return undefined;
};

export const email = (value: string) => {
  const v = value.trim();
  if (!v) return "Please enter your email address.";
  return isEmail(v) ? undefined : "Enter a valid email address, like name@company.com.";
};

/** Optional link: empty is fine, otherwise it must be a full web address */
export const optionalUrl = (value: string) => {
  const v = value.trim();
  if (!v) return undefined;
  try {
    const url = new URL(v);
    if ((url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".")) return undefined;
  } catch {}
  return "Enter a full link, like https://linkedin.com/in/your-name.";
};
