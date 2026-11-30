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
import { BudgetCard } from "@/components/specs-view";
export function ChecklistsView() {
  const push = useApp((s) => s.push);
  return (
    <div>
      <Kicker>Before you leave, and after you arrive</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">Checklists</PageTitle>
      <ul className="mt-4 rounded-card border border-line bg-sheet">
        {checklists.map((c, i) => (
          <li key={c.id} className={i === checklists.length - 1 ? "" : "border-b border-rule"}>
            <button
              onClick={() => push({ name: "checklist", id: c.id })}
              className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{c.title}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 self-center text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChecklistView({ id }: { id: string }) {
  const list = checklistById(id);
  const checks = useApp((s) => s.checks);
  const listDone = useApp((s) => s.listDone);
  const toggle = useApp((s) => s.toggleCheck);
  const clear = useApp((s) => s.clearList);
  useEffect(() => {
    if (id !== "winter") return;
    const trail = useApp.getState().winterPlace?.trail ?? [];
    useApp.getState().setWinterPlace({ page: "checklist", trail });
  }, [id]);
  if (!list) return null;
  const state = checks[id] || {};
  const all = list.groups.flatMap((g) => g.items);
  const n = all.filter((i) => state[i.id]).length;
  const finished = n === all.length && all.length > 0 ? listDone[id] : "";
  return (
    <div>
      <Kicker>{finished ? `Finished ${formatWhen(finished)}` : `${n} of ${all.length}`}</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">{list.title}</PageTitle>
      <p className="mt-2 text-sm text-muted">{list.intro}</p>
      {id === "boondock" && <BudgetCard />}
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-quiet"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={all.length}
        aria-valuenow={n}
        aria-label={`${n} of ${all.length} checked`}
      >
        <div className="h-full bg-navy" style={{ width: `${all.length ? (n / all.length) * 100 : 0}%` }} />
      </div>
      {list.groups.map((g) => (
        <section key={g.title} className="mt-5">
          <Kicker>{g.title}</Kicker>
          <ul className="mt-2 space-y-2">
            {g.items.map((item) => {
              const on = !!state[item.id];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(id, item.id)}
                    className="flex w-full items-start gap-3 rounded-card border border-line bg-sheet px-3 py-3 text-left"
                  >
                    <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border ${on ? "border-sage bg-sage text-on-navy" : "border-line"}`}>
                      {on ? <Check className="size-4" /> : null}
                    </span>
                    <span>
                      <span className={`block text-sm ${on ? "text-muted line-through" : "text-ink"}`}>{item.text}</span>
                      {item.owner && <span className="text-sm font-semibold text-caution">Owner-reported, not a factory step</span>}
                    </span>
                  </button>
                  {id === "arrival" && item.id === "level" ? (
                    <button type="button" onClick={() => useApp.getState().push({ name: "level" })} className="mt-2 min-h-11 px-1 text-sm font-semibold text-ink">
                      Trailer level, in inches
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <Btn variant="line" className="mt-4" onClick={() => clear(id)}>
        Clear this list
      </Btn>
    </div>
  );
}
