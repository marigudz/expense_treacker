import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Склеивает классы, убирая конфликты Tailwind. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
