# Contact free surface study

## Standalone build

The isolated project lives at `C:\Users\rohit\contact-free-surface-study` and is served at [http://127.0.0.1:4197/](http://127.0.0.1:4197/). It uses WebGL2 floating point textures as ping pong state buffers. Each simulation step updates particle position and velocity with gravity, neighbor separation, velocity damping, boundary response, and a pointer velocity impulse. The draw pass renders circles, squares, triangles, and crosses as crisp white points.

The portfolio Contact component was not changed for this study.

## Reference evidence

The supplied recording contains 342 frames at 30 FPS and decodes to 1916 × 904. A frame sweep is in [reference.jpg](C:\Users\rohit\contact-free-surface-study\reference.jpg), with per-frame connected-component measurements in [reference.csv](C:\Users\rohit\contact-free-surface-study\reference.csv). The largest observed changes are the edge surges and central opening around 2 seconds, followed by a smaller cavity and upper accumulation around 3.5 seconds.

## Live Lusion inspection

Playwright opened [Lusion About](https://lusion.co/about/) and [Lusion Projects](https://lusion.co/projects/). Both pages expose a primary WebGL2 canvas. On Projects, the Contact section was reached by wheel scrolling from roughly 6,674 pixels below the viewport to within 6 pixels of the top. Slow and fast horizontal, vertical, and diagonal pointer moves, a circular path, a fixed hover, a drag, pointer exit, and reverse wheel scrolling were exercised. The section returned to approximately 200 pixels below the viewport after reverse scrolling. The public page does not expose its shader sources or framebuffer layout through DOM inspection, so those internals remain unverified.

## Headline rollover evidence

The second recording contains 409 frames at 30 FPS and lasts 13.633 seconds. Its frame sheet is [contact-headline-reference-sheet.jpg](C:\Users\rohit\portfolio\docs\contact-headline-reference-sheet.jpg). The live bundle exposes the headline implementation. Each word is split into individual characters. Every character has a clipped wrapper with two identical glyph layers. While the pointer is inside the title, the implementation selects one random character per word every 2 seconds and rolls the wrapper from 0% to -100% over 1 second with the site easing function. When the title is left, the active ratio decays at twice the forward rate. Pointer direction does not select the roll direction. The public implementation skips this hover loop on mobile. The standalone study now matches this structure with semantic `aria-label` text and an independent `roll-char` wrapper per glyph.

The updated study was checked at desktop and 390 × 844. Desktop pointer entry produced three independently rolling characters after 2.15 seconds. Mobile produced zero hover rolls, no horizontal overflow, and preserved the accessible headline label.

## Stationary automatic run

The live About page was held on the Contact section for 76.55 seconds with the cursor left stationary after the initial placement. A 50 ms sampler collected 1,531 observations. The three words rolled on shared boundaries at approximately 2.00 second intervals. Each word selected independently from its own character count of 5, 4, and 9. Repeated character indices occurred, so the sequence was random rather than a fixed walk. The three words began their rolls together, and each roll reached -100% over approximately 1 second. The live bundle resets its animation clock when the section becomes inactive.

The standalone scheduler now runs continuously while the headline is visible. It triggers all three words together every 2 seconds, selects one character independently per word, and resets the cadence when the headline re-enters the viewport. Character pointer rollover remains available on top of the automatic animation.

## Rollover interaction fix

The first isolated version only listened for `pointerenter` on the whole headline and used that event to start the ambient timer. Individual characters therefore did not respond when the cursor crossed them. The fix attaches `pointerenter` to every `roll-char` and uses two explicit Web Animations API transforms. Playwright moved across all 18 characters and observed an active animation on every character. Two separated characters were active simultaneously, then both returned to their original glyph positions after the 1-second roll. The canvas remains pointer-transparent while `main` receives the same pointer stream for particle interaction.

## Captures

The standalone captures are [baseline1.mp4](C:\Users\rohit\contact-free-surface-study\baseline1.mp4), [projects.mp4](C:\Users\rohit\contact-free-surface-study\projects.mp4), and [touch.mp4](C:\Users\rohit\contact-free-surface-study\touch.mp4). The standalone capture ran at 1916 × 904 with a 13.8 ms median and 14.2 ms p95 rAF interval. The touch capture ran at 6.9 ms median and 7.1 ms p95. The updated headline view is [contact-headline-rollover-standalone.png](C:\Users\rohit\portfolio\docs\contact-headline-rollover-standalone.png).

## Creative experiments

Blender was used for the existing geometry study stored at [contact-fluid-playground-blender.blend](C:\Users\rohit\portfolio\docs\contact-fluid-playground-blender.blend). Higgsfield was checked and reported zero available credits, so no generated experiment is claimed.

## Remaining differences

The standalone study has a lower particle count than the reference and uses a compact grid of simulation texels rather than a production FLIP or PBF neighbor grid. The silhouette and pointer response are therefore an informed real-time approximation. Typography deformation and the proprietary Lusion simulation passes were not observable from public page inspection and remain unverified.

## Portfolio integration

The approved standalone implementation is integrated into `src/sections/contact/ContactSection.tsx` and `src/sections/contact/contact.css`. The old 2D canvas particle loop was replaced with the WebGL2 ping-pong state textures, GPU particle point rendering, shared section pointer input, automatic three-word glyph scheduling, and independent character rollover handlers. A rollback copy is stored in `docs/20261204-contact-integration-checkpoint/`.

The integrated preview was served at `http://127.0.0.1:3010/`. Playwright verified a WebGL2 canvas at 1265 × 720, 18 glyph wrappers, three automatic rolls after the 2-second cadence, all 18 direct character interactions, mobile layout at 390 × 844 with no horizontal overflow, and a changed particle capture after a drag. The standalone and integrated screenshots are side by side in [contact-standalone-integrated-comparison.png](C:\Users\rohit\portfolio\docs\contact-standalone-integrated-comparison.png). `npm run typecheck` passed. `npm run build` passed in `.next-contact-integrated-build-20261204` after the concurrent default `.next` build directory was isolated.

Integrated evidence includes [contact-integrated-contact.png](C:\Users\rohit\portfolio\docs\contact-integrated-contact.png), [contact-integrated-before-drag.png](C:\Users\rohit\portfolio\docs\contact-integrated-before-drag.png), [contact-integrated-after-drag.png](C:\Users\rohit\portfolio\docs\contact-integrated-after-drag.png), and [contact-integrated-mobile.png](C:\Users\rohit\portfolio\docs\contact-integrated-mobile.png). At 1280 × 720, a 240-sample Playwright run measured a 16.7 ms median and 16.9 ms p95 rAF interval, with no browser console errors. A headless screencast export was attempted but did not complete reliably, so no integrated MP4 is claimed; the standalone MP4 recordings remain available above.
