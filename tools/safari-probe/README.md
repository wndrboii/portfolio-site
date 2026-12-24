# Defects that only the user's screen shows

Tools for a Mac. **First:** `python3 tools/safari-probe/check.py` (about 30 s): the real Safari engine rolls the wheel over Steam, Branding and the IT Lab and fails if a fade sticks. It builds what it needs. New places go into its `PLACES`.

The rest, for a diagnosis. Build into a temporary folder, never into the repository:
`for t in recording layers edge scroll fades; do swiftc -swift-version 5 -O tools/safari-probe/$t.swift -o "$TMPDIR/$t"; done`

| Command | Answers |
| --- | --- |
| `recording FILE T0 T1 png 0.7 DIR` | what happens when: small frames (a quarter of the size) from second T0 to T1; DIR must exist |
| `recording FILE T0 T1 track "X,Y;X,Y"` | how far each patch moved, dx dy, against the last frame. Full-size px (frame px × 4). Take about 1 s at a time; put one patch on something that stands still, as a control |
| `layers URL N dump` | every WebKit layer with its size, then repaints and CPU while work N tilts (N counts `.frame.tilt` from 0) |
| `edge URL N right` (or `top`) | whether work N flutters under a cursor at its edge. `active false` or `move 0` at inset 30 = the mouse did not arrive, the run proves nothing |
| `scroll URL .deck-cloud` | the wheel through the whole page: late frames and where, CPU, memory, biggest layers; then whether that element freezes while the page scrolls (Safari stops CSS animations then) |
| `fades URL "CSS to start at" "layer name, layer name"` | whether these layers fade evenly while the page scrolls: frames spent half-faded and not moving, jumps. "proves nothing" = no such layer |

`layers`, `edge`, `scroll` and `fades` open a window for some 15 s; run them one at a time. Giant layers: `layers URL N dump | grep -E '[|]([0-9]{6,}x|[0-9]+x[0-9]{6,})'` must print nothing.

## Reading the movement
| In the recording | Suspect |
| --- | --- |
| jumps of exactly 1, 2, 3 px | rounding: a huge layer or huge coordinates somewhere above the element |
| the edge moves with the picture | the whole layer moves: look at its containers, not at its content |
| only part of the picture moves | the border of another layer: compute whose edge is there |
| smooth but uneven steps | dropped frames: repaints, CPU |
| stands still while the page scrolls, leaps when it stops | a CSS transition or animation: Safari on a Mac stops them. Drive it by the scroll or by a script (js: `rise`, `initDeck`) |
| direction flips while the cursor is near an edge | the element moves away from its own mouse zone |

## Worked example: the tremor of the 3D works
`docs/Safari tremor.md`. An hour went into the tilt code; the cause was two levels up, in the stage (`overflow-y:clip` with `overflow-x:visible`).
What found it: the recording (whole px, sideways only), the same tilt on an empty page (calm), then the list of layers above the work.
