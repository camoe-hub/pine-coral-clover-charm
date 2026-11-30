import { i as __toESM } from "../_runtime.mjs";
import { n as tasks } from "./schedule-AmHNloLy.mjs";
import { b as procedureFits, l as coachYear, m as modelById } from "./checklists-CYZuG9Db.mjs";
import { d as require_react_dom, q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as prepareFile, I as putFile, Q as todayIso, U as serviceTotal, b as formatWhen, et as trustedBlob, m as deleteFile, nt as useApp, x as getFile } from "./store-C5laPtY9.mjs";
import { A as ChevronLeft, C as FileText, M as Camera, n as X, u as ScanLine } from "../_libs/lucide-react.mjs";
import { a as Btn, d as PageTitle, l as Kicker } from "./router-4QzRAbMg.mjs";
import { o as useBackLayer } from "./routes-DCtDo_Zb.mjs";
import { RestoreSheet, n as BackupSheet, r as previewBackup, t as applyBackupFiles } from "./backup-view-D6WcxbEy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/log-view-Dm9E3Y8h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = require_react_dom();
function fileError(err) {
	if (err instanceof Error && err.message === "too-big") return "That file is over 15 MB";
	if (err instanceof Error && err.message === "bad-type") return "Use a photo or a PDF";
	if (err instanceof Error && err.message === "heic") return "This photo is HEIC. Set the iPhone camera to Most Compatible, or choose a JPEG.";
	if (err instanceof Error && err.message === "odd-image") return "This photo format cannot be saved. Choose a JPEG or PNG.";
	return "Could not read that file";
}
function LogView() {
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
	const [note, setNote] = (0, import_react.useState)("");
	const [job, setJob] = (0, import_react.useState)("");
	const [taskPick, setTaskPick] = (0, import_react.useState)("");
	const [entryIso, setEntryIso] = (0, import_react.useState)("");
	const [entryMiles, setEntryMiles] = (0, import_react.useState)(odo > 0 ? String(odo) : "");
	const [detail, setDetail] = (0, import_react.useState)({});
	const [pending, setPending] = (0, import_react.useState)([]);
	const draftTimer = (0, import_react.useRef)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [view, setView] = (0, import_react.useState)(null);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [editIso, setEditIso] = (0, import_react.useState)("");
	const [editMiles, setEditMiles] = (0, import_react.useState)("");
	const [editDetail, setEditDetail] = (0, import_react.useState)({});
	const [backupOpen, setBackupOpen] = (0, import_react.useState)(false);
	const [restoreLook, setRestoreLook] = (0, import_react.useState)(null);
	useBackLayer(backupOpen, () => setBackupOpen(false));
	useBackLayer(restoreLook !== null, () => setRestoreLook(null));
	useBackLayer(view !== null, () => setView(null));
	const [photoError, setPhotoError] = (0, import_react.useState)("");
	const pendingRef = (0, import_react.useRef)(pending);
	pendingRef.current = pending;
	const noteRef = (0, import_react.useRef)(note);
	const jobRef = (0, import_react.useRef)(job);
	noteRef.current = note;
	jobRef.current = job;
	function remember(nextNote, nextJob, files, now = false) {
		if (draftTimer.current != null) window.clearTimeout(draftTimer.current);
		const modelAt = useApp.getState().modelId;
		const write = () => {
			if (useApp.getState().modelId !== modelAt) return;
			setLogDraft({
				note: nextNote,
				job: nextJob,
				files: files.map(({ id, name, mime }) => ({
					id,
					name,
					mime
				}))
			});
		};
		if (now) write();
		else draftTimer.current = window.setTimeout(write, 300);
	}
	(0, import_react.useEffect)(() => {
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
		if (!files.length) return () => {
			cancel = true;
		};
		(async () => {
			const restored = [];
			for (const file of files) {
				const blob = await getFile(file.id);
				if (cancel) break;
				if (!blob) continue;
				restored.push({
					id: file.id,
					name: file.name,
					mime: file.mime,
					blob,
					url: URL.createObjectURL(blob)
				});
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
	(0, import_react.useEffect)(() => {
		return () => {
			for (const file of pendingRef.current) URL.revokeObjectURL(file.url);
		};
	}, []);
	async function takeFiles(list) {
		if (!list?.length || busy) return;
		setBusy(true);
		const next = [];
		try {
			for (const file of [...list]) {
				if (pending.length + next.length >= 6) {
					flash("Six files at a time");
					break;
				}
				try {
					const prepared = await prepareFile(file);
					next.push({
						id: crypto.randomUUID(),
						...prepared,
						url: URL.createObjectURL(prepared.blob)
					});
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
	async function finishRestore(plan) {
		try {
			await applyBackupFiles(plan, flash);
		} catch {
			flash("Could not restore. Nothing was replaced.");
		}
	}
	function dropPending(id) {
		setPending((current) => {
			const hit = current.find((file) => file.id === id);
			if (hit) URL.revokeObjectURL(hit.url);
			const left = current.filter((file) => file.id !== id);
			remember(noteRef.current, jobRef.current, left, true);
			return left;
		});
		deleteFile(id);
	}
	async function saveEntry() {
		if (busy || !note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail)) return;
		const miles = entryMiles.trim() === "" ? odo : Number(entryMiles.replace(/,/g, ""));
		if (entryMiles.trim() !== "" && !Number.isFinite(miles)) {
			flash("Miles should be a number");
			return;
		}
		setBusy(true);
		try {
			for (const file of pending) await putFile(file.id, file.blob);
			if (!await Promise.resolve(add(note, pending.map((file) => ({
				id: file.id,
				name: file.name,
				mime: file.mime,
				...file.role ? { role: file.role } : {}
			})), job, false, {
				iso: entryIso || todayIso(),
				miles,
				detail,
				taskId: taskPick || void 0
			}))) return;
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "On this phone" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: "Service log"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			variant: "text",
			className: "mt-2",
			type: "button",
			onClick: () => useApp.getState().push({ name: "desk" }),
			children: "Shop sheet"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-sm text-muted",
			children: [
				"Notes and photos stay with this trailer. A different coach has its own miles and log. Clearing the phone’s data deletes them, so keep a backup file.",
				" ",
				odo ? `Current odometer ${odo.toLocaleString()} mi.` : "Add the mileage on Maintain so the schedule can use it."
			]
		}),
		log.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Record your first service visit. A job, a photo, or a receipt is enough."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderHistory, { log }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 space-y-2",
			children: log.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-card border border-rule bg-sheet p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm tabular-nums text-muted",
						children: [formatWhen(entry.iso), entry.miles ? ` · ${entry.miles.toLocaleString()} mi` : ""]
					}),
					entry.job ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-semibold text-ink",
						children: entry.job
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceLines, { entry }),
					editing === entry.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-2",
						onSubmit: (e) => {
							e.preventDefault();
							const miles = editMiles.trim() === "" ? 0 : Number(editMiles.replace(/,/g, ""));
							if (update(entry.id, draft, {
								iso: editIso,
								miles,
								detail: editDetail
							})) {
								setEditing(null);
								setDraft("");
								setEditIso("");
								setEditMiles("");
								setEditDetail({});
							}
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-semibold text-muted",
									htmlFor: `date-${entry.id}`,
									children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: `date-${entry.id}`,
										type: "date",
										value: editIso,
										onChange: (e) => setEditIso(e.target.value),
										className: "mt-1 min-h-11 w-full rounded-card border border-line bg-paper px-3 text-base text-ink"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-semibold text-muted",
									htmlFor: `miles-${entry.id}`,
									children: ["Miles", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: `miles-${entry.id}`,
										inputMode: "numeric",
										value: editMiles,
										onChange: (e) => setEditMiles(e.target.value),
										className: "mt-1 min-h-11 w-full rounded-card border border-line bg-paper px-3 text-base text-ink"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceFields, {
								idPrefix: `edit-${entry.id}`,
								value: editDetail,
								onChange: setEditDetail
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-3 block text-sm font-semibold text-ink",
								htmlFor: `edit-${entry.id}`,
								children: ["Notes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: `edit-${entry.id}`,
									value: draft,
									maxLength: 800,
									rows: 3,
									onChange: (e) => setDraft(e.target.value),
									className: "mt-2 w-full rounded-card border border-line bg-paper px-3 py-2 text-base text-ink"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
									type: "submit",
									className: "px-3",
									children: "Save"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
									type: "button",
									variant: "line",
									className: "px-3",
									onClick: () => {
										setEditing(null);
										setDraft("");
										setEditIso("");
										setEditMiles("");
										setEditDetail({});
									},
									children: "Cancel"
								})]
							})
						]
					}) : entry.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 whitespace-pre-wrap text-sm text-ink",
						children: entry.note
					}) : null,
					entry.files && entry.files.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex gap-2 overflow-x-auto",
						children: entry.files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setView({
									entryId: entry.id,
									file
								}),
								className: "block",
								"aria-label": `Open ${file.name}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredThumb, { file }), file.role ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-center text-sm text-ink",
									children: roleLabel(file.role)
								}) : null]
							})
						}, file.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex gap-4",
						children: [editing !== entry.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							variant: "text",
							type: "button",
							onClick: () => {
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
									phone: entry.phone
								});
							},
							children: "Edit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							variant: "text",
							className: "text-stop",
							type: "button",
							onClick: () => remove(entry.id),
							children: "Remove"
						})]
					})
				]
			}, entry.id))
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					variant: "line",
					className: "px-3",
					onClick: () => setBackupOpen(true),
					children: "Export backup"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					variant: "line",
					className: "px-3",
					onClick: () => downloadHistory(log),
					children: "Export history"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-sheet px-4 text-sm font-semibold",
					children: ["Restore", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "application/json,.json",
						className: "sr-only",
						onChange: async (e) => {
							const file = e.target.files?.[0];
							e.target.value = "";
							if (!file) return;
							const result = await previewBackup(file);
							if (!result.ok) {
								flash(result.message);
								return;
							}
							setRestoreLook(result.look);
						}
					})]
				})
			]
		}),
		backupOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackupSheet, { onClose: () => setBackupOpen(false) }),
		restoreLook && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RestoreSheet, {
			look: restoreLook,
			onClose: () => setRestoreLook(null),
			onRestore: () => {
				const plan = restoreLook.plan;
				setRestoreLook(null);
				finishRestore(plan);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					htmlFor: "service-task",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-semibold text-ink",
						children: "Schedule job"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "service-task",
						value: taskPick,
						onChange: (e) => {
							const id = e.target.value;
							setTaskPick(id);
							const task = scheduleJobs.find((item) => item.id === id);
							const nextJob = task ? task.title : job;
							if (task) setJob(task.title);
							remember(note, nextJob, pending);
						},
						className: "mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Not a scheduled job"
						}), scheduleJobs.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: task.id,
							children: task.title
						}, task.id))]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Choosing a schedule job marks it done on the date below, unless the schedule already has a later date."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block",
					htmlFor: "service-job",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-semibold text-ink",
						children: "Job"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "service-job",
						value: job,
						onChange: (e) => {
							const next = e.target.value;
							setJob(next);
							const match = scheduleJobs.find((task) => task.title === next.trim());
							setTaskPick(match?.id ?? "");
							remember(note, next, pending);
						},
						maxLength: 80,
						placeholder: "Not on the schedule, such as a dent repair",
						className: "mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block",
					htmlFor: "service-note",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm font-semibold text-ink",
						children: "Service note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "service-note",
						value: note,
						onChange: (e) => {
							setNote(e.target.value);
							remember(e.target.value, job, pending);
						},
						placeholder: "Rotated tires, star torque 110",
						className: "mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-base"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-semibold text-ink",
						htmlFor: "service-date",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "service-date",
							type: "date",
							value: entryIso,
							onChange: (e) => setEntryIso(e.target.value),
							className: "mt-2 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base text-ink"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-semibold text-ink",
						htmlFor: "service-miles",
						children: ["Miles", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "service-miles",
							inputMode: "numeric",
							value: entryMiles,
							onChange: (e) => setEntryMiles(e.target.value),
							placeholder: odo > 0 ? String(odo) : "Trailer miles",
							className: "mt-2 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base text-ink"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceFields, {
					idPrefix: "service",
					value: detail,
					onChange: setDetail
				}),
				pending.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex gap-2 overflow-x-auto pb-1",
					children: pending.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "relative shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PendingThumb, { file }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-1 block text-sm text-ink",
								htmlFor: `role-${file.id}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "What this file is"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									id: `role-${file.id}`,
									value: file.role ?? "",
									onChange: (e) => {
										const role = e.target.value;
										setPending((current) => current.map((item) => item.id === file.id ? {
											...item,
											role: role || void 0
										} : item));
									},
									className: "min-h-11 w-full rounded-card border border-line bg-paper px-1 text-sm text-ink",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Photo"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "before",
											children: "Before"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "after",
											children: "After"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "receipt",
											children: "Receipt"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "invoice",
											children: "Invoice"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Remove ${file.name}`,
								onClick: () => dropPending(file.id),
								className: "absolute -right-1 -top-1 grid size-11 place-items-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-6 place-items-center rounded-full bg-inverse text-on-navy",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "size-3.5",
										"aria-hidden": true
									})
								})
							})
						]
					}, file.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-sheet px-3 text-sm font-semibold text-ink",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
								className: "size-5 shrink-0",
								"aria-hidden": true
							}),
							"Take photo",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "log-photo",
								type: "file",
								accept: "image/*",
								capture: "environment",
								className: "sr-only",
								onChange: (e) => {
									takeFiles(e.target.files);
									e.target.value = "";
								}
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-sheet px-3 text-sm font-semibold text-ink",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
								className: "size-5 shrink-0",
								"aria-hidden": true
							}),
							"Scan or file",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "log-scan",
								type: "file",
								accept: "image/*,application/pdf,.pdf",
								multiple: true,
								className: "sr-only",
								onChange: (e) => {
									takeFiles(e.target.files);
									e.target.value = "";
								}
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "On iPhone, Scan Documents is in the file sheet. Photos are resized before they are saved."
				}),
				log.length >= 200 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm font-semibold text-ink",
					children: "The log is full at 200. Saving another entry removes the oldest one and its photos."
				}) : null,
				photoError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-start gap-2",
					role: "alert",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "flex-1 text-sm font-semibold text-stop",
						children: photoError
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhotoError(""),
						"aria-label": "Close",
						className: "flex min-h-11 min-w-11 items-center justify-center text-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					className: "mt-3 w-full disabled:opacity-40",
					disabled: busy || !note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail),
					"aria-describedby": !note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail) ? "log-save-why" : void 0,
					onClick: () => void saveEntry(),
					children: busy ? "Working…" : "Save in the log"
				}),
				!note.trim() && !job.trim() && pending.length === 0 && !serviceFilled(detail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "log-save-why",
					className: "mt-2 text-sm font-semibold text-ink",
					children: "Add a job, a note, or a photo."
				}) : null
			]
		}),
		view && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileViewer, {
			file: view.file,
			onClose: () => setView(null),
			onRemove: () => {
				removeFile(view.entryId, view.file.id);
				setView(null);
				flash("Removed");
			}
		})
	] });
}
function serviceFilled(detail) {
	return Object.values(detail).some((value) => typeof value === "string" && value.trim());
}
var SERVICE_FIELDS = [
	{
		key: "work",
		label: "Work performed",
		max: 200
	},
	{
		key: "provider",
		label: "Service provider",
		max: 80
	},
	{
		key: "parts",
		label: "Parts",
		max: 200
	},
	{
		key: "partsCost",
		label: "Parts cost",
		max: 20
	},
	{
		key: "laborCost",
		label: "Labor cost",
		max: 20
	},
	{
		key: "cost",
		label: "Total cost",
		max: 20
	},
	{
		key: "warranty",
		label: "Warranty",
		max: 200
	},
	{
		key: "tech",
		label: "Technician",
		max: 80
	},
	{
		key: "phone",
		label: "Technician phone",
		max: 40
	}
];
function ServiceFields({ idPrefix, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 space-y-3",
		children: SERVICE_FIELDS.map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "block text-sm font-semibold text-ink",
			htmlFor: `${idPrefix}-${field.key}`,
			children: [field.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: `${idPrefix}-${field.key}`,
				value: field.key === "cost" ? value.cost || serviceTotal(value.partsCost, value.laborCost) : value[field.key] ?? "",
				maxLength: field.max,
				inputMode: field.key === "partsCost" || field.key === "laborCost" || field.key === "cost" ? "decimal" : void 0,
				onChange: (e) => {
					const raw = e.target.value;
					if (field.key !== "partsCost" && field.key !== "laborCost") {
						onChange({
							...value,
							[field.key]: raw
						});
						return;
					}
					const next = {
						...value,
						[field.key]: raw
					};
					const total = serviceTotal(next.partsCost, next.laborCost);
					onChange(total ? {
						...next,
						cost: total
					} : next);
				},
				className: "mt-1 min-h-11 w-full rounded-card border border-line bg-sheet px-3 text-base font-normal text-ink"
			})]
		}, field.key))
	});
}
function ServiceLines({ entry }) {
	const total = entry.cost?.trim() || serviceTotal(entry.partsCost, entry.laborCost);
	const rows = SERVICE_FIELDS.map((field) => {
		const text = field.key === "cost" ? total : entry[field.key];
		return [field.label, text];
	}).filter((row) => Boolean(row[1]));
	if (!rows.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
		className: "mt-2",
		children: rows.map(([label, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-sm font-semibold text-ink",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "text-sm text-ink",
				children: text
			})]
		}, label))
	});
}
function roleLabel(role) {
	if (role === "before") return "Before";
	if (role === "after") return "After";
	if (role === "receipt") return "Receipt";
	return "Invoice";
}
function ProviderHistory({ log }) {
	const counts = /* @__PURE__ */ new Map();
	for (const entry of log) {
		const name = entry.provider?.trim();
		if (!name) continue;
		counts.set(name, (counts.get(name) ?? 0) + 1);
	}
	const shops = [...counts.entries()];
	if (!shops.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-3 text-sm text-ink",
		children: [
			"Shops on this phone: ",
			shops.map(([name, count]) => count === 1 ? name : `${name} (${count})`).join(", "),
			"."
		]
	});
}
function csvCell(value) {
	return `"${value.replace(/"/g, "\"\"")}"`;
}
function downloadHistory(log) {
	const header = [
		"Date",
		"Miles",
		"Job",
		"Work performed",
		"Service provider",
		"Parts",
		"Parts cost",
		"Labor cost",
		"Total cost",
		"Warranty",
		"Technician",
		"Phone",
		"Notes",
		"Files"
	];
	const lines = log.map((entry) => [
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
		(entry.files ?? []).map((file) => file.role ? `${roleLabel(file.role)}: ${file.name}` : file.name).join("; ")
	].map(csvCell).join(","));
	const file = new File([[header.map(csvCell).join(","), ...lines].join("\n")], "rivetcare-service.csv", { type: "text/csv" });
	const url = URL.createObjectURL(file);
	const a = document.createElement("a");
	a.href = url;
	a.download = "rivetcare-service.csv";
	a.rel = "noopener";
	document.body.appendChild(a);
	a.click();
	a.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 6e4);
}
function PendingThumb({ file }) {
	if (file.mime === "application/pdf") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PdfTile, { name: file.name });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: file.url,
		alt: "",
		className: "size-20 rounded-card border border-line object-cover"
	});
}
function StoredThumb({ file }) {
	const [url, setUrl] = (0, import_react.useState)(null);
	const [missing, setMissing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (file.mime === "application/pdf") return;
		let dead = false;
		let current = "";
		getFile(file.id).then((blob) => {
			if (dead) return;
			if (!blob) {
				setMissing(true);
				return;
			}
			current = URL.createObjectURL(blob);
			setUrl(current);
		}).catch(() => {
			if (!dead) setMissing(true);
		});
		return () => {
			dead = true;
			if (current) URL.revokeObjectURL(current);
		};
	}, [file.id, file.mime]);
	if (file.mime === "application/pdf") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PdfTile, { name: file.name });
	if (missing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissingTile, {});
	if (!url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block size-20 rounded-card border border-line bg-paper" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: url,
		alt: "",
		className: "size-20 rounded-card border border-line object-cover"
	});
}
function PdfTile({ name }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "grid size-20 content-center justify-items-center overflow-hidden rounded-card border border-line bg-paper px-1 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
			className: "size-5 text-accent",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "line-clamp-2 text-xs font-semibold leading-tight text-ink",
			children: name.replace(/\.pdf$/i, "")
		})]
	});
}
function MissingTile() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-20 place-items-center rounded-card border border-line bg-paper px-1 text-center text-xs font-semibold leading-tight text-muted",
		children: "Not on this phone"
	});
}
function FileViewer({ file, onClose, onRemove }) {
	const [url, setUrl] = (0, import_react.useState)(null);
	const [missing, setMissing] = (0, import_react.useState)(false);
	const closeRef = (0, import_react.useRef)(null);
	const safeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		closeRef.current?.focus();
		let dead = false;
		let current = "";
		safeRef.current = null;
		getFile(file.id).then(async (blob) => {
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
		}).catch(() => {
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
				await navigator.share({
					files: [shared],
					title: file.name
				});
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
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "no-print fixed inset-0 z-40 flex justify-center bg-inverse",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": file.name,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-full w-full max-w-lg flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "safe-top flex items-center justify-between px-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						ref: closeRef,
						type: "button",
						onClick: onClose,
						className: "flex min-h-11 items-center px-2 text-sm font-semibold text-on-navy",
						"aria-label": "Back",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
							className: "size-5 shrink-0",
							"aria-hidden": true
						}), "Back"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void share(),
						disabled: !url,
						className: "min-h-11 px-3 text-sm font-semibold text-on-navy disabled:opacity-40",
						children: "Share"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-0 flex-1 items-center justify-center px-4",
					children: [
						missing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-on-navy",
							children: "That file is not on this phone."
						}),
						!missing && !url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-on-navy",
							children: "Opening…"
						}),
						url && file.mime !== "application/pdf" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: file.name,
							className: "max-h-full max-w-full object-contain"
						}),
						url && file.mime === "application/pdf" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: url,
							target: "_blank",
							rel: "noopener",
							className: "rounded-full bg-sheet px-4 py-3 text-sm font-semibold text-accent",
							children: ["Open ", file.name]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "safe-bottom bg-sheet px-4 pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-ink",
						children: file.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						variant: "text",
						className: "mt-1 text-stop",
						type: "button",
						onClick: onRemove,
						children: "Remove this file"
					})]
				})
			]
		})
	}), document.body);
}
//#endregion
export { LogView };
