import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { nt as useApp } from "./store-C5laPtY9.mjs";
import { a as Btn, d as PageTitle, l as Kicker } from "./router-BfCPPtBB.mjs";
import { g as DisclaimerCopy } from "./routes-CRHvIz0E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/about-view-Dtk3MIeM.js
var import_jsx_runtime = require_jsx_runtime();
function AboutView() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 text-sm text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "November 2026 edition" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
				className: "mt-1 text-3xl",
				children: "About RivetCare"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-base text-ink",
				children: "Owner's book for your Airstream"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "@RivetCareApp"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				variant: "text",
				className: "mt-1 w-full justify-center",
				type: "button",
				onClick: () => useApp.getState().push({ name: "privacy" }),
				children: "Privacy and where the data stays"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				variant: "text",
				className: "mt-1 w-full justify-center",
				type: "button",
				onClick: () => useApp.getState().push({ name: "support" }),
				children: "Support"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				variant: "text",
				className: "mt-1 w-full justify-start text-left",
				type: "button",
				onClick: () => useApp.getState().push({ name: "records" }),
				children: "Dealer and roadside are saved under Records"
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DisclaimerCopy, {})]
	});
}
//#endregion
export { AboutView };
