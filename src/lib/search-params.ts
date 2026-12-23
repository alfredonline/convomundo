// A repeated URL parameter (?q=a&q=b) arrives as an array; use the first value.
export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
