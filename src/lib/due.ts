import { cadenceLabel, type Cadence } from "@/data/schedule";
import { daysBetween, formatWhen, shiftIso, shiftYears, todayIso } from "@/lib/date";
import type { DoneMark } from "@/lib/store";

const RETORQUE_MILES = [5, 10, 25, 50] as const;
/** Keep a missed 50-mile check on screen for another 100 miles, then stop. */
const RETORQUE_KEEP = 150;

export function readLugAck(value: unknown): number {
  return value === 5 || value === 10 || value === 25 || value === 50 ? value : 0;
}

export function keptLugAck(wheelOff: number | null, odo: number, value: unknown): number {
  const ack = readLugAck(value);
  if (!ack) return 0;
  if (wheelOff != null) return ack;
  if (odo > 0 && odo < RETORQUE_KEEP) return ack;
  return 0;
}

export function settleLug(wheelOff: number | null, odo: number, ack: number) {
  const kept = settledWheel(wheelOff, odo);
  if (wheelOff != null && kept == null) return { wheelOff: null, lugAck: 0 };
  return { wheelOff: kept, lugAck: keptLugAck(kept, odo, ack) };
}

export function previousLugAck(ack: number): number {
  if (ack === 50) return 25;
  if (ack === 25) return 10;
  if (ack === 10) return 5;
  return 0;
}

export function settledWheel(start: unknown, odo: number): number | null {
  if (typeof start !== "number" || !Number.isFinite(start) || start < 0) return null;
  if (odo >= start + RETORQUE_KEEP) return null;
  return start;
}

export function nextLugStage(ack: number): 5 | 10 | 25 | 50 | null {
  return RETORQUE_MILES.find((miles) => miles > ack) ?? null;
}

export function retorqueDue(start: number | null, odo: number, ack = 0) {
  if (start === null) return [];
  return RETORQUE_MILES.filter((miles) => miles > ack && odo < start + miles).map((miles) => ({
    miles,
    at: start + miles,
    left: Math.max(0, start + miles - odo),
  }));
}

/** Where the 5 / 10 / 25 / 50 count starts. A trailer still near those first miles counts from 0 until a stage is marked. */
export function retorqueOrigin(wheelOff: number | null, odo: number, marked: boolean, ack = 0): number | null {
  if (!(odo > 0)) return null;
  if (ack >= 50) return null;
  if (wheelOff != null && wheelOff >= 0 && odo < wheelOff + RETORQUE_KEEP) return wheelOff;
  if (wheelOff != null) return null;
  if (marked && ack === 0) return null;
  if (odo < RETORQUE_KEEP) return 0;
  return null;
}

export function retorqueWatch(wheelOff: number | null, odo: number, marked: boolean, ack = 0) {
  const start = retorqueOrigin(wheelOff, odo, marked, ack);
  const current = start == null ? null : nextLugStage(ack);
  const upcoming = retorqueDue(start, odo, ack);
  const missed =
    start == null
      ? []
      : RETORQUE_MILES.filter((miles) => miles > ack && odo >= start + miles).map((miles) => ({
          miles,
          at: start + miles,
          left: 0,
        }));
  return { start, upcoming, missed, current };
}

function ageDays(iso: string) {
  return daysBetween(iso, todayIso());
}

function nextDateIso(cadence: Cadence, mark: DoneMark): string | null {
  if (cadence.type === "days") return shiftIso(mark.iso, cadence.every);
  if (cadence.type === "years") return shiftYears(mark.iso, cadence.every);
  if (cadence.type === "season") return shiftIso(mark.iso, 180);
  if (cadence.type === "miles" && cadence.alsoDays) return shiftIso(mark.iso, cadence.alsoDays);
  return null;
}

/** The one calendar date for this job. Null for trip items, mile-only jobs, and anything not yet marked. */
export function calendarDate(cadence: Cadence, mark: DoneMark | undefined): string | null {
  if (!mark) return null;
  if (cadence.type === "trip") return null;
  if (cadence.type === "miles" && !cadence.alsoDays) return null;
  return nextDateIso(cadence, mark);
}

function nextMilesLeft(cadence: Cadence, mark: DoneMark, odo: number): number | null {
  if (cadence.type !== "miles" || !(mark.miles > 0) || !(odo > 0)) return null;
  return mark.miles + cadence.every - odo;
}

