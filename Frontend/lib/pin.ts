// Same "too easy to guess" rule the backend enforces in pin-policy.ts.
// The backend is the real gatekeeper; this only gives the user a quick warning.
export const isWeakPin = (pin: string): boolean => {
  const d = pin.split("").map(Number);
  const allSame = /^(\d)\1{3}$/.test(pin); // 1111
  const repeatedPair = /^(\d\d)\1$/.test(pin); // 1212
  const ascending = d.every((x, i) => i === 0 || x === d[i - 1] + 1); // 1234
  const descending = d.every((x, i) => i === 0 || x === d[i - 1] - 1); // 4321
  return allSame || repeatedPair || ascending || descending;
};