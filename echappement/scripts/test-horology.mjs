// node scripts/test-horology.mjs — checks the Complications arithmetic against known dates.
import assert from "node:assert/strict";
import { daysInMonth, moonDrift, moonPhase, moonYearsPerDay, nextShown, phaseName, tachymeter, weekday, zoneTime } from "../lib/horology.js";

// Published times of new and full moons (UTC).
const near = (iso, target) => {
  const { phase } = moonPhase(Date.parse(iso));
  const off = Math.abs(((phase - target + 1.5) % 1) - 0.5) * 29.53 * 24;
  assert.ok(off < 1.5, `${iso}: ${off.toFixed(2)} h from ${target}`);
};
near("2000-01-06T18:14Z", 0);
near("2017-08-21T18:30Z", 0);
near("2024-04-08T18:21Z", 0);
near("2024-04-23T23:49Z", 0.5);
near("2025-03-14T06:55Z", 0.5);
near("2024-04-15T19:13Z", 0.25);
near("2024-05-01T11:27Z", 0.75);
assert.equal(phaseName(moonPhase(Date.parse("2024-04-23T23:49Z")).phase), "Full moon");
assert.ok(moonPhase(Date.parse("2024-04-23T23:49Z")).lit > 0.99);

// 59 teeth: a day out in about 2.6 years. 135 teeth: about 122 years.
assert.ok(Math.abs(moonYearsPerDay(29.5) - 2.6) < 0.1);
assert.ok(Math.abs(moonYearsPerDay(29.53125) - 122) < 1.5);
assert.ok(Math.abs(Math.abs(moonDrift(29.5, moonYearsPerDay(29.5))) - 1) < 1e-6);

const shown = (y, m, d) => { const n = nextShown({ y, m, d }); return [n.sky.d, n.simple, n.annual, n.perpetual]; };
assert.deepEqual(shown(2026, 3, 30), [1, 31, 1, 1]); // 30 April
assert.deepEqual(shown(2027, 1, 28), [1, 29, 29, 1]); // 28 February, common year
assert.deepEqual(shown(2028, 1, 28), [29, 29, 29, 29]); // leap year
assert.deepEqual(shown(2028, 1, 29), [1, 30, 30, 1]);
assert.deepEqual(shown(2100, 1, 28), [1, 29, 29, 29]); // the exception
assert.deepEqual(shown(2026, 11, 31), [1, 1, 1, 1]);
assert.equal(daysInMonth(2000, 1), 29);
assert.equal(weekday({ y: 2026, m: 11, d: 22 }), 2);

const t = Date.parse("2026-01-15T12:00:00Z");
assert.equal(zoneTime(t, "Asia/Kolkata").minutes, 17 * 60 + 30);
assert.equal(zoneTime(t, "America/New_York").minutes, 7 * 60);
assert.equal(zoneTime(t, "Pacific/Auckland").day - zoneTime(t, "Europe/London").day, 86400000);

assert.equal(tachymeter(30), 120);
assert.equal(tachymeter(5), null);
console.log("horology: all checks passed");
