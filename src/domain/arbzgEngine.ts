import { z } from "zod";
import type {
  Cents,
  EmployeeProfile,
  EvaluatedShift,
  Locale,
  PayrollSummary,
  ShiftEntry,
  ShiftViolationCode,
} from "./types";

export const NewShiftSchema = z.object({
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  breakMinutes: z.number().min(0).max(180),
  isNightShift: z.boolean(),
  isSunday: z.boolean(),
});

export function toCents(amount: number): Cents {
  return Math.round(amount) as Cents;
}

export function formatEur(cents: Cents, locale: Locale): string {
  return (cents / 100).toLocaleString(locale === "de" ? "de-DE" : "en-US", {
    style: "currency",
    currency: "EUR",
  });
}

export const EMPLOYEES: readonly EmployeeProfile[] = [
  {
    id: "emp-klein",
    staffCode: "10041",
    name: "Lukas Klein",
    department: "IT-Systems",
    hourlyRateCents: toCents(3400),
    weeklyTargetHours: 40,
  },
  {
    id: "emp-bauer",
    staffCode: "10082",
    name: "Elena Bauer",
    department: "Montage",
    hourlyRateCents: toCents(2850),
    weeklyTargetHours: 38,
  },
  {
    id: "emp-richter",
    staffCode: "10115",
    name: "Jonas Richter",
    department: "Logistik",
    hourlyRateCents: toCents(2550),
    weeklyTargetHours: 40,
  },
];

export const INITIAL_SHIFTS: readonly ShiftEntry[] = [
  {
    id: "sh-1",
    employeeId: "emp-klein",
    dateIso: "2026-12-07",
    startTime: "08:00",
    endTime: "16:30",
    breakMinutes: 30,
    isNightShift: false,
    isSunday: false,
  },
  {
    id: "sh-2",
    employeeId: "emp-klein",
    dateIso: "2026-12-08",
    startTime: "08:30",
    endTime: "18:00",
    breakMinutes: 45,
    isNightShift: false,
    isSunday: false,
  },
  {
    id: "sh-3",
    employeeId: "emp-bauer",
    dateIso: "2026-12-07",
    startTime: "06:00",
    endTime: "15:00",
    breakMinutes: 45,
    isNightShift: false,
    isSunday: false,
  },
  {
    id: "sh-4",
    employeeId: "emp-bauer",
    dateIso: "2026-12-08",
    startTime: "22:00",
    endTime: "06:00",
    breakMinutes: 45,
    isNightShift: true,
    isSunday: false,
  },
  {
    id: "sh-5",
    employeeId: "emp-richter",
    dateIso: "2026-12-06",
    startTime: "09:00",
    endTime: "17:30",
    breakMinutes: 30,
    isNightShift: false,
    isSunday: true,
  },
];

function parseMinutes(hhmm: string): number {
  const [hStr = "0", mStr = "0"] = hhmm.split(":");
  return Number(hStr) * 60 + Number(mStr);
}

function toTimestampMin(dateIso: string, hhmm: string, crossMidnight: boolean): number {
  const dayMs = Date.parse(`${dateIso}T00:00:00Z`);
  const baseMin = Math.floor(dayMs / 60000);
  return baseMin + parseMinutes(hhmm) + (crossMidnight ? 1440 : 0);
}

/**
 * Evaluates German Working Time Act rules (§3 Max 10h, §4 Statutory Break, §5 11h Rest)
 * and calculates exact Integer-Cent base pay + night/Sunday surcharges.
 */
export function evaluateEmployeeShifts(
  employee: EmployeeProfile,
  shifts: readonly ShiftEntry[],
): PayrollSummary {
  const ordered = [...shifts]
    .filter((s) => s.employeeId === employee.id)
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso) || a.startTime.localeCompare(b.startTime));

  const evaluated: EvaluatedShift[] = [];
  let prevEndAbsoluteMin: number | null = null;

  for (const shift of ordered) {
    const startMin = parseMinutes(shift.startTime);
    const rawEndMin = parseMinutes(shift.endTime);
    const crossesMidnight = rawEndMin <= startMin;
    const grossMinutes = crossesMidnight ? rawEndMin + 1440 - startMin : rawEndMin - startMin;
    const netMinutes = Math.max(0, grossMinutes - shift.breakMinutes);

    const violations: ShiftViolationCode[] = [];

    // §3 ArbZG: absolute daily cap 10h (600 min net work)
    if (netMinutes > 600) {
      violations.push("ARBZG_3_MAX_10H");
    }

    // §4 ArbZG: > 6h requires >= 30m break; > 9h requires >= 45m break
    if ((netMinutes > 540 && shift.breakMinutes < 45) || (netMinutes > 360 && shift.breakMinutes < 30)) {
      violations.push("ARBZG_4_PAUSE_SHORT");
    }

    // §5 ArbZG: >= 11h (660 min) uninterrupted rest between shifts
    const currentStartAbs = toTimestampMin(shift.dateIso, shift.startTime, false);
    if (prevEndAbsoluteMin !== null && currentStartAbs - prevEndAbsoluteMin < 660) {
      violations.push("ARBZG_5_REST_11H");
    }
    prevEndAbsoluteMin = toTimestampMin(shift.dateIso, shift.endTime, crossesMidnight);

    const basePayCents = toCents((employee.hourlyRateCents * netMinutes) / 60);
    const surchargeRateBps = (shift.isNightShift ? 2500 : 0) + (shift.isSunday ? 5000 : 0);
    const surchargeCents = toCents((basePayCents * surchargeRateBps) / 10000);
    const totalPayCents = toCents(basePayCents + surchargeCents);

    evaluated.push({
      shift,
      netMinutes,
      basePayCents,
      surchargeCents,
      totalPayCents,
      violations,
    });
  }

  return {
    totalNetMinutes: evaluated.reduce((s, e) => s + e.netMinutes, 0),
    totalPayCents: toCents(evaluated.reduce((s, e) => s + e.totalPayCents, 0)),
    totalSurchargeCents: toCents(evaluated.reduce((s, e) => s + e.surchargeCents, 0)),
    violationCount: evaluated.reduce((s, e) => s + e.violations.length, 0),
    evaluated,
  };
}

export function buildDatevLohnCsv(employee: EmployeeProfile, summary: PayrollSummary): string {
  const header = "Personalnummer;Datum;Netto_Stunden;Pause_Min;Grundlohn_EUR;Zuschlag_EUR;ArbZG_Status";
  const rows = summary.evaluated.map((ev) => {
    const hrs = (ev.netMinutes / 60).toFixed(2).replace(".", ",");
    const base = (ev.basePayCents / 100).toFixed(2).replace(".", ",");
    const sur = (ev.surchargeCents / 100).toFixed(2).replace(".", ",");
    const status = ev.violations.length === 0 ? "OK" : ev.violations.join("|");
    return `${employee.staffCode};${ev.shift.dateIso};${hrs};${ev.shift.breakMinutes};${base};${sur};${status}`;
  });
  return [header, ...rows].join("\n");
}
