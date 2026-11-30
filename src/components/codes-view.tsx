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
export function CodesView({ initialQuery = "", initialAppliance = "All" }: { initialQuery?: string; initialAppliance?: string }) {
  const [app, setApp] = useState<string>(initialAppliance);
  const [q, setQ] = useState(initialQuery);
  const push = useApp((s) => s.push);
  const model = modelById(useApp((s) => s.modelId));
  const vin = useApp((s) => s.vin);
  const year = coachYear(vin, useApp((s) => s.modelYear));
  useEffect(() => {
    setQ(initialQuery);
    setApp(initialAppliance);
  }, [initialQuery, initialAppliance]);
  const searching = q.trim().length > 0;
  const fits = useCallback((c: { id: string; appliance: string }) => codeFits(c, model, year), [model, year]);
  const list = useMemo(() => {
    const rows = faultCodes.filter((c) => {
      if (app !== "All" && c.appliance !== app) return false;
      if (!searching && !fits(c)) return false;
      return faultCodeMatches(c, q);
    });
    if (!searching) return rows;
    return rows.sort((a, b) => faultCodeRank(a, q, fits(a)) - faultCodeRank(b, q, fits(b)) || a.code.localeCompare(b.code) || a.appliance.localeCompare(b.appliance));
  }, [app, q, searching, fits]);
  const chips = appliances.filter((name) => searching || applianceFits(name, model, year) || name === app);
  const fit = fitmentStanding(model, year);
  return (
    <div>
      <Kicker>Panel, LED, and remote</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">Fault codes</PageTitle>
      <p className="mt-1 text-sm text-muted">Codes for this coach. Search still finds the others, marked not on this coach.</p>
      <p className={`mt-1 text-sm ${fit.standing === "factory" ? "text-muted" : "font-semibold text-ink"}`}>{fit.line}</p>
      <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="fault-code">
        Fault code or message
      </label>
      <input
        id="fault-code"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="E-1, gas failure, 2 flashes…"
        inputMode="search"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4"
      />
      <div className="chip-row -mx-4 mt-3 flex gap-2 px-4">
        {["All", ...chips].map((name) => (
          <Chip key={name} on={app === name} onClick={() => setApp(name)}>
            {name === "Alde 3030" ? aldeShownName(year, model.id) : name}
          </Chip>
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {list.map((c) => {
          const symptom = symptomForCode(c);
          const body = (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <p className={c.code.trim().length <= 8 && !/\s/.test(c.code) ? "font-mono text-base font-semibold tracking-wide text-ink" : "font-sans text-sm font-normal text-ink"}>{c.code}</p>
                <p className="text-right text-sm font-semibold text-muted">
                  {c.appliance === "Alde 3030" ? (fits(c) ? aldeShownName(year, model.id) : "Alde") : c.appliance}
                  {!fits(c) && <span className="mt-1 block normal-case tracking-normal text-caution">Not on this coach</span>}
                </p>
              </div>
              <p className="mt-1 font-sans text-sm font-normal text-ink">{c.meaning}</p>
              {ownerReportedCode(c) ? <p className="mt-1 text-sm font-semibold text-ink">Owner-reported. Not from the maker’s sheet.</p> : null}
              <p className="mt-1 text-sm text-muted">{c.fix}</p>
              {c.source ? <p className="mt-1 text-sm text-muted">Source: {c.source}</p> : ownerReportedCode(c) ? null : <p className="mt-1 text-sm font-semibold text-ink">No published source for this line.</p>}
            </>
          );
          if (!symptom) {
            return (
              <li key={c.id} className="rounded-card border border-line bg-sheet p-4">
                {body}
              </li>
            );
          }
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => push({ name: "symptom", id: symptom, step: 0 })}
                aria-label={`${c.code}. Open the checks`}
                className="flex w-full items-start gap-2 rounded-card border border-line bg-sheet p-4 text-left"
              >
                <span className="min-w-0 flex-1">{body}</span>
                <ChevronRight className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && (
        <p className="mt-6 text-sm text-muted">{q.trim() ? "No code matches that." : "Nothing on this coach in that filter. Search a code to see other appliances."}</p>
      )}
    </div>
  );
}

