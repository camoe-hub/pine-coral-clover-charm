import { i as __toESM } from "../_runtime.mjs";
import { d as fitmentStanding, l as coachYear, m as modelById, n as applianceFits, t as aldeShownName, u as codeFits } from "./checklists-CYZuG9Db.mjs";
import { q as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { nt as useApp } from "./store-C5laPtY9.mjs";
import { k as ChevronRight } from "../_libs/lucide-react.mjs";
import { d as PageTitle, l as Kicker, s as Chip } from "./router-CCcwjPft.mjs";
import { a as faultCodes, i as faultCodeRank, o as ownerReportedCode, r as faultCodeMatches, s as symptomForCode, t as appliances } from "./codes-U2h1b4Az.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/codes-view-B7uh5F28.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CodesView({ initialQuery = "", initialAppliance = "All" }) {
	const [app, setApp] = (0, import_react.useState)(initialAppliance);
	const [q, setQ] = (0, import_react.useState)(initialQuery);
	const push = useApp((s) => s.push);
	const model = modelById(useApp((s) => s.modelId));
	const vin = useApp((s) => s.vin);
	const year = coachYear(vin, useApp((s) => s.modelYear));
	(0, import_react.useEffect)(() => {
		setQ(initialQuery);
		setApp(initialAppliance);
	}, [initialQuery, initialAppliance]);
	const searching = q.trim().length > 0;
	const fits = (0, import_react.useCallback)((c) => codeFits(c, model, year), [model, year]);
	const list = (0, import_react.useMemo)(() => {
		const rows = faultCodes.filter((c) => {
			if (app !== "All" && c.appliance !== app) return false;
			if (!searching && !fits(c)) return false;
			return faultCodeMatches(c, q);
		});
		if (!searching) return rows;
		return rows.sort((a, b) => faultCodeRank(a, q, fits(a)) - faultCodeRank(b, q, fits(b)) || a.code.localeCompare(b.code) || a.appliance.localeCompare(b.appliance));
	}, [
		app,
		q,
		searching,
		fits
	]);
	const chips = appliances.filter((name) => searching || applianceFits(name, model, year) || name === app);
	const fit = fitmentStanding(model, year);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Panel, LED, and remote" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: "Fault codes"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Codes for this coach. Search still finds the others, marked not on this coach."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 text-sm ${fit.standing === "factory" ? "text-muted" : "font-semibold text-ink"}`,
			children: fit.line
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			className: "mt-4 block text-sm font-semibold text-ink",
			htmlFor: "fault-code",
			children: "Fault code or message"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			id: "fault-code",
			value: q,
			onChange: (e) => setQ(e.target.value),
			placeholder: "E-1, gas failure, 2 flashes…",
			inputMode: "search",
			autoCapitalize: "off",
			autoCorrect: "off",
			spellCheck: false,
			className: "mt-2 min-h-11 w-full rounded-full border border-line bg-sheet px-4"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "chip-row -mx-4 mt-3 flex gap-2 px-4",
			children: ["All", ...chips].map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
				on: app === name,
				onClick: () => setApp(name),
				children: name === "Alde 3030" ? aldeShownName(year, model.id) : name
			}, name))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 space-y-2",
			children: list.map((c) => {
				const symptom = symptomForCode(c);
				const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: c.code.trim().length <= 8 && !/\s/.test(c.code) ? "font-mono text-base font-semibold tracking-wide text-ink" : "font-sans text-sm font-normal text-ink",
							children: c.code
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-right text-sm font-semibold text-muted",
							children: [c.appliance === "Alde 3030" ? fits(c) ? aldeShownName(year, model.id) : "Alde" : c.appliance, !fits(c) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block normal-case tracking-normal text-caution",
								children: "Not on this coach"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-sans text-sm font-normal text-ink",
						children: c.meaning
					}),
					ownerReportedCode(c) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-semibold text-ink",
						children: "Owner-reported. Not from the maker’s sheet."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: c.fix
					}),
					c.source ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: ["Source: ", c.source]
					}) : ownerReportedCode(c) ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm font-semibold text-ink",
						children: "No published source for this line."
					})
				] });
				if (!symptom) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-card border border-line bg-sheet p-4",
					children: body
				}, c.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => push({
						name: "symptom",
						id: symptom,
						step: 0
					}),
					"aria-label": `${c.code}. Open the checks`,
					className: "flex w-full items-start gap-2 rounded-card border border-line bg-sheet p-4 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1",
						children: body
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "mt-0.5 size-5 shrink-0 text-muted",
						"aria-hidden": true
					})]
				}) }, c.id);
			})
		}),
		list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-sm text-muted",
			children: q.trim() ? "No code matches that." : "Nothing on this coach in that filter. Search a code to see other appliances."
		})
	] });
}
//#endregion
export { CodesView };
