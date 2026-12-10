# Field repair and recovery source receipts

## Grouped field effects

`solveBinaryField` now retains the exact number of assignments it enumerated,
the click counts it compared and the size of the selected combination. The
optional receipt callback does not alter elimination, enumeration, ordering or
the selected controls. If more than ten dimensions are free, the existing
solver examines only one assignment; the reason then makes no minimum claim.

`groupedCells` retains the current constraint count and the modeled mismatch
counts before and after each selected click. It also projects the already
selected combination with that click omitted. That omission is an explanatory
consequence of the same field equations, **not** an extra ranking criterion or
an observation of the future. Its count is computed before the command and is
described as a prediction. It explains preparations whose immediate effect
temporarily increases mismatches. A marked effect remains a hypothesis until
the existing return check has confirmed its footprint.

The tests change a real solver constraint and verify both the unchanged chosen
controls and the recorded comparison. Grammar countercases change immediate
progress into a temporary regression, suppress a ranking claim when there was
only one assignment, and distinguish visible markings from measured effects.

## An unmeasured pressure control

The exchange selector already stopped its search at a newly held control whose
associated passage was unknown. Its receipt now retains the complete projected
route length and terminal pose, even when the committed prefix is shorter.
The reason connects three facts: no passage has been identified for this
control, the current arrangement leaves it unheld, and the projected route can
hold it for a test. It does not claim that the passage will open. Changing the
control from unknown to linked changes the reason to the measured access
dependency. Commands and queue ordering are unchanged.

## Recovery selected after a sealed prefix

The SS09 L6 stop `sic_observed_recoverable_support_route` occurred during a
new selection, after the preceding prefix had closed. The ordinary
post-acquisition hook therefore could not retain this later recovery choice.
The native refusal path now calls the same source rationale hook before
stopping. The host still chooses Reset or Undo using its existing retry and
availability checks. A native regression test checks that no movement command
is issued and that the source certificate survives this refusal path.

## Verification

The four targeted suites (`sic-choice-field-rationale`,
`sic-binary-field-effects`, `sic-choice-transport-rationales`,
`sic-choice-recovery-rationale`) pass 49 tests. TypeScript compilation passes.
The whole-campaign comparison and semantic qualification are separate gates.
