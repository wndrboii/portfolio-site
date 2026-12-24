# Automatic site check

    python3 tools/qa/run.py                 # every page, about 1 min
    python3 tools/qa/run.py it.html         # one page
    python3 tools/qa/run.py --behaviour     # only what moves and sounds, about 40 s
    python3 tools/qa/run.py --site DIR      # another copy of the site
    python3 tools/qa/phone.py               # a real finger on the works; pictures on a slow mobile network, about 30 s
    python3 tools/safari-probe/check.py     # the real Safari engine: nothing sticks half-faded while the page scrolls, about 30 s

Needs only Python and Google Chrome. Starts its own server and its own headless browser; the dev server and open tabs are left alone. Exit code: 0 pass, 1 failures, 2 the run itself broke. To watch it in a browser: http://localhost:5173/__qa/run.html

One run at a time: two at once overload the computer, and the sound timing rule can fail for nothing.

`FAIL` breaks a rule below and blocks a release. `WARN` needs a look. `(xN)` = N elements of the same kind.

| Rule | Checks (widths 320, 375, 768, 1440) |
| --- | --- |
| no-errors, no-404, own-files | no script errors, no missing files, nothing loaded from another host |
| layout-shift | CLS over 0.1 fails, over 0.02 warns; shows what moved, from where to where |
| no-side-scroll, cut-off | no sideways scroll; nothing cut at the edge of the screen |
| blank-image | every loaded image has visible pixels (AVIF: keep both sides even) |
| work-cropped | banners and layouts are shown whole, their edges not cut by a zoom |
| unique-ids, headings, img-alt | one h1, no skipped heading level, alt on every image |
| way-home, where-am-i | link to the home page, current page marked in the nav |
| dead-link, dead-anchor, noopener | links between pages and sections lead somewhere |
| control-name, tap-24, tap-44, covered | controls have a name, are at least 24 px (44 is the goal), nothing lies on top |
| contrast, text-10px | WCAG AA on plain backgrounds; text of 10 px or more |
| nav-row | 320-480 px, PL and EN: name, links, Music and the languages stand in one row, apart, inside the screen |
| nav-gap, nav-height | nav items apart, same nav height on every page |
| language, untranslated | PL/EN switch works; no text left in the other language |
| list-start, footer-taps, stats-address | footer: an open list starts below the nav, one at a time; at 320-560 px, PL and EN, no control takes the press of another and no "·" hangs; `?stats=` leaves the address |
| sound | starts with the press, one short sound at a time, none after the last press, music only from its button, which shows what is heard |
| lab | IT: every self-check is green, the sort sorts, the tree lifts the pressed word, all 56 paths are the shortest (counted by another method), open rows survive a language switch |
| stops | 3D: every work holds, no rest between two, the same work after a resize, one video plays; the light has the colour of the open work, one at a time, on a slow, fast and backward scroll, and goes out after the section |
| cloud-drift, cloud-text | the Summer Sale cloud never stops on its way (its animations stepped through a minute); at twelve window sizes, PL and EN, it covers no words and stays below the nav |
| same-work | turning a tablet or a phone and resizing the window keep the work on screen, in Steam and 3D, pinned stage or plain list |
| half-clip | nothing is clipped on one side only: Safari makes such a layer millions of px large and its content shakes |
| scroll-fade | nothing that the scroll brings in fades or moves by CSS: Safari on a Mac freezes it until the scroll ends (the page is opened with `?safari` and takes this Chrome for Safari) |
| tilt-clipped | a tilting work fits its frame, unclipped |
| tilt-steady | a work under a cursor at its edge does not flutter, comes to rest after it, and its frame is not painted again while tilting (Safari) |

**Out of its reach:** how anything looks or sounds, Safari beyond `check.py`, Firefox, real phones (`phone.py` is Chrome acting as one), contrast over pictures and blended text, external links.

**Changing a rule:** plant the defect in a copy of the site and see the rule fail (`--site`). A rule that was never red proves nothing.
