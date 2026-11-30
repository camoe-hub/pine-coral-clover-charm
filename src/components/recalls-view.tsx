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
function recallFit(models: string, family: string) {
  if (!family || family === "Other") return "Check your VIN";
  const cleaned = models.replace(/\bnot\b[^.]*/gi, " ");
  const named = new RegExp(`\\b${family.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(cleaned);
  if (!named && !/\bother\b/i.test(models)) return "Doesn't apply";
  return "Check your VIN";
}

export function RecallsView() {
  const vin = useApp((s) => s.vin);
  const model = modelById(useApp((s) => s.modelId));
  const ok = vinOk(vin);
  const href = ok ? `https://www.nhtsa.gov/recalls?vin=${encodeURIComponent(vin)}#vehicle` : "https://www.nhtsa.gov/recalls#vehicle";

  function openNhtsa() {
    if (ok) void navigator.clipboard?.writeText(vin).catch(() => undefined);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  const recallAge = daysBetween("2026-10-25", todayIso());
  const recallStale = recallAge != null && recallAge >= 30;

  return (
    <div className="space-y-4">
      <div>
        <Kicker>Checked 24–25 Oct 2026</Kicker>
        <PageTitle className="mt-1 text-3xl text-ink">Recalls</PageTitle>
        <button type="button" onClick={openNhtsa} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-navy px-4 text-sm font-semibold text-on-navy">
          {ok ? "Look up this VIN at NHTSA" : "Look up a VIN at NHTSA"}
        </button>
        <p className="mt-3 text-sm text-ink">
          As of 24–25 Oct 2026, NHTSA showed no recalls for a 2025–2027 Globetrotter or a 2027 Classic. That line is not a result for this trailer. A name on the list below is not proof it applies.
        </p>
        <p className="mt-2 text-sm text-muted">
          {ok
            ? "Copies this VIN and opens NHTSA. Paste it if the box is empty."
            : "Opens NHTSA. Add a valid VIN first if you want it copied for you."}{" "}
          The notes below were checked 24–25 Oct 2026. {recallStale ? "That check is past 30 days." : "That is not yet 30 days."} They will go stale. A campaign applies only to the VINs in it. NHTSA is the list that matters.
        </p>
      </div>
      {recalls.map((r) => (
        <Card key={r.id} className="p-4">
          <p className="font-semibold text-ink">{r.campaign}</p>
          {/fire/i.test(r.defect) ? <p className="mt-1 text-sm font-semibold text-signal">Fire risk</p> : null}
          <p className="mt-1 text-sm font-semibold text-ink">{recallFit(r.models, model.family)}</p>
          <p className="mt-1 text-sm text-muted">{r.when}</p>
          <p className="mt-2 text-sm text-ink">{r.models}</p>
          <p className="mt-2 text-sm text-ink">{r.defect}</p>
          <p className="mt-2 text-sm text-muted">{r.remedy}</p>
          <p className="mt-2 text-sm text-ink">{r.tell}</p>
        </Card>
      ))}
      <Kicker>Bulletins, not recalls</Kicker>
      {tsbs.map((t) => (
        <Card key={t.id} className="p-4">
          <p className="font-semibold">{t.title}</p>
          <p className="mt-1 text-sm text-muted">{t.applies}</p>
          <p className="mt-2 text-sm">{t.problem}</p>
        </Card>
      ))}
      <Kicker>Owner-reported, not a recall</Kicker>
      {ownerIssues.map((o) => (
        <Card key={o.title} className="p-4">
          <p className="font-semibold">{o.title}</p>
          <p className="text-sm text-muted">{o.models}</p>
          <p className="mt-2 text-sm">{o.issue}</p>
          <p className="mt-1 text-sm text-muted">{o.fix}</p>
        </Card>
      ))}
    </div>
  );
}
