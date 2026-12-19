// // /** Selling price = Sabuss cost + margin %, rounded UP to a whole naira. */
// // export function sellingPrice(costPrice: number): number {
// //   const margin = Number(process.env.DATA_MARGIN_PERCENT ?? 5);
// //   const raw = Math.round(costPrice * (100 + margin)) / 100;
// //   return Math.ceil(raw);
// // }

// // /** "MTN SME 1GB - 7 Days" -> { network: 'MTN', validity: '7 Days' }. Null for networks we don't support yet (Smile, Freedom). */
// // export function parsePlan(name: string): { network: string; validity: string | null } | null {
// //   const n = name.trim();
// //   const upper = n.toUpperCase();
// //   let network: string | null = null;
// //   if (upper.startsWith('MTN')) network = 'MTN';
// //   else if (upper.startsWith('AIRTEL')) network = 'AIRTEL';
// //   else if (upper.startsWith('GLO')) network = 'GLO';
// //   else if (upper.startsWith('9MOBILE')) network = '9MOBILE';
// //   if (!network) return null;

// //   const m = n.match(/-\s*([^-]+)$/);
// //   return { network, validity: m ? m[1].trim() : null };
// // }




// /** Selling price = provider cost + margin %, rounded UP to a whole naira. */
// export function sellingPrice(costPrice: number): number {
//   const margin = Number(process.env.DATA_MARGIN_PERCENT ?? 5);
//   const raw = Math.round(costPrice * (100 + margin)) / 100;
//   return Math.ceil(raw);
// }

// // Yangaplug biller codes look like "mtn_data": the part before "_" is the network.
// const NETWORKS: Record<string, string> = {
//   mtn: 'MTN',
//   airtel: 'AIRTEL',
//   glo: 'GLO',
//   '9mobile': '9MOBILE',
// };

// /**
//  * ("mtn_data", "Mtn SME Data - N270 - 1GB - 30 day") -> { network: 'MTN', validity: '30 day' }
//  * Null for networks we don't support yet.
//  */
// export function parseYangaplugPlan(
//   billerCode: string,
//   name: string,
// ): { network: string; validity: string | null } | null {
//   const network = NETWORKS[billerCode.split('_')[0].toLowerCase()];
//   if (!network) return null;
//   const m = name.trim().match(/-\s*([^-]+)$/);
//   return { network, validity: m ? m[1].trim() : null };
// }

// /** Old Sabuss parser, kept only so nothing else that imports it breaks. Safe to delete later. */
// export function parsePlan(name: string): { network: string; validity: string | null } | null {
//   const n = name.trim();
//   const upper = n.toUpperCase();
//   let network: string | null = null;
//   if (upper.startsWith('MTN')) network = 'MTN';
//   else if (upper.startsWith('AIRTEL')) network = 'AIRTEL';
//   else if (upper.startsWith('GLO')) network = 'GLO';
//   else if (upper.startsWith('9MOBILE')) network = '9MOBILE';
//   if (!network) return null;

//   const m = n.match(/-\s*([^-]+)$/);
//   return { network, validity: m ? m[1].trim() : null };
// }


/** Selling price = provider cost + margin %, rounded UP to a whole naira. */
export function sellingPrice(costPrice: number): number {
  const margin = Number(process.env.DATA_MARGIN_PERCENT ?? 5);
  const raw = Math.round(costPrice * (100 + margin)) / 100;
  return Math.ceil(raw);
}

// Yangaplug biller codes look like "mtn_data": the part before "_" is the network.
const NETWORKS: Record<string, string> = {
  mtn: 'MTN',
  airtel: 'AIRTEL',
  glo: 'GLO',
  '9mobile': '9MOBILE',
};

/**
 * Finds the validity anywhere in a plan name, whatever the order of the parts:
 *   "MTN - 1GB - 1 DAY - N300"              -> "1 Day"
 *   "Mtn SME Data - N270 - 1GB - 30 day"    -> "30 Days"
 *   "Airtel 2GB Weekly"                     -> "Weekly"
 * Returns null when the name has no validity at all.
 */
export function extractValidity(name: string): string | null {
  const m = name.match(/(\d+)\s*(days?|weeks?|months?|years?|hours?|hrs?)\b/i);
  if (m) {
    const n = Number(m[1]);
    const u = m[2].toLowerCase();
    const unit = u.startsWith('h') ? 'Hour' : u.startsWith('d') ? 'Day' : u.startsWith('w') ? 'Week' : u.startsWith('m') ? 'Month' : 'Year';
    return `${n} ${unit}${n === 1 ? '' : 's'}`;
  }
  const w = name.match(/\b(daily|weekly|monthly|yearly)\b/i);
  if (w) return w[1][0].toUpperCase() + w[1].slice(1).toLowerCase();
  return null;
}

/**
 * ("mtn_data", "MTN - 1GB - 1 DAY - N300") -> { network: 'MTN', validity: '1 Day' }
 * Null for networks we don't support yet.
 */
export function parseYangaplugPlan(
  billerCode: string,
  name: string,
): { network: string; validity: string | null } | null {
  const network = NETWORKS[billerCode.split('_')[0].toLowerCase()];
  if (!network) return null;
  return { network, validity: extractValidity(name) };
}

/** Old Sabuss parser, kept only so nothing else that imports it breaks. Safe to delete later. */
export function parsePlan(name: string): { network: string; validity: string | null } | null {
  const n = name.trim();
  const upper = n.toUpperCase();
  let network: string | null = null;
  if (upper.startsWith('MTN')) network = 'MTN';
  else if (upper.startsWith('AIRTEL')) network = 'AIRTEL';
  else if (upper.startsWith('GLO')) network = 'GLO';
  else if (upper.startsWith('9MOBILE')) network = '9MOBILE';
  if (!network) return null;

  const m = n.match(/-\s*([^-]+)$/);
  return { network, validity: m ? m[1].trim() : null };
}


export function parseSabussPlan(name: string): { network: string; validity: string | null } | null {
  const parsed = parsePlan(name);
  if (!parsed) return null;
  return { network: parsed.network, validity: extractValidity(name) ?? parsed.validity };
}