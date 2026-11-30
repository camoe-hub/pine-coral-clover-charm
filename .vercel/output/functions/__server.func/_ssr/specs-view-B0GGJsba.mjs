import { i as __toESM } from "../_runtime.mjs";
import { T as vinMismatch, g as models, m as modelById, o as coachBudget, r as bearingNote } from "./checklists-CYZuG9Db.mjs";
import { q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as platePlaceholder, nt as useApp, r as PLATE_FIELDS, rt as waterHeaterSpec } from "./store-C5laPtY9.mjs";
import { a as Btn, d as PageTitle, l as Kicker, o as Card } from "./router-4QzRAbMg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/specs-view-B0GGJsba.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BudgetCard() {
	const m = modelById(useApp((s) => s.modelId));
	const budget = coachBudget(m);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "mt-4 p-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-ink",
				children: "Dry-camping budget"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-ink",
				children: budget.fresh
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-ink",
				children: budget.power
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted",
				children: budget.note
			})
		]
	});
}
function PlatesCard() {
	const modelId = useApp((s) => s.modelId);
	const saved = useApp((s) => s.plates);
	const setPlates = useApp((s) => s.setPlates);
	const flash = useApp((s) => s.flash);
	const [draft, setDraft] = (0, import_react.useState)(saved);
	(0, import_react.useEffect)(() => {
		setDraft(useApp.getState().plates);
	}, [modelId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "mt-4 space-y-3 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-ink",
				children: "Plates on this coach"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Read the label on the unit. These words show on the matching flowchart. They do not choose the steps."
			}),
			PLATE_FIELDS.map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-semibold text-ink",
				htmlFor: `plate-${field.key}`,
				children: [field.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: `plate-${field.key}`,
					value: draft[field.key],
					onChange: (e) => setDraft((current) => ({
						...current,
						[field.key]: e.target.value
					})),
					maxLength: 80,
					placeholder: platePlaceholder(modelById(modelId), field.key),
					autoCapitalize: "off",
					autoCorrect: "off",
					spellCheck: false,
					className: "mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-base font-normal text-ink"
				})]
			}, field.key)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				className: "w-full",
				onClick: () => {
					setPlates(draft);
					setDraft(useApp.getState().plates);
					flash("Plates saved");
				},
				children: "Save plates"
			})
		]
	});
}
function SpecsView() {
	const id = useApp((s) => s.modelId);
	const vin = useApp((s) => s.vin);
	const m = modelById(id);
	const mismatch = vinMismatch(vin, m);
	const rows = [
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
		["Axle alignment", "Toe-in 1/16 in each side (±1/8). Camber 3/4° positive (±3/4°)."]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Selected floor, not every year" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: m.name
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "These figures match the floor plan you picked. They do not change with the VIN year. Tire pressure is the maximum cold rating. Check your placard and manual. Inflate to the placard for the load you are carrying, and confirm earlier years in that year’s manual."
		}),
		mismatch ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm font-semibold text-ink",
			children: mismatch
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatesCard, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "mt-4 rounded-card border border-line bg-sheet",
			children: rows.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-line px-4 py-3 last:border-b-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
					className: "text-xs font-semibold uppercase tracking-wider text-muted",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
					className: "mt-0.5 text-sm text-ink",
					children: v
				})]
			}, k))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mt-4 p-4 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-ink",
				children: "Where is it"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-3 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted",
						children: "Power center"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-0.5 text-ink",
						children: m.powerCenter
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted",
						children: "Low-point drains"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-0.5 text-ink",
						children: m.drains
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted",
						children: "Blow-out"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
						className: "mt-0.5 text-ink",
						children: [m.blowPsi, " at the city inlet. If this is not your floor plan, stop at 30 psi."]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-semibold uppercase tracking-wider text-muted",
						children: "Bearings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-0.5 text-ink",
						children: bearingNote(m)
					})] })
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetCard, {}),
		m.alde && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mt-4 p-4 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: "Alde valves"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1",
				children: "Normal: 1, 2, 3 open / 4 closed. Bypass: 1, 2, 3 closed / 4 open. Drain: all open. Blow-out: close 1 and 2. The interactive card is in the valve procedure."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-4 text-sm text-muted",
			children: [
				"Other floor plans in this app: ",
				models.filter((x) => x.id !== "other").map((x) => x.short).join(", "),
				"."
			]
		})
	] });
}
//#endregion
export { BudgetCard, SpecsView };
