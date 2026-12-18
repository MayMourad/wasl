// Deterministic generator for the WASL synthetic AI & robotics demand fixture (schemaVersion 1).
// Run: npm run generate:data  → writes src/data/simulated/requests.json
// All records are SIMULATED. They are not survey findings or measured demand.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'src', 'data', 'simulated', 'requests.json');

// Simple seeded PRNG (mulberry32) so the dataset is reproducible.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261218);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

const communities = [
  { id: 'MZ', count: 30, travelBase: [14, 18, 22, 16, 20, 18] },
  { id: 'LIW', count: 24, travelBase: [55, 60, 65, 60] },
  { id: 'GHY', count: 18, travelBase: [35, 40, 45, 40] },
  { id: 'DHN', count: 17, travelBase: [10, 15, 20, 15] },
  { id: 'MRF', count: 13, travelBase: [50, 55, 60, 55] },
  { id: 'SIL', count: 10, travelBase: [80, 85, 90, 85] },
  { id: 'DLM', count: 8, travelBase: [150, 160, 170, 160] },
];

const pad = (n) => String(n).padStart(3, '0');
const baseDate = Date.UTC(2026, 11, 1, 8, 0, 0);
const iso = (i) => new Date(baseDate + i * 37 * 60 * 1000).toISOString();

function barriersFor(r) {
  const b = [];
  if (r.maxTravelMin !== null && r.maxTravelMin < 90) b.push('distance');
  if (r.hasTransport === false) b.push('transport');
  if (r.availability !== null && r.availability.length <= 1) b.push('schedule');
  if (r.needsStepFreeAccess) b.push('accessibility');
  if (b.length === 0) b.push('information');
  return b;
}

/**
 * Madinat Zayed cohort (DEMO-L001–030) uses explicit synthetic accessibility and
 * scheduling flags (report p.13) so that the engine *derives* reach:
 *   centralised (150 min, transport provided, weekend)  → L001–018
 *   local hub (20 min, own transport, weekday afternoon) → L001–026
 *   hybrid at school (10 min, school transport, school day) → L001–028
 */
function mzFlags(n) {
  if (n <= 18) return { maxTravelMin: 180, hasTransport: true, availability: ['weekend', 'weekday-pm', 'school-day'] };
  if (n <= 26) return { maxTravelMin: 45, hasTransport: true, availability: ['weekday-pm', 'school-day'] };
  if (n <= 28) return { maxTravelMin: 45, hasTransport: false, availability: ['weekday-pm', 'school-day'] };
  if (n === 29) return { maxTravelMin: 45, hasTransport: true, availability: ['weekend'] };
  return { maxTravelMin: 30, hasTransport: true, availability: ['evening'] };
}

const requests = [];
let learnerNo = 0;
let seq = 0;
for (const c of communities) {
  for (let k = 0; k < c.count; k++) {
    learnerNo += 1;
    seq += 1;
    const grade = 9 + (k % 4);
    let flags;
    if (c.id === 'MZ') flags = mzFlags(k + 1);
    else if (c.id === 'LIW') {
      // 14 learners can reach the Liwa demo club on weekday afternoons; club has 8 seats.
      flags = k < 14
        ? { maxTravelMin: 30, hasTransport: true, availability: ['weekday-pm', 'weekend'] }
        : { maxTravelMin: pick([20, 30]), hasTransport: k % 2 === 0, availability: ['weekend'] };
    } else if (c.id === 'DHN') {
      flags = { maxTravelMin: 30, hasTransport: true, availability: ['weekday-pm', 'school-day'] };
    } else if (c.id === 'DLM') {
      // Two Dalma learners have unknown availability → unknown demand status (X).
      flags = k < 2
        ? { maxTravelMin: 20, hasTransport: true, availability: null }
        : { maxTravelMin: 20, hasTransport: rand() > 0.5, availability: ['school-day'] };
    } else {
      flags = {
        maxTravelMin: pick([30, 45, 60]),
        hasTransport: rand() > 0.35,
        availability: rand() > 0.5 ? ['weekday-pm', 'weekend'] : ['weekend'],
      };
    }
    const r = {
      id: `REQ-${pad(seq)}`,
      learnerId: `DEMO-L${pad(learnerNo)}`,
      communityId: c.id,
      grade,
      topicId: 'TOP-AIR',
      templateId: 'PRG-AIR-001',
      barriers: [],
      preferredFormats: c.id === 'DLM' ? ['remote', 'hybrid', 'in-person'] : ['in-person', 'hybrid'],
      maxTravelMin: flags.maxTravelMin,
      hasTransport: flags.hasTransport,
      availability: flags.availability,
      needsStepFreeAccess: c.id === 'MZ' ? false : k === 3,
      maxFeeAed: c.id === 'MZ' ? 0 : pick([0, 0, 50]),
      travelToProvisionMin: c.travelBase[k % c.travelBase.length],
      createdAt: iso(seq),
      mode: 'synthetic',
      state: 'active',
      origin: 'simulated',
    };
    r.barriers = barriersFor(r);
    requests.push(r);
  }
}

// Two earlier, superseded submissions by the same learners (same learner + topic + mode).
// Deduplication keeps only the latest; these must never inflate demand.
const dupes = [
  { ...requests[4], id: 'REQ-D01', createdAt: new Date(baseDate - 86400000).toISOString(), maxTravelMin: 60, availability: ['weekend'] },
  { ...requests[40], id: 'REQ-D02', createdAt: new Date(baseDate - 2 * 86400000).toISOString(), hasTransport: false },
];

const payload = {
  schemaVersion: 1,
  datasetId: 'SYN-01',
  mode: 'synthetic',
  generatedBy: 'scripts/generate-synthetic.mjs (seed 20261218)',
  notice: 'Entirely synthetic demonstration requests. Not survey findings, measured demand or verified community statistics.',
  records: [...dupes, ...requests],
};
writeFileSync(out, JSON.stringify(payload, null, 2) + '\n');
console.log(`Wrote ${payload.records.length} records (${requests.length} unique learners) → ${out}`);
