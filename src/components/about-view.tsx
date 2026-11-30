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
export function AboutView() {
  return (
    <div className="space-y-4 text-sm text-ink">
      <div>
        <Kicker>November 2026 edition</Kicker>
        <PageTitle className="mt-1 text-3xl">About RivetCare</PageTitle>
        <p className="mt-1 text-base text-ink">Owner's book for your Airstream</p>
        <p className="mt-1 text-sm text-muted">@RivetCareApp</p>
        <Btn variant="text" className="mt-1 w-full justify-center" type="button" onClick={() => useApp.getState().push({ name: "privacy" })}>
          Privacy and where the data stays
        </Btn>
        <Btn variant="text" className="mt-1 w-full justify-center" type="button" onClick={() => useApp.getState().push({ name: "support" })}>
          Support
        </Btn>
        <Btn variant="text" className="mt-1 w-full justify-start text-left" type="button" onClick={() => useApp.getState().push({ name: "records" })}>
          Dealer and roadside are saved under Records
        </Btn>
      </div>
      <DisclaimerCopy />
    </div>
  );
}
