const two = (n: number) => String(n).padStart(2, "0");

/** dd-mm-yyyy, day first. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()}`;
}
