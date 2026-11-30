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
const kit = [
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
  ["Non-toxic RV antifreeze", "Traps, and the winterize kit if you use the pink method."],
];

export function ToolsView() {
  return (
    <div>
      <Kicker>Classic 28RB and Globetrotter 27FB kit</Kicker>
      <PageTitle className="mt-1 text-3xl text-ink">What to carry</PageTitle>
      <p className="mt-2 text-sm text-muted">Socket sizes vary. Test-fit every tool on your own trailer before you leave.</p>
      <ul className="mt-4 space-y-2">
        {kit.map(([t, d]) => (
          <li key={t} className="rounded-card border border-line bg-sheet p-4">
            <p className="font-semibold text-ink">{t}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

type PendingFile = { id: string; name: string; mime: string; blob: Blob; url: string; role?: LogFile["role"] };
