# Brand source

`cryptid-films-logo.png` is the studio's logo as supplied: 5000x3098, RGBA
with a genuinely transparent background (the white you see in a viewer is the
viewer, not the file). It is two pieces separated by a blank band at y≈1300:

| | bounds in the source | colour |
|---|---|---|
| paw mark | y 300–1280, x 582–1608 | solid black |
| script wordmark | y 1344–2380, x 345–4698 | solid grey |

Both are flat single-colour artwork over alpha, so recolouring is a matter of
replacing RGB and keeping the alpha channel — lossless, not a tint.

This file is **not** in `public/`: it is the source, not something the site
serves. What the site serves is generated from it:

| shipped file | what it is |
|---|---|
| `public/logo-mark.png` | paw only, gold `#c8a24a`, 512px, 5% padding — the header and footer brand slot |
| `public/favicon.png` | the same mark at 256px, 4% padding |
| `public/apple-touch-icon.png` | 180px on an **opaque** `#0b0b0d` plate — iOS composites a transparent touch icon onto white, which would put a gold outline on a white field |
| `public/logo-lockup.png` | the full lockup, recoloured near-white for dark backgrounds |

The original is black-on-transparent, i.e. drawn for light backgrounds. This
site is near-black, so the mark is recoloured to the site's accent gold and
the lockup to near-white.

**The header and footer still set the name in letterspaced caps** rather than
using the script wordmark, because a script at 40px cap height turns to mush.
The lockup is shipped for places with room to show it properly.
