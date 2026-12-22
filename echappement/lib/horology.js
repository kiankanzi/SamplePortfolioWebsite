/*
  The arithmetic behind the Complications page. Pure functions, no dates read from the clock,
  covered by scripts/test-horology.mjs.
*/
const RAD = Math.PI / 180;
const DAY = 86400000;
export const LUNATION = 29.530588853; // mean synodic month in days

const wrap = (x, m) => ((x % m) + m) % m;

/*
  Phase of the Moon, after Meeus, Astronomical Algorithms, ch. 48.
  phase 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter; lit = share of the disc in sunlight.
*/
export function moonPhase(ms) {
  const T = (ms / DAY + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const s = (d) => Math.sin(d * RAD);
  // i: the angle Sun, Moon, Earth.
  const i = 180 - D - 6.289 * s(Mp) + 2.1 * s(M) - 1.274 * s(2 * D - Mp) - 0.658 * s(2 * D) - 0.214 * s(2 * Mp) - 0.11 * s(D);
  return { phase: wrap(180 - i, 360) / 360, lit: (1 + Math.cos(i * RAD)) / 2 };
}

export function phaseName(phase) {
  if (phase < 0.025 || phase > 0.975) return "New moon";
  if (phase < 0.225) return "Waxing crescent";
  if (phase < 0.275) return "First quarter";
  if (phase < 0.475) return "Waxing gibbous";
  if (phase < 0.525) return "Full moon";
  if (phase < 0.725) return "Waning gibbous";
  if (phase < 0.775) return "Last quarter";
  return "Waning crescent";
}

/*
  A moon disc carries two moons and is pushed one tooth a day, so half its teeth make a month.
  Returns how many days it is ahead of (+) or behind (−) the sky after some years.
*/
export function moonDrift(daysPerMoon, years) {
  const days = years * 365.2425;
  return (days * (LUNATION - daysPerMoon)) / daysPerMoon;
}
// Years until that error reaches one day.
export const moonYearsPerDay = (daysPerMoon) => daysPerMoon / Math.abs(LUNATION - daysPerMoon) / 365.2425;

/* ---------------------------------------------------------------- Calendars */

export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
// A perpetual calendar reads a 48-month cam, so to the watch every fourth year is a leap year.
const camDays = (y, m) => (m === 1 ? (y % 4 === 0 ? 29 : 28) : daysInMonth(y, m));
const annualDays = (y, m) => (m === 1 ? 30 : daysInMonth(y, m));

export function nextDay({ y, m, d }, length = daysInMonth) {
  if (d < length(y, m)) return { y, m, d: d + 1 };
  return m === 11 ? { y: y + 1, m: 0, d: 1 } : { y, m: m + 1, d: 1 };
}

// What three kinds of calendar watch show on the morning after a (correctly set) date.
export function nextShown(date) {
  return {
    sky: nextDay(date),
    simple: nextDay(date, () => 31).d,
    annual: nextDay(date, annualDays).d,
    perpetual: nextDay(date, camDays).d,
  };
}

export const weekday = ({ y, m, d }) => new Date(Date.UTC(y, m, d)).getUTCDay();

/* ---------------------------------------------------------------- Time zones */

// Wall-clock time in a zone: minutes since midnight, and the day as a UTC timestamp to compare dates.
export function zoneTime(ms, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" })
      .formatToParts(ms)
      .map((p) => [p.type, Number(p.value)]),
  );
  return { minutes: parts.hour * 60 + parts.minute, seconds: parts.second, day: Date.UTC(parts.year, parts.month - 1, parts.day) };
}

// Average speed over one kilometre (or mile), as read on a tachymeter scale.
export const tachymeter = (seconds) => (seconds >= 7.2 && seconds <= 60 ? 3600 / seconds : null);
