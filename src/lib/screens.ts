import type { Screen } from "@/lib/store";

export type TabName = "home" | "fix" | "care" | "parts" | "more" | "log" | "records";

type HashKind = "none" | "plain" | "id" | "symptom" | "codes" | "supplies" | "sheet" | "table";

type ScreenMeta = {
  tab: TabName;
  hash: HashKind;
  root?: boolean;
  title: string | ((screen: Screen) => string);
};

/** One row per screen. A missing name is a type error. */
export const SCREEN_META = {
  home: { tab: "home", hash: "none", root: true, title: "RivetCare" },
  fix: { tab: "fix", hash: "plain", root: true, title: "Fix" },
  symptom: { tab: "fix", hash: "symptom", title: "Check" },
  care: { tab: "care", hash: "plain", root: true, title: "Maintain" },
  procedure: { tab: "care", hash: "id", title: "Procedure" },
  procedures: { tab: "care", hash: "plain", title: "Procedures" },
  parts: { tab: "more", hash: "plain", root: true, title: "Parts" },
  part: { tab: "more", hash: "id", title: "Part" },
  more: { tab: "more", hash: "plain", root: true, title: "Library" },
  checklist: { tab: "more", hash: "id", title: "Checklist" },
  lists: { tab: "more", hash: "plain", title: "Checklists" },
  specs: { tab: "more", hash: "plain", title: "Glovebox card" },
  weights: { tab: "more", hash: "plain", title: "Weights" },
  level: { tab: "more", hash: "plain", title: "Trailer level" },
  tires: { tab: "care", hash: "plain", title: "Tires" },
  supplies: {
    tab: "care",
    hash: "supplies",
    title: (screen) => (screen.name === "supplies" ? (screen.part === "battery" ? "Batteries" : screen.part === "propane" ? "Propane cylinders" : "Cylinders") : "Cylinders"),
  },
  service: { tab: "more", hash: "plain", title: "Service" },
  recalls: { tab: "more", hash: "plain", title: "Recalls" },
  codes: { tab: "fix", hash: "codes", title: "Fault codes" },
  log: { tab: "records", hash: "plain", root: true, title: "Service log" },
  records: { tab: "records", hash: "plain", root: true, title: "Records" },
  backup: { tab: "records", hash: "plain", title: "Backup" },
  privacy: { tab: "more", hash: "plain", title: "Privacy" },
  history: { tab: "records", hash: "plain", title: "Owner's history" },
  notes: { tab: "records", hash: "plain", title: "Notes" },
  desk: { tab: "records", hash: "plain", title: "Shop sheet" },
  manuals: { tab: "more", hash: "plain", title: "Manuals" },
  tools: { tab: "more", hash: "plain", title: "On-board kit" },
  about: { tab: "more", hash: "plain", title: "About" },
  printout: { tab: "more", hash: "plain", title: "Print checklist" },
  table: { tab: "fix", hash: "table", title: "Checks table" },
  flows: { tab: "fix", hash: "plain", title: "Flowcharts" },
  flow: { tab: "fix", hash: "id", title: "Flowchart" },
  figures: { tab: "more", hash: "plain", title: "Figures" },
  figure: { tab: "more", hash: "id", title: "Figure" },
  sheet: { tab: "more", hash: "sheet", title: "Figures" },
  offline: { tab: "more", hash: "plain", title: "Offline" },
  support: { tab: "more", hash: "plain", title: "Support" },
} satisfies Record<Screen["name"], ScreenMeta>;

export function tabFor(screen: Screen): TabName {
  return SCREEN_META[screen.name].tab;
}

export function isRoot(screen: Screen) {
  return SCREEN_META[screen.name].root === true;
}

export function screenTitle(screen: Screen): string {
  const title = SCREEN_META[screen.name].title;
  return typeof title === "function" ? title(screen) : title;
}

export function screenHashKind(name: string): HashKind | null {
  if (Object.prototype.hasOwnProperty.call(SCREEN_META, name)) return SCREEN_META[name as Screen["name"]].hash;
  return null;
}
