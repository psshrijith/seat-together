// True for a list like [3, 7]: not empty, whole numbers, and no number twice
export function isListOfIds(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(Number.isInteger) &&
    new Set(value).size === value.length
  );
}
