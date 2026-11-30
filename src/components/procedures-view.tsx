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
export function ProceduresView() {
  const push = useApp((s) => s.push);
  const model = modelById(useApp((s) => s.modelId));
  const year = coachYear(useApp((s) => s.vin), useApp((s) => s.modelYear));
  const [q, setQ] = useState("");
  const words = wordsOf(q);
  const shown = procedures.filter((p) => {
    if (!procedureFits(p.id, model, year)) return false;
    if (!words.length) return true;
    const steps = p.steps.map((s) => `${s.title} ${s.body}`).join(" ");
    return textHasWords(`${p.title} ${p.system} ${p.tools ?? ""} ${p.caution ?? ""} ${steps}`, words);
  });
  return (
    <div>
      <Kicker>Step by step</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">Procedures</PageTitle>
      <p className="mt-1 text-sm text-muted">Step by step, for this coach. Your model-year manual still governs.</p>
      <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="procedure-search">
        Search procedures
      </label>
      <input
        id="procedure-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Torque, winterize, bearings…"
        inputMode="search"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-ink"
      />
      {shown.length < procedures.length && !q.trim() && (
        <p className="mt-2 text-sm text-muted">Steps for other appliances stay off this list. A link from the schedule still opens them.</p>
      )}
      {shown.length === 0 && <p className="mt-4 text-sm text-muted">Nothing matches that.</p>}
      {shown.length > 0 && (
      <ul className="mt-4 rounded-card border border-line bg-sheet">
        {shown.map((p, i) => (
          <li key={p.id} className={i === shown.length - 1 ? "" : "border-b border-line"}>
            <button onClick={() => push({ name: "procedure", id: p.id })} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{p.title}</span>
                <span className="block text-sm text-muted">{p.system}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
      )}
    </div>
  );
}
