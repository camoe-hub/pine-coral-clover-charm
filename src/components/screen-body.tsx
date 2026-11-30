import { lazy, type ReactNode } from "react";
import { HomeView } from "@/components/home-view";
import { MoreView } from "@/components/library-view";
import { OfflineView } from "@/components/offline-view";
import { MISSING_SCREEN } from "@/lib/missing-screen";
import type { Screen } from "@/lib/store";

function loadNamed<M extends object, K extends keyof M>(load: () => Promise<M | undefined>, key: K) {
  return load().then((mod) => {
    const Comp = mod?.[key];
    if (typeof Comp !== "function") throw new Error(MISSING_SCREEN);
    return { default: Comp };
  });
}

const FixView = lazy(() => loadNamed(() => import("@/components/fix-view"), "FixView"));
const SymptomView = lazy(() => loadNamed(() => import("@/components/fix-view"), "SymptomView"));
const CareView = lazy(() => loadNamed(() => import("@/components/care-view"), "CareView"));
const ProcedureView = lazy(() => loadNamed(() => import("@/components/care-view"), "ProcedureView"));
const PartsView = lazy(() => loadNamed(() => import("@/components/parts-view"), "PartsView"));
const PartView = lazy(() => loadNamed(() => import("@/components/parts-view"), "PartView"));
const AboutView = lazy(() => loadNamed(() => import("@/components/about-view"), "AboutView"));
const ChecklistView = lazy(() => loadNamed(() => import("@/components/checklists-view"), "ChecklistView"));
const ChecklistsView = lazy(() => loadNamed(() => import("@/components/checklists-view"), "ChecklistsView"));
const CodesView = lazy(() => loadNamed(() => import("@/components/codes-view"), "CodesView"));
const LogView = lazy(() => loadNamed(() => import("@/components/log-view"), "LogView"));
const RecordsView = lazy(() => loadNamed(() => import("@/components/records-view"), "RecordsView"));
const BackupView = lazy(() => loadNamed(() => import("@/components/backup-view"), "BackupView"));
const PrivacyView = lazy(() => loadNamed(() => import("@/components/privacy-view"), "PrivacyView"));
const SupportView = lazy(() => loadNamed(() => import("@/components/support-view"), "SupportView"));
const NotesView = lazy(() => loadNamed(() => import("@/components/notes-view"), "NotesView"));
const ShopSheet = lazy(() => loadNamed(() => import("@/components/shop-sheet"), "ShopSheet"));
const OwnerHistory = lazy(() => loadNamed(() => import("@/components/shop-sheet"), "OwnerHistory"));
const ProceduresView = lazy(() => loadNamed(() => import("@/components/procedures-view"), "ProceduresView"));
const RecallsView = lazy(() => loadNamed(() => import("@/components/recalls-view"), "RecallsView"));
const SpecsView = lazy(() => loadNamed(() => import("@/components/specs-view"), "SpecsView"));
const ToolsView = lazy(() => loadNamed(() => import("@/components/tools-view"), "ToolsView"));
const PrintView = lazy(() => loadNamed(() => import("@/components/print-view"), "PrintView"));
const TableView = lazy(() => loadNamed(() => import("@/components/table-view"), "TableView"));
const FlowView = lazy(() => loadNamed(() => import("@/components/flow-view"), "FlowView"));
const FlowsView = lazy(() => loadNamed(() => import("@/components/flow-view"), "FlowsView"));
const FigureView = lazy(() => loadNamed(() => import("@/components/figure-view"), "FigureView"));
const FiguresView = lazy(() => loadNamed(() => import("@/components/figure-view"), "FiguresView"));
const SheetView = lazy(() => loadNamed(() => import("@/components/figure-view"), "SheetView"));
const ManualsView = lazy(() => loadNamed(() => import("@/components/manuals-view"), "ManualsView"));
const WeightsView = lazy(() => loadNamed(() => import("@/components/weights-view"), "WeightsView"));
const LevelView = lazy(() => loadNamed(() => import("@/components/level-view"), "LevelView"));
const ServiceView = lazy(() => loadNamed(() => import("@/components/service-view"), "ServiceView"));
const TiresView = lazy(() => loadNamed(() => import("@/components/tires-view"), "TiresView"));
const SuppliesView = lazy(() => loadNamed(() => import("@/components/supplies-view"), "SuppliesView"));

const views: { [K in Screen["name"]]: (screen: Extract<Screen, { name: K }>) => ReactNode } = {
  home: () => <HomeView />,
  fix: () => <FixView />,
  symptom: (screen) => <SymptomView key={`${screen.id}-${screen.step}`} id={screen.id} step={screen.step} />,
  care: () => <CareView />,
  procedure: (screen) => <ProcedureView id={screen.id} />,
  procedures: () => <ProceduresView />,
  parts: () => <PartsView />,
  part: (screen) => <PartView id={screen.id} />,
  more: () => <MoreView />,
  checklist: (screen) => <ChecklistView id={screen.id} />,
  lists: () => <ChecklistsView />,
  specs: () => <SpecsView />,
  weights: () => <WeightsView />,
  level: () => <LevelView />,
  tires: () => <TiresView />,
  supplies: () => <SuppliesView />,
  service: () => <ServiceView />,
  recalls: () => <RecallsView />,
  codes: (screen) => <CodesView initialQuery={screen.q ?? ""} initialAppliance={screen.appliance ?? "All"} />,
  log: () => <LogView />,
  records: () => <RecordsView />,
  backup: () => <BackupView />,
  privacy: () => <PrivacyView />,
  history: () => <OwnerHistory />,
  notes: () => <NotesView />,
  desk: () => <ShopSheet />,
  manuals: () => <ManualsView />,
  tools: () => <ToolsView />,
  about: () => <AboutView />,
  printout: () => <PrintView />,
  table: (screen) => <TableView id={screen.id} step={screen.step} />,
  flows: () => <FlowsView />,
  flow: (screen) => <FlowView key={screen.id} id={screen.id} />,
  figures: () => <FiguresView />,
  figure: (screen) => <FigureView id={screen.id} />,
  sheet: (screen) => <SheetView page={screen.page} />,
  offline: () => <OfflineView />,
  support: () => <SupportView />,
};

export function ScreenBody({ screen }: { screen: Screen }) {
  return views[screen.name](screen as never);
}
