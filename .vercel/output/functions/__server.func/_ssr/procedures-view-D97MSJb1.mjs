import { i as __toESM } from "../_runtime.mjs";
import { b as procedureFits, l as coachYear, m as modelById } from "./checklists-CYZuG9Db.mjs";
import { q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { nt as useApp } from "./store-C5laPtY9.mjs";
import { k as ChevronRight } from "../_libs/lucide-react.mjs";
import { d as PageTitle, l as Kicker } from "./router-De2MVtjy.mjs";
import { n as procedures } from "./procedures-C_lIH_E1.mjs";
import { n as textHasWords, r as wordsOf } from "./words-CD5GbNH1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/procedures-view-D97MSJb1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProceduresView() {
	const push = useApp((s) => s.push);
	const model = modelById(useApp((s) => s.modelId));
	const year = coachYear(useApp((s) => s.vin), useApp((s) => s.modelYear));
	const [q, setQ] = (0, import_react.useState)("");
	const words = wordsOf(q);
	const shown = procedures.filter((p) => {
		if (!procedureFits(p.id, model, year)) return false;
		if (!words.length) return true;
		const steps = p.steps.map((s) => `${s.title} ${s.body}`).join(" ");
		return textHasWords(`${p.title} ${p.system} ${p.tools ?? ""} ${p.caution ?? ""} ${steps}`, words);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Step by step" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: "Procedures"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Step by step, for this coach. Your model-year manual still governs."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			className: "mt-4 block text-sm font-semibold text-ink",
			htmlFor: "procedure-search",
			children: "Search procedures"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			id: "procedure-search",
			value: q,
			onChange: (e) => setQ(e.target.value),
			placeholder: "Torque, winterize, bearings…",
			inputMode: "search",
			autoCapitalize: "off",
			autoCorrect: "off",
			spellCheck: false,
			className: "mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4 text-ink"
		}),
		shown.length < procedures.length && !q.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Steps for other appliances stay off this list. A link from the schedule still opens them."
		}),
		shown.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Nothing matches that."
		}),
		shown.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 rounded-card border border-line bg-sheet",
			children: shown.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: i === shown.length - 1 ? "" : "border-b border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => push({
						name: "procedure",
						id: p.id
					}),
					className: "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold text-ink",
							children: p.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted",
							children: p.system
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5 shrink-0 text-muted" })]
				})
			}, p.id))
		})
	] });
}
//#endregion
export { ProceduresView };
