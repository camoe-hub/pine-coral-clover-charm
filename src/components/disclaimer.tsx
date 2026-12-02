export const INDEPENDENCE =
  "RivetCare is an independent app. Airstream® is a registered trademark of Thor Tech, Inc. RivetCare is not affiliated with, endorsed by, or sponsored by Thor Tech, Inc.";

export function DisclaimerCopy() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-ink">
      <p>
        {INDEPENDENCE} Coach and model names are used only to identify the trailer. They are trademarks of Thor Tech, Inc. This app does not use the Airstream logo.
      </p>
      <p>
        Truma, Dometic, Atwood, Suburban, Alde, Battle Born, Dexter, Victron, Norcold, Garnet, Lippert, Progressive Dynamics, SHURflo, Goodyear, GE, Fogatti, and Fantastic Fan are trademarks of their owners. They are named only to say which equipment is installed. This app does not use their logos.
      </p>
      <p>
        The steps, fault codes, flowcharts, part numbers, and recall notes are aids. They can be wrong, incomplete, or out of date. They are not the owner’s manual, the factory parts book, a recall campaign, or the instruction of a qualified technician. The manual for your model year, the placard on the trailer, and that technician control. If they disagree with this app, follow them.
      </p>
      <p>
        Propane, brakes, bearings, 120-volt power, and the hitch can cause fire, shock, a crash, or death. Stop if you are not sure. Do not bypass a safety device because a step seems to allow it. You are responsible for the work you do. The author of this app is not liable for injury or damage from using it, to the extent the law allows.
      </p>
      <p>
        The app is provided as-is. There is no warranty that a step, a code, or a listing is complete or current. This app does not take payment. A refund is only what the page you bought from offered. The app cannot issue one.
      </p>
      <p>
        Copyright © 2026 Charles Moe. All rights reserved. A buyer may use this app, and a backup saved from it, for their own personal use. A buyer may not copy, resell, or republish it. Records you enter remain yours. This notice does not cover factory manuals, trademarks, part numbers, or other third-party materials. Those remain under their own terms.
      </p>
    </div>
  );
}

export function AffiliationNote() {
  return <p className="text-[0.8125rem] leading-snug text-muted">{INDEPENDENCE}</p>;
}
