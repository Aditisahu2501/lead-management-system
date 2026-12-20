// Deterministic dd/mm/yyyy from an ISO date or timestamp (same output on server and browser)
export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};