import type { Persisted } from "@/lib/store";

export const STORE_SCHEMA = 1;
export const STORE_KEY = "rivetcare-v1";
export const RAW_KEY = "rivetcare-v1-before-trim";
export const UNREADABLE_TOAST = "The saved copy on this phone could not be read. It was kept. This change was not saved.";
export const NEWER_TOAST = "This phone has a newer copy of the book. This version will not change it.";
export const STALE_TOAST = "Another tab saved first. This change was not saved.";

type SaveBlock = false | "unreadable" | "newer";
type SaveProblem = "" | "newer" | "stale" | "full";

export type PersistHost = {
  flash: (msg: string) => void;
  setState: (patch: object) => void;
  getToast: () => string;
  getState: () => object;
  toPersisted: (state: object) => Persisted;
  fieldsFrom: (row: Persisted) => object;
};

let host: PersistHost | null = null;
let saveBlocked: SaveBlock = false;
let saveProblem: SaveProblem = "";
let seenRev = 0;
let saveInside = false;
let dropped = false;
let clearKeptRaw = false;
let commitTail: Promise<void> = Promise.resolve();

export function bindPersist(next: PersistHost) {
  host = next;
}

export function saveProblemNow(): SaveProblem {
  return saveProblem;
}

export function markDropped() {
  dropped = true;
}

export function armClearKeptRaw() {
  clearKeptRaw = true;
}

function keepBroken(raw: string) {
  try {
    localStorage.setItem("rivetcare-v1-unreadable", raw);
  } catch {
    /* the raw text is still held in memory */
  }
}

export function load(): { data: Partial<Persisted>; block: SaveBlock; kept: string } {
  if (typeof window === "undefined") return { data: {}, block: false, kept: "" };
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {
    return { data: {}, block: false, kept: "" };
  }
  if (!raw) return { data: {}, block: false, kept: "" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    keepBroken(raw);
    saveBlocked = "unreadable";
    return { data: {}, block: "unreadable", kept: raw };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    keepBroken(raw);
    saveBlocked = "unreadable";
    return { data: {}, block: "unreadable", kept: raw };
  }
  const row = parsed as Persisted;
  if (typeof row.schema === "number" && row.schema > STORE_SCHEMA) {
    saveBlocked = "newer";
    return { data: {}, block: "newer", kept: "" };
  }
  seenRev = typeof row.rev === "number" && Number.isFinite(row.rev) && row.rev >= 0 ? row.rev : 0;
  saveBlocked = false;
  return { data: row, block: false, kept: "" };
}

function saveNow(p: Persisted, quiet = false): boolean {
  if (typeof window === "undefined") return true;
  if (dropped) {
    saveProblem = "stale";
    return false;
  }
  saveProblem = "";
  if (saveBlocked === "newer") {
    saveProblem = "newer";
    return false;
  }
  let currentRev = 0;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const row = parsed as Persisted;
        if (typeof row.schema === "number" && row.schema > STORE_SCHEMA) {
          saveBlocked = "newer";
          saveProblem = "newer";
          return false;
        }
        if (typeof row.rev === "number" && Number.isFinite(row.rev) && row.rev >= 0) currentRev = row.rev;
      }
    } else if (seenRev > 0) {
      dropped = true;
      saveProblem = "stale";
      window.location.reload();
      return false;
    }
  } catch {
    /* a broken value can be replaced by a restore */
  }
  if (currentRev > seenRev) {
    saveProblem = "stale";
    adoptExternalSave("quiet");
    return false;
  }
  const nextRev = currentRev + 1;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...p, schema: STORE_SCHEMA, rev: nextRev }));
    seenRev = nextRev;
    if (saveBlocked === "unreadable") saveBlocked = false;
    if (clearKeptRaw) {
      clearKeptRaw = false;
      try {
        localStorage.removeItem(RAW_KEY);
      } catch {
        /* the extra copy can stay until the phone is erased */
      }
    }
    return true;
  } catch {
    saveProblem = "full";
    if (!quiet) host?.flash("This phone is full. That change was not saved.");
    return false;
  }
}

export function save(p: Persisted, quiet = false): Promise<boolean> {
  const locks = typeof document !== "undefined" && typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (locks && !saveInside) {
    return locks.request(STORE_KEY, () => {
      saveInside = true;
      try {
        return saveNow(p, quiet);
      } finally {
        saveInside = false;
      }
    });
  }
  return Promise.resolve(saveNow(p, quiet));
}

type PatchSource = object | ((live: any) => object | null);

/** Run a save after any save already waiting. */
export function enqueue<T>(job: () => T | Promise<T>): Promise<T> {
  const queued = typeof document !== "undefined" && typeof navigator !== "undefined" && navigator.locks;
  if (!queued) return Promise.resolve(job());
  const run = commitTail.then(() => Promise.resolve(job()));
  commitTail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function applyCommit(source: PatchSource): Promise<boolean> {
  const live = host?.getState();
  if (!live) return Promise.resolve(false);
  const patch = typeof source === "function" ? source(live) : source;
  if (!patch) return Promise.resolve(false);
  if (!Object.keys(patch).length) return Promise.resolve(true);
  return save(host!.toPersisted({ ...live, ...patch }), true).then((ok) => {
    if (!ok) {
      const toast = saveProblem === "newer" ? NEWER_TOAST : saveProblem === "stale" ? STALE_TOAST : "This phone is full. That change was not saved.";
      host?.setState({ toast });
      if (saveProblem !== "stale") {
        const shown = toast;
        window.setTimeout(() => {
          if (host?.getToast() === shown) host.setState({ toast: "" });
        }, 1600);
      }
      return false;
    }
    host?.setState({ ...patch, keptRaw: "" });
    return true;
  });
}

/** Write the change first. The screen updates only when the phone accepts it. */
export function commit(source: PatchSource): Promise<boolean> {
  if (saveBlocked === "unreadable") {
    host?.setState({ toast: UNREADABLE_TOAST });
    return Promise.resolve(false);
  }
  if (saveBlocked === "newer") {
    host?.setState({ toast: NEWER_TOAST });
    return Promise.resolve(false);
  }
  return enqueue(() => applyCommit(source)).then((ok) => ok);
}

/** Another tab wrote the phone copy. Adopt it. A quiet adopt is the stale save refusing to overwrite. */
export function adoptExternalSave(why: "tab" | "quiet" = "tab") {
  if (typeof window === "undefined" || !host) return;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {
    return;
  }
  if (!raw) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
  const row = parsed as Persisted;
  if (typeof row.schema === "number" && row.schema > STORE_SCHEMA) {
    saveBlocked = "newer";
    saveProblem = "newer";
    host.setState({ toast: NEWER_TOAST, keptRaw: "" });
    return;
  }
  const rev = typeof row.rev === "number" && Number.isFinite(row.rev) && row.rev >= 0 ? row.rev : 0;
  if (rev <= seenRev) return;
  seenRev = rev;
  if (saveBlocked === "newer") saveBlocked = false;
  host.setState({
    ...host.fieldsFrom(row),
    keptRaw: "",
    ...(why === "tab" ? { toast: "Updated from another tab." } : {}),
  });
}