export function dueOf(
  cadence: Cadence,
  mark: DoneMark | undefined,
  odo: number,
): "trip" | "unset" | "ok" | "due" {
  if (cadence.type === "trip") return "trip";
  if (!mark) return "unset";
  const today = todayIso();
  const dateDue = (iso: string | null) => {
    if (!iso) return null;
    return today >= iso;
  };
  if (cadence.type === "days") {
    const due = dateDue(shiftIso(mark.iso, cadence.every));
    return due == null ? "unset" : due ? "due" : "ok";
  }
  if (cadence.type === "years") {
    const due = dateDue(shiftYears(mark.iso, cadence.every));
    return due == null ? "unset" : due ? "due" : "ok";
  }
  if (cadence.type === "season") {
    const due = dateDue(shiftIso(mark.iso, 180));
    return due == null ? "unset" : due ? "due" : "ok";
  }
  const byMiles = odo > 0 && mark.miles > 0 && odo - mark.miles >= cadence.every;
  const byDays = cadence.alsoDays ? dateDue(shiftIso(mark.iso, cadence.alsoDays)) : false;
  if (byDays == null && !byMiles) return "unset";
  return byMiles || byDays ? "due" : "ok";
}

export function dueWhy(cadence: Cadence, mark: DoneMark | undefined, odo: number) {
  const state = dueOf(cadence, mark, odo);
  const label = cadenceLabel(cadence);
  if (state === "unset" && cadence.type === "miles") return `No start mileage · ${label}`;
  if (state === "unset") return `No date yet · ${label}`;
  if (state === "ok") return `OK · ${label}`;
  if (state !== "due" || !mark) return label;
  const age = ageDays(mark.iso);
  if (cadence.type === "miles") {
    const miles = odo > 0 && mark.miles > 0 ? odo - mark.miles : 0;
    const byMiles = mark.miles > 0 && miles >= cadence.every;
    const byDays = cadence.alsoDays != null && age != null && age >= cadence.alsoDays;
    if (byMiles && byDays) return `Due · ${miles.toLocaleString()} miles and ${age} days`;
    if (byMiles) return `Due · ${miles.toLocaleString()} miles`;
    if (byDays && age != null) return `Due · ${age} days`;
  }
  if (age != null && age >= 0) return `Due · ${age} days`;
  return `Due · ${label}`;
}

/** The next mile reading or calendar date from the last mark. Null once that limit has passed. */
export function nextDue(cadence: Cadence, mark: DoneMark | undefined, odo: number): string | null {
  if (cadence.type === "trip") return null;
  if (!mark || dueOf(cadence, mark, odo) !== "ok") return null;
  const when = nextDateIso(cadence, mark);
  const dateText = when ? formatWhen(when) : null;
  if (cadence.type === "days" || cadence.type === "years" || cadence.type === "season") {
    return dateText ? `Next ${dateText}` : null;
  }
  if (cadence.type !== "miles") return null;
  const left = nextMilesLeft(cadence, mark, odo);
  const at = mark.miles > 0 ? mark.miles + cadence.every : null;
  const mileText =
    at == null || left == null || left <= 0
      ? null
      : `Next ${at.toLocaleString()} mi · ${left.toLocaleString()} left`;
  if (dateText && mileText) return `${mileText} or ${dateText}`;
  return mileText ?? (dateText ? `Next ${dateText}` : null);
}

/** Calendar days until the next date, while the job is still ahead. */
export function daysUntilNext(cadence: Cadence, mark: DoneMark | undefined, odo: number): number | null {
  if (!mark || dueOf(cadence, mark, odo) !== "ok") return null;
  const when = nextDateIso(cadence, mark);
  const left = when ? daysBetween(todayIso(), when) : null;
  return left != null && left > 0 ? left : null;
}

/** Last completion and the next date and miles. Nulls stay off the card. Intervals are the ones already on the job. */
export function serviceWindow(cadence: Cadence, mark: DoneMark | undefined, _odo: number) {
  const lastDate = mark ? formatWhen(mark.iso) : null;
  const lastMiles = mark && mark.miles > 0 ? `${mark.miles.toLocaleString()} mi` : null;
  const when = mark ? nextDateIso(cadence, mark) : null;
  const nextDate = when ? formatWhen(when) : null;
  let nextMiles: string | null = null;
  if (cadence.type === "miles") {
    if (mark && mark.miles > 0) nextMiles = `${(mark.miles + cadence.every).toLocaleString()} mi`;
  }
  return { lastDate, lastMiles, nextDate, nextMiles };
}

