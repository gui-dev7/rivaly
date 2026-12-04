/** Junta classes, ignorando valores falsos. (Evita uma dependência só para isso.) */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
