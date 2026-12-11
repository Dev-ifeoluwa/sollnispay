// Weights add up to 100.
// identity (BVN), twoFactor and biometric are not built yet, so they add 0 for now.
// Until then the most a user can reach is 50%.
export const COMPLETION_WEIGHTS = {
  account: 10, // having an account at all
  address: 15, // address + city + state
  dateOfBirth: 10,
  pin: 15,
  identity: 30, // BVN verified (later)
  twoFactor: 10, // later
  biometric: 10, // later
} as const;

type CompletionInput = {
  address?: string | null;
  city?: string | null;
  state?: string | null;
  dateOfBirth?: Date | null;
  transactionPin?: string | null;
};

export function calcCompletion(u: CompletionInput): number {
  let score = COMPLETION_WEIGHTS.account;
  if (u.address && u.city && u.state) score += COMPLETION_WEIGHTS.address;
  if (u.dateOfBirth) score += COMPLETION_WEIGHTS.dateOfBirth;
  if (u.transactionPin) score += COMPLETION_WEIGHTS.pin;
  return score;
}