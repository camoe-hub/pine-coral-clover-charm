import { E as vinOk, _ as ownerIssues, m as modelById, w as tsbs, x as recalls } from "./checklists-CYZuG9Db.mjs";
import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { Q as todayIso, f as daysBetween, nt as useApp } from "./store-C5laPtY9.mjs";
import { d as PageTitle, l as Kicker, o as Card } from "./router-DI45IgRo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/recalls-view-C841hEhn.js
var import_jsx_runtime = require_jsx_runtime();
function recallFit(models, family) {
	if (!family || family === "Other") return "Check your VIN";
	const cleaned = models.replace(/\bnot\b[^.]*/gi, " ");
	if (!new RegExp(`\\b${family.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(cleaned) && !/\bother\b/i.test(models)) return "Doesn't apply";
	return "Check your VIN";
}
function RecallsView() {
	const vin = useApp((s) => s.vin);
	const model = modelById(useApp((s) => s.modelId));
	const ok = vinOk(vin);
	const href = ok ? `https://www.nhtsa.gov/recalls?vin=${encodeURIComponent(vin)}#vehicle` : "https://www.nhtsa.gov/recalls#vehicle";
	function openNhtsa() {
		if (ok) navigator.clipboard?.writeText(vin).catch(() => void 0);
		window.open(href, "_blank", "noopener,noreferrer");
	}
	const recallAge = daysBetween("2026-10-25", todayIso());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Checked 24–25 Oct 2026" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
					className: "mt-1 text-3xl text-ink",
					children: "Recalls"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: openNhtsa,
					className: "mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-navy px-4 text-sm font-semibold text-on-navy",
					children: ok ? "Look up this VIN at NHTSA" : "Look up a VIN at NHTSA"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-ink",
					children: "As of 24–25 Oct 2026, NHTSA showed no recalls for a 2025–2027 Globetrotter or a 2027 Classic. That line is not a result for this trailer. A name on the list below is not proof it applies."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted",
					children: [
						ok ? "Copies this VIN and opens NHTSA. Paste it if the box is empty." : "Opens NHTSA. Add a valid VIN first if you want it copied for you.",
						" ",
						"The notes below were checked 24–25 Oct 2026. ",
						recallAge != null && recallAge >= 30 ? "That check is past 30 days." : "That is not yet 30 days.",
						" They will go stale. A campaign applies only to the VINs in it. NHTSA is the list that matters."
					]
				})
			] }),
			recalls.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-ink",
						children: r.campaign
					}),
					/fire/i.test(r.defect) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-semibold text-signal",
						children: "Fire risk"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-semibold text-ink",
						children: recallFit(r.models, model.family)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: r.when
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ink",
						children: r.models
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ink",
						children: r.defect
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: r.remedy
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ink",
						children: r.tell
					})
				]
			}, r.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Bulletins, not recalls" }),
			tsbs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: t.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: t.applies
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: t.problem
					})
				]
			}, t.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Owner-reported, not a recall" }),
			ownerIssues.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: o.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: o.models
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: o.issue
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: o.fix
					})
				]
			}, o.title))
		]
	});
}
//#endregion
export { RecallsView };
