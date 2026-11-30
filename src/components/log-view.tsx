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
function fileError(err: unknown) {
  if (err instanceof Error && err.message === "too-big") return "That file is over 15 MB";
  if (err instanceof Error && err.message === "bad-type") return "Use a photo or a PDF";
  if (err instanceof Error && err.message === "heic") return "This photo is HEIC. Set the iPhone camera to Most Compatible, or choose a JPEG.";
  if (err instanceof Error && err.message === "odd-image") return "This photo format cannot be saved. Choose a JPEG or PNG.";
  return "Could not read that file";
}

export function LogView() {
  const log = useApp((s) => s.log);
  const odo = useApp((s) => s.odometer);
  const add = useApp((s) => s.addLog);
  const update = useApp((s) => s.updateLog);
  const remove = useApp((s) => s.removeLog);
  const removeFile = useApp((s) => s.removeLogFile);
  const flash = useApp((s) => s.flash);
  const modelId = useApp((s) => s.modelId);
  const vin = useApp((s) => s.vin);
  const modelYear = useApp((s) => s.modelYear);
  const setLogDraft = useApp((s) => s.setLogDraft);
  const model = modelById(modelId);
  const year = coachYear(vin, modelYear);
  const scheduleJobs = tasks.filter((task) => {
    if (task.cadence.type === "trip") return false;
    if (task.fit === "classic" && !model.alde && model.family !== "Other") return false;
    if (task.fit === "gt" && model.family !== "Globetrotter" && model.family !== "Other") return false;
    if (task.procedureId && !procedureFits(task.procedureId, model, year)) return false;
    return true;
  });
  const [note, setNote] = useState("");
  const [job, setJob] = useState("");
  const [taskPick, setTaskPick] = useState("");
  const [entryIso, setEntryIso] = useState("");
  const [entryMiles, setEntryMiles] = useState(odo > 0 ? String(odo) : "");
  const [detail, setDetail] = useState<ServiceDetail>({});
  const [pending, setPending] = useState<PendingFile[]>([]);
  const draftTimer = useRef<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<{ entryId: string; file: LogFile } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [editIso, setEditIso] = useState("");
  const [editMiles, setEditMiles] = useState("");
  const [editDetail, setEditDetail] = useState<ServiceDetail>({});
  const [backupOpen, setBackupOpen] = useState(false);
  const [restoreLook, setRestoreLook] = useState<BackupPreview | null>(null);
  useBackLayer(backupOpen, () => setBackupOpen(false));
  useBackLayer(restoreLook !== null, () => setRestoreLook(null));
  useBackLayer(view !== null, () => setView(null));
  const [photoError, setPhotoError] = useState("");
  const pendingRef = useRef(pending);
  pendingRef.current = pending;
  const noteRef = useRef(note);
  const jobRef = useRef(job);
  noteRef.current = note;
  jobRef.current = job;

  function remember(nextNote: string, nextJob: string, files: PendingFile[], now = false) {
    if (draftTimer.current != null) window.clearTimeout(draftTimer.current);
    const modelAt = useApp.getState().modelId;
    const write = () => {
      if (useApp.getState().modelId !== modelAt) return;
      setLogDraft({
        note: nextNote,
        job: nextJob,
        files: files.map(({ id, name, mime }) => ({ id, name, mime })),
      });
    };
    if (now) write();
    else draftTimer.current = window.setTimeout(write, 300);
  }

  useEffect(() => {
    let cancel = false;
    if (draftTimer.current != null) window.clearTimeout(draftTimer.current);
    const saved = useApp.getState().logDraft;
    setNote(saved?.note ?? "");
    setJob(saved?.job ?? "");
    setTaskPick(tasks.find((task) => task.title === (saved?.job ?? "").trim())?.id ?? "");
    setEntryIso(todayIso());
    setEntryMiles(useApp.getState().odometer > 0 ? String(useApp.getState().odometer) : "");
    setDetail({});
    setPending((current) => {
      for (const file of current) URL.revokeObjectURL(file.url);
      return [];
    });
    const files = saved?.files ?? [];
    if (!files.length) return () => { cancel = true; };
    void (async () => {
      const restored: PendingFile[] = [];
      for (const file of files) {
        const blob = await getFile(file.id);
        if (cancel) break;
        if (!blob) continue;
        restored.push({ id: file.id, name: file.name, mime: file.mime, blob, url: URL.createObjectURL(blob) });
      }
      if (cancel) {
        for (const file of restored) URL.revokeObjectURL(file.url);
        return;
      }
      setPending(restored);
    })();
    return () => {
      cancel = true;
    };
  }, [modelId]);

  useEffect(() => {
    return () => {
      for (const file of pendingRef.current) URL.revokeObjectURL(file.url);
    };
  }, []);

  async function takeFiles(list: FileList | null) {
    if (!list?.length || busy) return;
    setBusy(true);
    const next: PendingFile[] = [];
    try {
      for (const file of [...list]) {
        if (pending.length + next.length >= 6) {
          flash("Six files at a time");
          break;
        }
        try {
          const prepared = await prepareFile(file);
          next.push({ id: crypto.randomUUID(), ...prepared, url: URL.createObjectURL(prepared.blob) });
        } catch (err) {
          const message = fileError(err);
          if (err instanceof Error && (err.message === "heic" || err.message === "odd-image")) setPhotoError(message);
          else flash(message);
        }
      }
      if (next.length) {
        let kept = [...pending, ...next].slice(0, 6);
        setPhotoError("");
        setPending(kept);
        remember(note, job, kept, true);
        for (const file of next) {
          if (!kept.some((item) => item.id === file.id)) continue;
          try {
            await putFile(file.id, file.blob);
          } catch {
            kept = kept.filter((item) => item.id !== file.id);
            URL.revokeObjectURL(file.url);
            setPending(kept);
            remember(note, job, kept, true);
            flash("Could not save. This browser may be blocking storage.");
          }
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function finishRestore(plan: BackupPreview["plan"]) {
    try {
      await applyBackupFiles(plan, flash);
    } catch {
      flash("Could not restore. Nothing was replaced.");
    }
  }

  function dropPending(id: string) {
    setPending((current) => {
      const hit = current.find((file) => file.id === id);
      if (hit) URL.revokeObjectURL(hit.url);
      const left = current.filter((file) => file.id !== id);
      remember(noteRef.current, jobRef.current, left, true);
      return left;
    });
    void deleteFile(id);
  }

  async function saveEntry() {
    if (busy || (!note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail))) return;
    const miles = entryMiles.trim() === "" ? odo : Number(entryMiles.replace(/,/g, ""));
    if (entryMiles.trim() !== "" && !Number.isFinite(miles)) {
      flash("Miles should be a number");
      return;
    }
    setBusy(true);
    try {
      for (const file of pending) await putFile(file.id, file.blob);
      const saved = await Promise.resolve(
        add(
          note,
          pending.map((file) => ({ id: file.id, name: file.name, mime: file.mime, ...(file.role ? { role: file.role } : {}) })),
          job,
          false,
          { iso: entryIso || todayIso(), miles, detail, taskId: taskPick || undefined },
        ),
      );
      if (!saved) return;
      if (draftTimer.current != null) window.clearTimeout(draftTimer.current);
      for (const file of pending) URL.revokeObjectURL(file.url);
      setPending([]);
      setNote("");
      setJob("");
      setTaskPick("");
      setEntryIso(todayIso());
      setEntryMiles(odo > 0 ? String(odo) : "");
      setDetail({});
      if (!taskPick) flash("Saved on this phone");
    } catch {
      flash("Could not save. This browser may be blocking storage.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Kicker>On this phone</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">Service log</PageTitle>
      <Btn variant="text" className="mt-2" type="button" onClick={() => useApp.getState().push({ name: "desk" })}>
        Shop sheet
      </Btn>
      <p className="mt-1 text-sm text-muted">
        Notes and photos stay with this trailer. A different coach has its own miles and log. Clearing the phone’s data deletes them, so keep a backup file.{" "}
        {odo ? `Current odometer ${odo.toLocaleString()} mi.` : "Add the mileage on Maintain so the schedule can use it."}
      </p>
      {log.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Record your first service visit. A job, a photo, or a receipt is enough.</p>
      ) : (
        <>
          <ProviderHistory log={log} />
        <ul className="mt-4 space-y-2">
          {log.map((entry) => (
            <li key={entry.id} className="rounded-card border border-rule bg-sheet p-4">
              <p className="text-sm tabular-nums text-muted">
                {formatWhen(entry.iso)}
                {entry.miles ? ` · ${entry.miles.toLocaleString()} mi` : ""}
              </p>
              {entry.job ? <p className="mt-1 font-semibold text-ink">{entry.job}</p> : null}
              <ServiceLines entry={entry} />
              {editing === entry.id ? (
                <form
                  className="mt-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const miles = editMiles.trim() === "" ? 0 : Number(editMiles.replace(/,/g, ""));
                    if (update(entry.id, draft, { iso: editIso, miles, detail: editDetail })) {
                      setEditing(null);
                      setDraft("");
                      setEditIso("");
                      setEditMiles("");
                      setEditDetail({});
                    }
                  }}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-sm font-semibold text-muted" htmlFor={`date-${entry.id}`}>
                      Date
                      <input
                        id={`date-${entry.id}`}
                        type="date"
                        value={editIso}
                        onChange={(e) => setEditIso(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-card border border-line bg-paper px-3 text-base text-ink"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-muted" htmlFor={`miles-${entry.id}`}>
                      Miles
                      <input
                        id={`miles-${entry.id}`}
                        inputMode="numeric"
                        value={editMiles}
                        onChange={(e) => setEditMiles(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-card border border-line bg-paper px-3 text-base text-ink"
                      />
                    </label>
                  </div>
                  <ServiceFields idPrefix={`edit-${entry.id}`} value={editDetail} onChange={setEditDetail} />
                  <label className="mt-3 block text-sm font-semibold text-ink" htmlFor={`edit-${entry.id}`}>
                    Notes
                  <textarea
                    id={`edit-${entry.id}`}
                    value={draft}
                    maxLength={800}
                    rows={3}
                    onChange={(e) => setDraft(e.target.value)}
                    className="mt-2 w-full rounded-card border border-line bg-paper px-3 py-2 text-base text-ink"
                  />
                  </label>
                  <div className="mt-2 flex gap-2">
                    <Btn type="submit" className="px-3">
                      Save
                    </Btn>
                    <Btn
                      type="button"
                      variant="line"
                      className="px-3"
                      onClick={() => {
                        setEditing(null);
                        setDraft("");
                        setEditIso("");
                        setEditMiles("");
                        setEditDetail({});
                      }}
                    >
                      Cancel
                    </Btn>
                  </div>
                </form>
              ) : entry.note ? (
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{entry.note}</p>
              ) : null}
              {entry.files && entry.files.length > 0 && (
                <ul className="mt-3 flex gap-2 overflow-x-auto">
                  {entry.files.map((file) => (
                    <li key={file.id} className="shrink-0">
                      <button type="button" onClick={() => setView({ entryId: entry.id, file })} className="block" aria-label={`Open ${file.name}`}>
                        <StoredThumb file={file} />
                        {file.role ? <span className="mt-1 block text-center text-sm text-ink">{roleLabel(file.role)}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2 flex gap-4">
                {editing !== entry.id && (
                  <Btn
                    variant="text"
                    type="button"
                    onClick={() => {
                      setEditing(entry.id);
                      setDraft(entry.note);
                      setEditIso(entry.iso);
                      setEditMiles(entry.miles ? String(entry.miles) : "");
                      setEditDetail({
                        work: entry.work,
                        provider: entry.provider,
                        parts: entry.parts,
                        partsCost: entry.partsCost,
                        laborCost: entry.laborCost,
                        cost: entry.cost,
                        warranty: entry.warranty,
                        tech: entry.tech,
                        phone: entry.phone,
                      });
                    }}
                  >
                    Edit
                  </Btn>
                )}
                <Btn variant="text" className="text-stop" type="button" onClick={() => remove(entry.id)}>
                  Remove
                </Btn>
              </div>
            </li>
          ))}
        </ul>
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn variant="line" className="px-3" onClick={() => setBackupOpen(true)}>
          Export backup
        </Btn>
        <Btn variant="line" className="px-3" onClick={() => downloadHistory(log)}>
          Export history
        </Btn>
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-sheet px-4 text-sm font-semibold">
          Restore
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const result = await previewBackup(file);
              if (!result.ok) {
                flash(result.message);
                return;
              }
              setRestoreLook(result.look);
            }}
          />
        </label>
      </div>
      {backupOpen && <BackupSheet onClose={() => setBackupOpen(false)} />}
      {restoreLook && (
        <RestoreSheet
          look={restoreLook}
          onClose={() => setRestoreLook(null)}
          onRestore={() => {
            const plan = restoreLook.plan;
            setRestoreLook(null);
            void finishRestore(plan);
          }}
        />
      )}
      <div className="mt-4">
        <label className="block" htmlFor="service-task">
          <span className="block text-sm font-semibold text-ink">Schedule job</span>
          <select
            id="service-task"
            value={taskPick}
            onChange={(e) => {
              const id = e.target.value;
              setTaskPick(id);
              const task = scheduleJobs.find((item) => item.id === id);
              const nextJob = task ? task.title : job;
              if (task) setJob(task.title);
              remember(note, nextJob, pending);
            }}
            className="mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base text-ink"
          >
            <option value="">Not a scheduled job</option>
            {scheduleJobs.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm text-muted">Choosing a schedule job marks it done on the date below, unless the schedule already has a later date.</p>
        <label className="mt-3 block" htmlFor="service-job">
          <span className="block text-sm font-semibold text-ink">Job</span>
          <input
            id="service-job"
            value={job}
            onChange={(e) => {
              const next = e.target.value;
              setJob(next);
              const match = scheduleJobs.find((task) => task.title === next.trim());
              setTaskPick(match?.id ?? "");
              remember(note, next, pending);
            }}
            maxLength={80}
            placeholder="Not on the schedule, such as a dent repair"
            className="mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base"
          />
        </label>
        <label className="mt-3 block" htmlFor="service-note">
          <span className="block text-sm font-semibold text-ink">Service note</span>
          <input
            id="service-note"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              remember(e.target.value, job, pending);
            }}
            placeholder="Rotated tires, star torque 110"
            className="mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base"
          />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold text-ink" htmlFor="service-date">
            Date
            <input
              id="service-date"
              type="date"
              value={entryIso}
              onChange={(e) => setEntryIso(e.target.value)}
              className="mt-2 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base text-ink"
            />
          </label>
          <label className="block text-sm font-semibold text-ink" htmlFor="service-miles">
            Miles
            <input
              id="service-miles"
              inputMode="numeric"
              value={entryMiles}
              onChange={(e) => setEntryMiles(e.target.value)}
              placeholder={odo > 0 ? String(odo) : "Trailer miles"}
              className="mt-2 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base text-ink"
            />
          </label>
        </div>
        <ServiceFields idPrefix="service" value={detail} onChange={setDetail} />
        {pending.length > 0 && (
          <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {pending.map((file) => (
              <li key={file.id} className="relative shrink-0">
                <PendingThumb file={file} />
                <label className="mt-1 block text-sm text-ink" htmlFor={`role-${file.id}`}>
                  <span className="sr-only">What this file is</span>
                  <select
                    id={`role-${file.id}`}
                    value={file.role ?? ""}
                    onChange={(e) => {
                      const role = e.target.value as LogFile["role"] | "";
                      setPending((current) => current.map((item) => (item.id === file.id ? { ...item, role: role || undefined } : item)));
                    }}
                    className="min-h-11 w-full rounded-card border border-line bg-paper px-1 text-sm text-ink"
                  >
                    <option value="">Photo</option>
                    <option value="before">Before</option>
                    <option value="after">After</option>
                    <option value="receipt">Receipt</option>
                    <option value="invoice">Invoice</option>
                  </select>
                </label>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => dropPending(file.id)}
                  className="absolute -right-1 -top-1 grid size-11 place-items-center"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-inverse text-on-navy">
                    <X className="size-3.5" aria-hidden />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-sheet px-3 text-sm font-semibold text-ink">
            <Camera className="size-5 shrink-0" aria-hidden />
            Take photo
            <input
              id="log-photo"
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                void takeFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-sheet px-3 text-sm font-semibold text-ink">
            <ScanLine className="size-5 shrink-0" aria-hidden />
            Scan or file
            <input
              id="log-scan"
              type="file"
              accept="image/*,application/pdf,.pdf"
              multiple
              className="sr-only"
              onChange={(e) => {
                void takeFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-sm text-muted">On iPhone, Scan Documents is in the file sheet. Photos are resized before they are saved.</p>
        {log.length >= 200 ? <p className="mt-2 text-sm font-semibold text-ink">The log is full at 200. Saving another entry removes the oldest one and its photos.</p> : null}
        {photoError ? (
          <div className="mt-2 flex items-start gap-2" role="alert">
            <p className="flex-1 text-sm font-semibold text-stop">{photoError}</p>
            <button type="button" onClick={() => setPhotoError("")} aria-label="Close" className="flex min-h-11 min-w-11 items-center justify-center text-muted">
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : null}
        <Btn
          className="mt-3 w-full disabled:opacity-40"
          disabled={busy || (!note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail))}
          aria-describedby={!note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail) ? "log-save-why" : undefined}
          onClick={() => void saveEntry()}
        >
          {busy ? "Working…" : "Save in the log"}
        </Btn>
        {!note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail) ? (
          <p id="log-save-why" className="mt-2 text-sm font-semibold text-ink">Add a job, a note, or a photo.</p>
        ) : null}
      </div>
      {view && (
        <FileViewer
          file={view.file}
          onClose={() => setView(null)}
          onRemove={() => {
            removeFile(view.entryId, view.file.id);
            setView(null);
            flash("Removed");
          }}
        />
      )}
    </div>
  );
}

function serviceFilled(detail: ServiceDetail) {
  return Object.values(detail).some((value) => typeof value === "string" && value.trim());
}

const SERVICE_FIELDS: { key: keyof ServiceDetail; label: string; max: number }[] = [
  { key: "work", label: "Work performed", max: 200 },
  { key: "provider", label: "Service provider", max: 80 },
  { key: "parts", label: "Parts", max: 200 },
  { key: "partsCost", label: "Parts cost", max: 20 },
  { key: "laborCost", label: "Labor cost", max: 20 },
  { key: "cost", label: "Total cost", max: 20 },
  { key: "warranty", label: "Warranty", max: 200 },
  { key: "tech", label: "Technician", max: 80 },
  { key: "phone", label: "Technician phone", max: 40 },
];

function ServiceFields({ idPrefix, value, onChange }: { idPrefix: string; value: ServiceDetail; onChange: (next: ServiceDetail) => void }) {
  return (
    <div className="mt-3 space-y-3">
      {SERVICE_FIELDS.map((field) => (
        <label key={field.key} className="block text-sm font-semibold text-ink" htmlFor={`${idPrefix}-${field.key}`}>
          {field.label}
          <input
            id={`${idPrefix}-${field.key}`}
            value={field.key === "cost" ? value.cost || serviceTotal(value.partsCost, value.laborCost) : (value[field.key] ?? "")}
            maxLength={field.max}
            inputMode={field.key === "partsCost" || field.key === "laborCost" || field.key === "cost" ? "decimal" : undefined}
            onChange={(e) => {
              const raw = e.target.value;
              if (field.key !== "partsCost" && field.key !== "laborCost") {
                onChange({ ...value, [field.key]: raw });
                return;
              }
              const next = { ...value, [field.key]: raw };
              const total = serviceTotal(next.partsCost, next.laborCost);
              onChange(total ? { ...next, cost: total } : next);
            }}
            className="mt-1 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base font-normal text-ink"
          />
        </label>
      ))}
    </div>
  );
}

function ServiceLines({ entry }: { entry: LogEntry }) {
  const total = entry.cost?.trim() || serviceTotal(entry.partsCost, entry.laborCost);
  const rows = SERVICE_FIELDS.map((field) => {
    const text = field.key === "cost" ? total : entry[field.key];
    return [field.label, text] as const;
  }).filter((row): row is readonly [string, string] => Boolean(row[1]));
  if (!rows.length) return null;
  return (
    <dl className="mt-2">
      {rows.map(([label, text]) => (
        <div key={label} className="mt-1">
          <dt className="text-sm font-semibold text-ink">{label}</dt>
          <dd className="text-sm text-ink">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function roleLabel(role: NonNullable<LogFile["role"]>) {
  if (role === "before") return "Before";
  if (role === "after") return "After";
  if (role === "receipt") return "Receipt";
  return "Invoice";
}

function ProviderHistory({ log }: { log: LogEntry[] }) {
  const counts = new Map<string, number>();
  for (const entry of log) {
    const name = entry.provider?.trim();
    if (!name) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const shops = [...counts.entries()];
  if (!shops.length) return null;
  return (
    <p className="mt-3 text-sm text-ink">
      Shops on this phone: {shops.map(([name, count]) => (count === 1 ? name : `${name} (${count})`)).join(", ")}.
    </p>
  );
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadHistory(log: LogEntry[]) {
  const header = ["Date", "Miles", "Job", "Work performed", "Service provider", "Parts", "Parts cost", "Labor cost", "Total cost", "Warranty", "Technician", "Phone", "Notes", "Files"];
  const lines = log.map((entry) =>
    [
      entry.iso,
      entry.miles ? String(entry.miles) : "",
      entry.job ?? "",
      entry.work ?? "",
      entry.provider ?? "",
      entry.parts ?? "",
      entry.partsCost ?? "",
      entry.laborCost ?? "",
      entry.cost ?? "",
      entry.warranty ?? "",
      entry.tech ?? "",
      entry.phone ?? "",
      entry.note,
      (entry.files ?? []).map((file) => (file.role ? `${roleLabel(file.role)}: ${file.name}` : file.name)).join("; "),
    ]
      .map(csvCell)
      .join(","),
  );
  const file = new File([[header.map(csvCell).join(","), ...lines].join("\n")], "rivetcare-service.csv", { type: "text/csv" });
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = "rivetcare-service.csv";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function PendingThumb({ file }: { file: PendingFile }) {
  if (file.mime === "application/pdf") return <PdfTile name={file.name} />;
  return <img src={file.url} alt="" className="size-20 rounded-card border border-line object-cover" />;
}

function StoredThumb({ file }: { file: LogFile }) {
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (file.mime === "application/pdf") return;
    let dead = false;
    let current = "";
    getFile(file.id)
      .then((blob) => {
        if (dead) return;
        if (!blob) {
          setMissing(true);
          return;
        }
        current = URL.createObjectURL(blob);
        setUrl(current);
      })
      .catch(() => {
        if (!dead) setMissing(true);
      });
    return () => {
      dead = true;
      if (current) URL.revokeObjectURL(current);
    };
  }, [file.id, file.mime]);
  if (file.mime === "application/pdf") return <PdfTile name={file.name} />;
  if (missing) return <MissingTile />;
  if (!url) return <span className="block size-20 rounded-card border border-line bg-paper" />;
  return <img src={url} alt="" className="size-20 rounded-card border border-line object-cover" />;
}

function PdfTile({ name }: { name: string }) {
  return (
    <span className="grid size-20 content-center justify-items-center overflow-hidden rounded-card border border-line bg-paper px-1 text-center">
      <FileText className="size-5 text-accent" aria-hidden />
      <span className="line-clamp-2 text-xs font-semibold leading-tight text-ink">{name.replace(/\.pdf$/i, "")}</span>
    </span>
  );
}

function MissingTile() {
  return <span className="grid size-20 place-items-center rounded-card border border-line bg-paper px-1 text-center text-xs font-semibold leading-tight text-muted">Not on this phone</span>;
}

function FileViewer({ file, onClose, onRemove }: { file: LogFile; onClose: () => void; onRemove: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const safeRef = useRef<Blob | null>(null);
  useEffect(() => {
    closeRef.current?.focus();
    let dead = false;
    let current = "";
    safeRef.current = null;
    getFile(file.id)
      .then(async (blob) => {
        if (dead) return;
        if (!blob) {
          setMissing(true);
          return;
        }
        const safe = await trustedBlob(blob, file.mime);
        if (dead) return;
        if (!safe) {
          setMissing(true);
          return;
        }
        safeRef.current = safe;
        current = URL.createObjectURL(safe);
        setUrl(current);
      })
      .catch(() => {
        if (!dead) setMissing(true);
      });
    return () => {
      dead = true;
      safeRef.current = null;
      if (current) URL.revokeObjectURL(current);
    };
  }, [file.id, file.mime]);

  async function share() {
    const blob = safeRef.current;
    if (!blob) {
      useApp.getState().flash("That file is not on this phone.");
      return;
    }
    const shared = new File([blob], file.name, { type: blob.type || file.mime });
    try {
      if (navigator.canShare?.({ files: [shared] })) {
        await navigator.share({ files: [shared], title: file.name });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
  }

  return createPortal(
    <div className="no-print fixed inset-0 z-40 flex justify-center bg-inverse" role="dialog" aria-modal="true" aria-label={file.name}>
      <div className="flex h-full w-full max-w-lg flex-col">
        <div className="safe-top flex items-center justify-between px-2">
          <button ref={closeRef} type="button" onClick={onClose} className="flex min-h-11 items-center px-2 text-sm font-semibold text-on-navy" aria-label="Back">
            <ChevronLeft className="size-5 shrink-0" aria-hidden />
            Back
          </button>
          <button type="button" onClick={() => void share()} disabled={!url} className="min-h-11 px-3 text-sm font-semibold text-on-navy disabled:opacity-40">
            Share
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center px-4">
          {missing && <p className="text-sm text-on-navy">That file is not on this phone.</p>}
          {!missing && !url && <p className="text-sm text-on-navy">Opening…</p>}
          {url && file.mime !== "application/pdf" && <img src={url} alt={file.name} className="max-h-full max-w-full object-contain" />}
          {url && file.mime === "application/pdf" && (
            <a href={url} target="_blank" rel="noopener" className="rounded-full bg-sheet px-4 py-3 text-sm font-semibold text-accent">
              Open {file.name}
            </a>
          )}
        </div>
        <div className="safe-bottom bg-sheet px-4 pt-4">
          <p className="text-sm font-semibold text-ink">{file.name}</p>
          <Btn variant="text" className="mt-1 text-stop" type="button" onClick={onRemove}>
            Remove this file
          </Btn>
        </div>
      </div>
    </div>,
    document.body,
  );
}
