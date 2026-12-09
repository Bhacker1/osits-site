/**
 * The sun over Old Saybrook, computed on the visitor's device.
 *
 * NOAA's solar position algorithm (the equations behind NOAA's Solar
 * Calculator spreadsheet, after Meeus, "Astronomical Algorithms"): no API,
 * no network. Accurate to well under a minute for sunrise and sunset at this
 * latitude; checked against PyEphem (an independent ephemeris) for every day
 * of 2026 by a script kept outside the repo.
 *
 * Plain TypeScript with erasable syntax only, so the check script can import
 * this file directly with Node's type stripping.
 */

export const OLD_SAYBROOK = { lat: 41.292, lon: -72.3762 } as const;
export const TIME_ZONE = "America/New_York";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const DAY_MS = 86_400_000;

function julianDay(ms: number): number {
  return ms / DAY_MS + 2440587.5;
}

type SunTerms = { declination: number; eqTime: number };

/** Declination (degrees) and the equation of time (minutes) at an instant. */
function sunTerms(ms: number): SunTerms {
  const T = (julianDay(ms) - 2451545) / 36525;
  const L0 = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * RAD;
  const C =
    Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * Mr) * 0.000289;
  const trueLong = L0 + C;
  const omega = (125.04 - 1934.136 * T) * RAD;
  const lambda = (trueLong - 0.00569 - 0.00478 * Math.sin(omega)) * RAD;
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = (eps0 + 0.00256 * Math.cos(omega)) * RAD;
  const declination = Math.asin(Math.sin(eps) * Math.sin(lambda)) * DEG;
  const y = Math.tan(eps / 2) ** 2;
  const L0r = L0 * RAD;
  const eqTime =
    4 *
    DEG *
    (y * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * y * y * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr));
  return { declination, eqTime };
}

/** Atmospheric refraction (degrees) to add to a geometric elevation, NOAA's piecewise fit. */
function refraction(elevation: number): number {
  if (elevation > 85) return 0;
  const te = Math.tan(elevation * RAD);
  let arcsec: number;
  if (elevation > 5) arcsec = 58.1 / te - 0.07 / te ** 3 + 0.000086 / te ** 5;
  else if (elevation > -0.575)
    arcsec = 1735 + elevation * (-518.2 + elevation * (103.4 + elevation * (-12.79 + elevation * 0.711)));
  else arcsec = -20.772 / te;
  return arcsec / 3600;
}

export type SunPosition = {
  /** Apparent altitude above the horizon, degrees (refraction included). */
  altitude: number;
  /** Compass bearing, degrees clockwise from true north. */
  azimuth: number;
};

export function sunPosition(date: Date, lat: number = OLD_SAYBROOK.lat, lon: number = OLD_SAYBROOK.lon): SunPosition {
  const ms = date.getTime();
  const { declination, eqTime } = sunTerms(ms);
  const utcMinutes = (((ms % DAY_MS) + DAY_MS) % DAY_MS) / 60000;
  const tst = (((utcMinutes + eqTime + 4 * lon) % 1440) + 1440) % 1440;
  const hourAngle = tst / 4 < 0 ? tst / 4 + 180 : tst / 4 - 180;
  const latR = lat * RAD;
  const decR = declination * RAD;
  const cosZen = Math.min(
    1,
    Math.max(-1, Math.sin(latR) * Math.sin(decR) + Math.cos(latR) * Math.cos(decR) * Math.cos(hourAngle * RAD)),
  );
  const zenith = Math.acos(cosZen);
  const elevation = 90 - zenith * DEG;
  const denom = Math.cos(latR) * Math.sin(zenith);
  let azimuth: number;
  if (Math.abs(denom) > 1e-9) {
    const cosAz = Math.min(1, Math.max(-1, (Math.sin(latR) * Math.cos(zenith) - Math.sin(decR)) / denom));
    const a = Math.acos(cosAz) * DEG;
    azimuth = hourAngle > 0 ? (a + 180) % 360 : (540 - a) % 360;
  } else {
    azimuth = lat > 0 ? 180 : 0;
  }
  return { altitude: elevation + refraction(elevation), azimuth };
}

/** Year, month (1–12) and day of an instant on the calendar in Old Saybrook. */
export function localDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export type SunDay = {
  sunrise: Date;
  solarNoon: Date;
  sunset: Date;
};

/**
 * Sunrise, solar noon and sunset for a calendar date (as seen in Old
 * Saybrook). Sunrise/sunset use the standard 90.833° zenith (refraction plus
 * the sun's radius) and are refined by recomputing the sun's terms at each
 * estimate, so the declination is the one at the event, not at noon.
 */
export function sunDay(
  year: number,
  month: number,
  day: number,
  lat: number = OLD_SAYBROOK.lat,
  lon: number = OLD_SAYBROOK.lon,
): SunDay {
  const midnightUtc = Date.UTC(year, month - 1, day);
  const latR = lat * RAD;

  const noonAt = (guessMs: number) => midnightUtc + (720 - 4 * lon - sunTerms(guessMs).eqTime) * 60000;
  let noon = noonAt(midnightUtc + (720 - 4 * lon) * 60000);
  noon = noonAt(noon);

  const event = (sign: 1 | -1) => {
    let t = noon;
    for (let i = 0; i < 3; i++) {
      const { declination, eqTime } = sunTerms(t);
      const decR = declination * RAD;
      const cosH = Math.cos(90.833 * RAD) / (Math.cos(latR) * Math.cos(decR)) - Math.tan(latR) * Math.tan(decR);
      const H = Math.acos(Math.min(1, Math.max(-1, cosH))) * DEG;
      t = midnightUtc + (720 - 4 * lon - eqTime + sign * 4 * H) * 60000;
    }
    return t;
  };

  return { sunrise: new Date(event(-1)), solarNoon: new Date(noon), sunset: new Date(event(1)) };
}

/** Today's sun in Old Saybrook (today = the calendar date there right now). */
export function sunToday(now: Date = new Date()): SunDay {
  const { year, month, day } = localDateParts(now);
  return sunDay(year, month, day);
}

const timeFormat = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });

/** "6:09 pm", in Old Saybrook's time. */
export function formatClock(date: Date): string {
  return timeFormat.format(date).replace(/ |\s/g, " ").replace("AM", "am").replace("PM", "pm");
}

/**
 * The next sunrise or sunset after `now`: the one the live chip names.
 * After today's sunset that is tomorrow's sunrise.
 */
export function nextSunEvent(now: Date = new Date()): { kind: "sunrise" | "sunset"; at: Date } {
  const today = sunToday(now);
  if (now < today.sunrise) return { kind: "sunrise", at: today.sunrise };
  if (now < today.sunset) return { kind: "sunset", at: today.sunset };
  const tomorrow = sunToday(new Date(now.getTime() + DAY_MS));
  return { kind: "sunrise", at: tomorrow.sunrise };
}
