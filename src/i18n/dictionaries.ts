import type { Locale, ShiftViolationCode } from "@/domain/types";

export interface TaktDictionary {
  readonly brand: {
    readonly name: string;
    readonly badge: string;
    readonly portfolioBack: string;
  };
  readonly hero: {
    readonly lead: string;
    readonly addShiftTitle: string;
  };
  readonly labels: {
    readonly employees: string;
    readonly date: string;
    readonly start: string;
    readonly end: string;
    readonly breakMin: string;
    readonly night: string;
    readonly sunday: string;
    readonly submitShift: string;
    readonly testOvertimeBtn: string;
    readonly testRestBtn: string;
    readonly exportCsv: string;
    readonly netHours: string;
    readonly violations: string;
    readonly surcharge: string;
    readonly grossPayroll: string;
    readonly clearStatus: string;
    readonly shiftTimeline: string;
  };
  readonly violationText: Record<ShiftViolationCode, string>;
}

export const TAKT_DICTIONARIES: Record<Locale, TaktDictionary> = {
  de: {
    brand: {
      name: "TaktZeit DE",
      badge: "ARBZG // DATEV LOHN CSV",
      portfolioBack: "Portfolio · devdivo.my.id",
    },
    hero: {
      lead: "EuGH- & ArbZG-konforme Arbeitszeiterfassung mit automatischer Ruhezeit-, Pausen- & Zuschlagsprüfung sowie DATEV Lohn-Export.",
      addShiftTitle: "Schicht erfassen oder Verstoß testen",
    },
    labels: {
      employees: "01 · Mitarbeiter & Tarif",
      date: "Datum",
      start: "Beginn",
      end: "Ende",
      breakMin: "Pause (Min)",
      night: "Nacht (+25%)",
      sunday: "Sonntag (+50%)",
      submitShift: "Zeit buchen",
      testOvertimeBtn: "Test: >10h Verstoß",
      testRestBtn: "Test: <11h Ruhezeit",
      exportCsv: "DATEV Lohn CSV",
      netHours: "Netto-Stunden",
      violations: "ArbZG-Hinweise",
      surcharge: "Zuschläge (Nacht/So)",
      grossPayroll: "Brutto-Anspruch",
      clearStatus: "ARBZG KONFORM",
      shiftTimeline: "02 · Schicht-Zeitstrahl & Compliance-Prüfung",
    },
    violationText: {
      ARBZG_3_MAX_10H: "§3 ArbZG: Tageshöchstarbeitszeit (10h) überschritten",
      ARBZG_4_PAUSE_SHORT: "§4 ArbZG: Gesetzliche Mindestpause unterschritten",
      ARBZG_5_REST_11H: "§5 ArbZG: 11h ununterbrochene Ruhezeit verletzt",
    },
  },
  en: {
    brand: {
      name: "TaktZeit DE",
      badge: "GERMAN ARBZG // DATEV PAYROLL",
      portfolioBack: "Portfolio · devdivo.my.id",
    },
    hero: {
      lead: "EuGH & German ArbZG-compliant time tracking with deterministic break, rest-period & surcharge validation plus DATEV CSV export.",
      addShiftTitle: "Record Shift or Trigger Compliance Test",
    },
    labels: {
      employees: "01 · Employees & Base Rate",
      date: "Date",
      start: "Start",
      end: "End",
      breakMin: "Break (min)",
      night: "Night (+25%)",
      sunday: "Sunday (+50%)",
      submitShift: "Log Shift",
      testOvertimeBtn: "Test: >10h Limit",
      testRestBtn: "Test: <11h Rest",
      exportCsv: "DATEV Payroll CSV",
      netHours: "Net Hours",
      violations: "ArbZG Alerts",
      surcharge: "Surcharges",
      grossPayroll: "Gross Payroll",
      clearStatus: "ARBZG COMPLIANT",
      shiftTimeline: "02 · Shift Timeline & Compliance Audit",
    },
    violationText: {
      ARBZG_3_MAX_10H: "§3 ArbZG: Daily 10h maximum exceeded",
      ARBZG_4_PAUSE_SHORT: "§4 ArbZG: Statutory minimum break missing",
      ARBZG_5_REST_11H: "§5 ArbZG: 11h uninterrupted rest violated",
    },
  },
};
