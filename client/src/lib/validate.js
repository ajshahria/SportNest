export const isWebAddress = (value) =>
  URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);