/** Overdue, the 30-day window, the 500-mile window, a recent mark, or no mark. A job is in only one of these. */
export function maintainBand(
  cadence: Cadence,
  mark: DoneMark | undefined,
  odo: number,
): "overdue" | "days" | "miles" | "recent" | "none" | "later" | "trip" {
  if (cadence.type === "trip") return "trip";
  if (dueOf(cadence, mark, odo) === "due") return "overdue";
  if (!mark) return "none";
  const left = soonLeft(cadence, mark, odo);
  if (left?.days != null) return "days";
  if (left?.miles != null) return "miles";
  const age = daysBetween(mark.iso, todayIso());
  if (age != null && age >= 0 && age <= 90) return "recent";
  return "later";
}

/**
 * The job that should sit on the Next due card.
 * Overdue first, then the soonest date still ahead. Trip items, including lug re-torque, are not in this list.
 */
export function pickNextTask(
  rows: { id: string; cadence: Cadence; mark: DoneMark | undefined }[],
  odo: number,
): { id: string; why: "due" | "soon" | "next" } | null {
  let best: { id: string; why: "due" | "soon" | "next"; key: number } | null = null;
  for (const row of rows) {
    const rank = rankDue(row.cadence, row.mark, odo);
    if (!rank) continue;
    if (!best || rank.key < best.key) best = { id: row.id, why: rank.why, key: rank.key };
  }
  return best ? { id: best.id, why: best.why } : null;
}

function rankDue(cadence: Cadence, mark: DoneMark | undefined, odo: number): { why: "due" | "soon" | "next"; key: number } | null {
  if (cadence.type === "trip") return null;
  if (!mark) return null;
  const state = dueOf(cadence, mark, odo);
  if (state !== "due" && state !== "ok") return null;
  const when = nextDateIso(cadence, mark);
  const daysLeft = when ? daysBetween(todayIso(), when) : null;
  const milesLeft = nextMilesLeft(cadence, mark, odo);
  if (state === "due") {
    const pastDays = daysLeft != null && daysLeft <= 0 ? -daysLeft : 0;
    const pastMiles = milesLeft != null && milesLeft <= 0 ? -milesLeft : 0;
    return { why: "due", key: -(pastDays * 1_000_000 + pastMiles) };
  }
  const dayScore = daysLeft != null && daysLeft > 0 ? daysLeft : null;
  const mileScore = milesLeft != null && milesLeft > 0 ? milesLeft : null;
  if (dayScore == null && mileScore == null) return null;
  const why = dueSoon(cadence, mark, odo) ? "soon" : "next";
  if (dayScore != null) return { why, key: 1_000_000 + dayScore };
  return { why, key: 2_000_000 + (mileScore ?? 0) };
}

/**
 * Still inside a longer interval, and inside the last 30 days or the last 500 miles.
 * A monthly job is not "soon" the day it is marked. It stays OK until it is due.
 */
export function dueSoon(cadence: Cadence, mark: DoneMark | undefined, odo: number) {
  return soonLeft(cadence, mark, odo) != null;
}

/** What put the job in the soon window. Null when it is not in that window. */
export function soonWhy(cadence: Cadence, mark: DoneMark | undefined, odo: number) {
  const left = soonLeft(cadence, mark, odo);
  if (!left) return null;
  const parts: string[] = [];
  if (left.days != null) parts.push(`${left.days} days left`);
  if (left.miles != null) parts.push(`${left.miles.toLocaleString()} miles left`);
  return parts.join(" · ");
}

function soonLeft(cadence: Cadence, mark: DoneMark | undefined, odo: number): { days: number | null; miles: number | null } | null {
  if (dueOf(cadence, mark, odo) !== "ok" || !mark) return null;
  const span =
    cadence.type === "days" ? cadence.every : cadence.type === "years" ? cadence.every * 365 : cadence.type === "season" ? 180 : cadence.type === "miles" ? cadence.alsoDays ?? 0 : 0;
  const when = nextDateIso(cadence, mark);
  const left = when ? daysBetween(todayIso(), when) : null;
  const days = span > 30 && left != null && left > 0 && left <= 30 ? left : null;
  if (cadence.type !== "miles") return days == null ? null : { days, miles: null };
  const milesLeft = nextMilesLeft(cadence, mark, odo);
  const miles = cadence.every > 500 && milesLeft != null && milesLeft > 0 && milesLeft <= 500 ? milesLeft : null;
  if (days == null && miles == null) return null;
  return { days, miles };
}
