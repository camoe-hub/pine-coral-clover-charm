import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Check, ChevronLeft, ChevronRight, FileText, ScanLine, X } from "lucide-react";
import { checklists, checklistById } from "@/data/checklists";
import { applianceFits, codeFits, bearingNote, coachBudget, coachYear, procedureFits, vinMismatch, vinOk } from "@/data/coach";
import { aldeShownName, fitmentStanding } from "@/data/fitment";
import { modelById, models } from "@/data/models";
import { ownerIssues, recalls, tsbs } from "@/data/recalls";
import { appliances, faultCodes, faultCodeMatches, faultCodeRank, ownerReportedCode, symptomForCode } from "@/data/codes";
import { procedures } from "@/data/procedures";
import { tasks } from "@/data/schedule";
import { textHasWords, wordsOf } from "@/data/words";
import { useApp, serviceTotal, type LogEntry, type LogFile, type ServiceDetail } from "@/lib/store";
import { useBackLayer } from "@/lib/back-layer";
import { daysBetween, formatWhen, todayIso } from "@/lib/date";
import { deleteFile, getFile, prepareFile, putFile, trustedBlob } from "@/lib/files";
import { BackupSheet } from "@/components/backup-sheet";
import { previewBackup, type BackupPreview } from "@/lib/backup-preview";
import { RestoreSheet } from "@/components/backup-view";
import { applyBackupFiles } from "@/lib/restore-files";
import { DisclaimerCopy } from "@/components/disclaimer";
import { PLATE_FIELDS, platePlaceholder, waterHeaterSpec } from "@/lib/plates";
import { Btn, Card, Chip, Kicker, PageTitle } from "@/components/ui";
export function BudgetCard() {
  const m = modelById(useApp((s) => s.modelId));
  const budget = coachBudget(m);
  return (
    <Card className="mt-4 p-4 text-sm">
      <p className="font-semibold text-ink">Dry-camping budget</p>
      <p className="mt-2 text-ink">{budget.fresh}</p>
      <p className="mt-1 text-ink">{budget.power}</p>
      <p className="mt-2 text-muted">{budget.note}</p>
    </Card>
  );
}

function PlatesCard() {
  const modelId = useApp((s) => s.modelId);
  const saved = useApp((s) => s.plates);
  const setPlates = useApp((s) => s.setPlates);
  const flash = useApp((s) => s.flash);
  const [draft, setDraft] = useState(saved);
  useEffect(() => {
    setDraft(useApp.getState().plates);
  }, [modelId]);

  return (
    <Card className="mt-4 space-y-3 p-4">
      <p className="font-semibold text-ink">Plates on this coach</p>
      <p className="text-sm text-muted">Read the label on the unit. These words show on the matching flowchart. They do not choose the steps.</p>
      {PLATE_FIELDS.map((field) => (
        <label key={field.key} className="block text-sm font-semibold text-ink" htmlFor={`plate-${field.key}`}>
          {field.label}
          <input
            id={`plate-${field.key}`}
            value={draft[field.key]}
            onChange={(e) => setDraft((current) => ({ ...current, [field.key]: e.target.value }))}
            maxLength={80}
            placeholder={platePlaceholder(modelById(modelId), field.key)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-base font-normal text-ink"
          />
        </label>
      ))}
      <Btn
        className="w-full"
        onClick={() => {
          setPlates(draft);
          setDraft(useApp.getState().plates);
          flash("Plates saved");
        }}
      >
        Save plates
      </Btn>
    </Card>
  );
}

export function SpecsView() {
  const id = useApp((s) => s.modelId);
  const vin = useApp((s) => s.vin);
  const m = modelById(id);
  const mismatch = vinMismatch(vin, m);
  const rows: [string, string][] = [
    ["VIN", vin || "Add it above"],
    ["Length", m.length],
    ["UBW with LP and batteries", m.ubw],
    ["Hitch weight", m.hitch],
    ["GVWR", m.gvwr],
    ["Cargo capacity (NCC)", m.ncc],
    ["Fresh / gray / black", `${m.fresh} / ${m.gray} / ${m.black} gal`],
    ["Tire", `${m.tire} · ${m.psi} · ${m.load} max load`],
    ["Lug nuts", m.lug],
    ["Re-torque", "5, 10, 25, and 50 miles after a wheel change, star pattern"],
    ["Hitch ball", `${m.ball} at ${m.ballHeight}`],
    ["Water heater", waterHeaterSpec(m)],
    ["City water", m.blowPsi.startsWith("30") ? "Stop at 30 psi. This floor is not the 50 psi limit." : "Inline regulator limits to 50 psi"],
    ["Breakaway", "Test every 90 days. Pin out no more than 20–30 seconds."],
    ["Axle alignment", "Toe-in 1/16 in each side (±1/8). Camber 3/4° positive (±3/4°)."],
  ];
  return (
    <div>
      <Kicker>Selected floor, not every year</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">{m.name}</PageTitle>
      <p className="mt-2 text-sm text-muted">
        These figures match the floor plan you picked. They do not change with the VIN year. Tire pressure is the maximum cold rating. Check your placard and manual. Inflate to the placard for the load you are carrying, and confirm earlier years in that year’s manual.
      </p>
      {mismatch ? <p className="mt-3 text-sm font-semibold text-ink">{mismatch}</p> : null}
      <PlatesCard />
      <dl className="mt-4 rounded-card border border-line bg-sheet">
        {rows.map(([k, v]) => (
          <div key={k} className="border-b border-line px-4 py-3 last:border-b-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt>
            <dd className="mt-0.5 text-sm text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <Card className="mt-4 p-4 text-sm">
        <p className="font-semibold text-ink">Where is it</p>
        <dl className="mt-3 space-y-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Power center</dt>
            <dd className="mt-0.5 text-ink">{m.powerCenter}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Low-point drains</dt>
            <dd className="mt-0.5 text-ink">{m.drains}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Blow-out</dt>
            <dd className="mt-0.5 text-ink">{m.blowPsi} at the city inlet. If this is not your floor plan, stop at 30 psi.</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Bearings</dt>
            <dd className="mt-0.5 text-ink">{bearingNote(m)}</dd>
          </div>
        </dl>
      </Card>
      <BudgetCard />
      {m.alde && (
        <Card className="mt-4 p-4 text-sm">
          <p className="font-semibold">Alde valves</p>
          <p className="mt-1">Normal: 1, 2, 3 open / 4 closed. Bypass: 1, 2, 3 closed / 4 open. Drain: all open. Blow-out: close 1 and 2. The interactive card is in the valve procedure.</p>
        </Card>
      )}
      <p className="mt-4 text-sm text-muted">Other floor plans in this app: {models.filter((x) => x.id !== "other").map((x) => x.short).join(", ")}.</p>
    </div>
  );
}
