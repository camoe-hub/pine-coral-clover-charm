import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as PageTitle, l as Kicker } from "./router-CCcwjPft.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tools-view-DBHQO19b.js
var import_jsx_runtime = require_jsx_runtime();
var kit = [
	["Torque wrench to ~150 ft-lb, 1/2 in drive", "Wind it back to zero after use. Final lug torque is a click, not an impact."],
	["Breaker bar, short extension, thin-wall 6-point socket", "Often 13/16 in (21 mm). Some nuts are 3/4 in. Test-fit at home. A cross wrench may not reach a recessed alloy nut."],
	["Socket set, 1/4 and 3/8 in drive", "SAE and metric, 6-point, shallow and deep. A short extension and a universal. Keep the 1/2 in lug socket with the wheel tools."],
	["3/8 and 1/2 in ratchets", "One of each. The 3/8 is the everyday driver. The 1/2 in takes the lug socket and the heavier frame bolts. A short extension for each."],
	["Cordless drill and a bit set", "Phillips, flat, and square driver bits, a few twist bits, and a charged spare battery. Interior screws do not need an impact."],
	["Combination wrenches", "7/16, 1/2, 9/16, 5/8, and 3/4 in, plus 10 and 13 mm. One adjustable wrench. Some stabilizer bolts are 3/4 in — confirm on yours."],
	["Screwdrivers, hex keys, and pliers", "#2 Phillips, a flat, and a stubby. SAE Allen keys and T25 / T30. Slip-joint, needle-nose, channel locks, and side cutters."],
	["Multimeter and spare fuses", "Two of each ATC rating in the 12 V panel. Same type and amperage only. Solar-port fuse: 15 A on Classic, Flying Cloud, Frank Lloyd Wright, and Trade Wind 23/25; 30 A on a Globetrotter, Stetson, or World Traveler EU. Basecamp 20XE portable solar is 300 W on a lithium profile. A clamp meter is the brake-magnet check, about 3 A each."],
	["Rivet tool and 3/16 in aluminum rivets", "Include large-flange rivets for the belly pan. Match the grip to the stack. Do not guess a box for the shell."],
	["Leveling blocks or a ramp", "On a tandem, the good tire climbs and the flat lifts clear. Still use stands if you go underneath."],
	["Bottle jack and rated jack stands", "Lift only at the marked JACK pad on the frame. Never on the axle. Stands go under before you work."],
	["Tire gauge and a compressor that can hit max cold psi", "Classic 90, Globetrotter 80, as maximums."],
	["Spare that matches", "The carrier wants an undamaged tire and rim of the specified type."],
	["Hitch pin, cotter, and ball lube", "Carry a spare pin in the coach, not only in the truck. A spare 7-way plug is the usual road spare."],
	["Wheel chocks and a warning triangle", "Both are on the manual equipment list. A hi-vis vest is worth having at the roadside."],
	["Two drinking-water hoses, a sewer hose, and a spare cap", "A hose washer, and a 90° elbow at the city inlet so the hose does not lever the fitting."],
	["Spare LP pigtails and a soapy-water bottle", "Collapsed pigtails are a common no-flame fault. Growing bubbles are a leak. Never a flame."],
	["1-1/16 in socket and a regulated air fitting", "The socket removes a Suburban tank anode. The fitting is the winter blow-out, held to your manual’s pressure limit."],
	["Hygrometer", "Keep indoor humidity at or under 60%, about 35% in a cold climate."],
	["Headlamp, gloves, and safety glasses", "Plus the flashlight and first-aid kit already in the motoring list. Eye protection for rivets and bearings."],
	["Contact cleaner, dielectric grease, graphite, Boeshield", "7-way, breakaway pin, locks, hinge."],
	["Water-heater anode or descale kit", "Tank: 233514. Tankless Suburban: 521163. Do not carry an anode for a tankless."],
	["Alde glycol, Classics", "360371-301C or -201C. Not automotive antifreeze."],
	["Non-toxic RV antifreeze", "Traps, and the winterize kit if you use the pink method."]
];
function ToolsView() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kicker, { children: "Classic 28RB and Globetrotter 27FB kit" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageTitle, {
			className: "mt-1 text-3xl text-ink",
			children: "What to carry"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Socket sizes vary. Test-fit every tool on your own trailer before you leave."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 space-y-2",
			children: kit.map(([t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-card border border-line bg-sheet p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-ink",
					children: t
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: d
				})]
			}, t))
		})
	] });
}
//#endregion
export { ToolsView };
