export type Locale = "de" | "en";

export type Department = "Montage" | "IT-Systems" | "Logistik";

export type ShiftViolationCode = "ARBZG_3_MAX_10H" | "ARBZG_4_PAUSE_SHORT" | "ARBZG_5_REST_11H";

export type Cents = number & { readonly __brand: "Cents" };

export interface EmployeeProfile {
  readonly id: string;
  readonly staffCode: string;
  readonly name: string;
  readonly department: Department;
  readonly hourlyRateCents: Cents;
  readonly weeklyTargetHours: number;
}

export interface ShiftEntry {
  readonly id: string;
  readonly employeeId: string;
  readonly dateIso: string;
  readonly startTime: string; // HH:mm
  readonly endTime: string;   // HH:mm
  readonly breakMinutes: number;
  readonly isNightShift: boolean;
  readonly isSunday: boolean;
}

export interface EvaluatedShift {
  readonly shift: ShiftEntry;
  readonly netMinutes: number;
  readonly basePayCents: Cents;
  readonly surchargeCents: Cents;
  readonly totalPayCents: Cents;
  readonly violations: readonly ShiftViolationCode[];
}

export interface PayrollSummary {
  readonly totalNetMinutes: number;
  readonly totalPayCents: Cents;
  readonly totalSurchargeCents: Cents;
  readonly violationCount: number;
  readonly evaluated: readonly EvaluatedShift[];
}
