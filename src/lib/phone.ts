/** Sama dengan PHONE_PATTERN backend (kontak usaha & destinasi). */
const PHONE_PATTERN = /^\+?[0-9][0-9 -]{6,28}$/;

export const PHONE_MAX_LENGTH = 30;

export const isPhone = (value: string) => PHONE_PATTERN.test(value.trim());
