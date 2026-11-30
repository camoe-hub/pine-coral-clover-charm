import { i as __toESM } from "../_runtime.mjs";
import { a as checklists, i as checklistById } from "./checklists-CYZuG9Db.mjs";
import { q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as formatWhen, nt as useApp } from "./store-C5laPtY9.mjs";
import { j as Check, k as ChevronRight } from "../_libs/lucide-react.mjs";
import { a as Btn, d as PageTitle, l as Kicker } from "./router-De2MVtjy.mjs";
import { BudgetCard } from "./specs-view-3OcKRRNo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/checklists-view-B3IkQx0Z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChecklistsView() {
	const push = useApp((s) => s.push);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Before you leave, and after you arrive" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: "Checklists"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 rounded-card border border-line bg-sheet",
			children: checklists.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: i === checklists.length - 1 ? "" : "border-b border-rule",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => push({
						name: "checklist",
						id: c.id
					}),
					className: "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold text-ink",
							children: c.title
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-5 shrink-0 self-center text-muted" })]
				})
			}, c.id))
		})
	] });
}
function ChecklistView({ id }) {
	const list = checklistById(id);
	const checks = useApp((s) => s.checks);
	const listDone = useApp((s) => s.listDone);
	const toggle = useApp((s) => s.toggleCheck);
	const clear = useApp((s) => s.clearList);
	(0, import_react.useEffect)(() => {
		if (id !== "winter") return;
		const trail = useApp.getState().winterPlace?.trail ?? [];
		useApp.getState().setWinterPlace({
			page: "checklist",
			trail
		});
	}, [id]);
	if (!list) return null;
	const state = checks[id] || {};
	const all = list.groups.flatMap((g) => g.items);
	const n = all.filter((i) => state[i.id]).length;
	const finished = n === all.length && all.length > 0 ? listDone[id] : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: finished ? `Finished ${formatWhen(finished)}` : `${n} of ${all.length}` }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: list.title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: list.intro
		}),
		id === "boondock" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BudgetCard, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 h-1.5 overflow-hidden rounded-full bg-quiet",
			role: "progressbar",
			"aria-valuemin": 0,
			"aria-valuemax": all.length,
			"aria-valuenow": n,
			"aria-label": `${n} of ${all.length} checked`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-navy",
				style: { width: `${all.length ? n / all.length * 100 : 0}%` }
			})
		}),
		list.groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: g.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 space-y-2",
				children: g.items.map((item) => {
					const on = !!state[item.id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "checkbox",
						"aria-checked": on,
						onClick: () => toggle(id, item.id),
						className: "flex w-full items-start gap-3 rounded-card border border-line bg-sheet px-3 py-3 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border ${on ? "border-sage bg-sage text-on-navy" : "border-line"}`,
							children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }) : null
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block text-sm ${on ? "text-muted line-through" : "text-ink"}`,
							children: item.text
						}), item.owner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold text-caution",
							children: "Owner-reported, not a factory step"
						})] })]
					}), id === "arrival" && item.id === "level" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => useApp.getState().push({ name: "level" }),
						className: "mt-2 min-h-11 px-1 text-sm font-semibold text-ink",
						children: "Trailer level, in inches"
					}) : null] }, item.id);
				})
			})]
		}, g.title)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			variant: "line",
			className: "mt-4",
			onClick: () => clear(id),
			children: "Clear this list"
		})
	] });
}
//#endregion
export { ChecklistView, ChecklistsView };
