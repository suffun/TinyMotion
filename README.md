# TinyMotion

An offline library of cinematic light and dark theme transitions and interactive pull cords. Open [index.html](index.html) to explore the gallery, customize a transition, and copy an implementation for your site.

## Project layout

| Folder | Contents |
| --- | --- |
| `src/` | App source, effect renderers, styles, fonts, and gallery posters |
| `assets/brand/` | TinyMotion logo variants |
| `examples/pull-cords/` | Standalone HTML cord demos |
| `examples/mixes/` | Motion Mixer examples |
| `packages/react/`, `packages/vue/` | Framework components |
| `packages/minified/` | Compact HTML embeds |
| `docs/` | Installation and benchmark notes |

The root contains the offline app, build tools, and verification scripts.

TinyMotion and original animations © 2026 Sufiyan Khan.

Open index.html directly in a modern browser. This is the complete offline app. To publish, serve that one file on static hosting. No accounts, remote assets, analytics or backend are required. URL fragments identify individual effects and settings. File and localhost URLs are device-specific.

## Homepage tour

Scroll through the lake scene or use the chapter buttons. The opening switch sets the site theme. Scrolling changes the local scenery without changing your saved theme. Try a transition, pull the butterfly, and select Silk, Brass or Neon. The installation chapter embeds a working example and copies the chosen cord as HTML or a framework component. Next.js uses the React client component. The final lantern opens Pull Cords.

Direct routes include `#library` for transitions, `#cord` for pull cords, `#studio` for the playground and `#docs` for setup. Use the heart in the header for saved collections.

## Pull cord motion styles

Open Pull Cords, choose a handle and select Subtle, Signature or Cinematic under Motion. Each button shows the effect duration in seconds. Test pull includes the initial tug. Each style adjusts pull speed, spring, damping, swing, particle density, detail speed and reflections. Change individual settings afterward or use Reset for the original design.

Try `#cord/butterfly?motion=cinematic`, `#cord/dragon?motion=signature` or `#cord/mercury?motion=subtle`. Copy link saves the actual control values. The same settings travel with exported code. Reduced motion skips the animated reveal. Browsers without View Transitions switch the live theme under the moving edge without clipping the page.

## Motion Garden and Exhibition

Open Motion Garden beside the pause control on the homepage. Choose the butterfly, crystals, fireflies or lantern for their editors. The flower opens favorites. In Transitions, Exhibition shows one effect at a time. Swipe or use the arrow keys to browse and press P to replay. Escape closes the view.

## Trying and comparing designs

Use the replay arrow on a card for a local preview, or activate the main artwork to switch the page theme. Reduced motion suppresses automatic previews and the traveling butterfly.

Open a cord in the studio and expand Compare A/B. Save A, change the settings, then save B. Select A or B to audition that version without replacing edits. Restore applies the selected version to the editor and its exports. Use View side by side and Pull both for synchronized testing. A/B slots are per cord for the current session. Use Presets to keep a design across visits. Free placement in Preview on your site lets you move and resize a cord over a local screenshot.

## Local development

Run `node build.mjs` from this folder with Node 20 or newer. Run `node verify.mjs` after building to check all 21 generated effects and poster templates. No package installation is needed. To preview over HTTP, run `python3 -m http.server 4180 --bind 127.0.0.1` and open http://127.0.0.1:4180/.

Silk Unfold, Peacock Bloom, Liquid Glass, Kintsugi and Van Gogh each have three material presets under Motion. Sakura Drift has six. Choose a material to replay it. Advanced mode adds five effect-specific sliders. The sixth value in the shared `fine` parameter selects the material and defaults to 0 for older links. The choice also travels with copied code.

Sakura Drift lasts 2.4 seconds by default. In Advanced mode, open Sakura Drift settings for wind direction, blossom size, breeze, rotation, fall speed, focus depth, turbulence, lingering petals, lighting and cursor response. Motion Composer controls petal density. Appearance adjusts color and tint strength. Set lingering petals or cursor response to zero to turn them off. Settings after the material index store turbulence, linger, lighting, cursor response and wind direction.

Silk uses a WebGL 2 spring mesh on supported desktops and a Canvas fabric model on compact devices, for durations below 900 ms or when WebGL 2 is unavailable. Pointer movement influences the active playback only. Reduced motion switches themes immediately.

The six renderers in `src/transitions/` use `field.js` for shared canvas setup and theme masking. Each export includes only the selected artwork and any optional overlay. Liquid Glass uses SVG backdrop refraction when supported and keeps the painted lens on slower devices.

The build extracts renderer functions from the HTML demos in `src/effects`. The shared toggle controller is in `src/symbiote.js`, Butterfly Aurora is in `src/effects/Butterfly-Aurora.html`, and Neural Network is in `src/neural.js`. The source demos retain their original licenses. Geist and Geist Mono are embedded under the SIL Open Font License; see `src/geist-license.txt` and `src/mono-license.txt`. The vector logo is in `assets/brand/TinyMotion.svg`.

## The alpine homepage

Click the switch to watch sunset, or drag it sideways to set the sky between daylight and night. Release to settle into the nearest theme. The left and right arrow keys select light and dark. Tap the water at night to call a shooting star and brighten the aurora. Pull the hanging butterfly for a second reveal, or tap the lake to make ripples. The lower-right button pauses the scenery. The illustration uses local canvas layers and SVG. Reduced motion stops ambient movement. Browsers without view transitions use the existing theme effect.

## Interactive poster

Try the homepage theme button, then browse transitions. Each card plays on the full page and includes Customize and Copy code actions. Open Advanced preview above the cards to reveal the playback tools. Drag the divider to bend the artwork. Choose an effect and use Play, Pause or the timeline. Arrow keys adjust either slider. Escape returns to the comparison. Under reduced motion, the timeline is disabled and the theme switches instantly. Canvas switches to the minimal gallery view. Click anywhere in the Playground preview to switch themes. The image button below it loads a local screenshot.

## Integrating an effect

Choose Customize on a card, adjust the controls, then choose HTML, JavaScript or React in Get the code. HTML is a standalone example. JavaScript exports a mount function in motion.js. Copy example provides the matching usage snippet for JavaScript and React. Serve JavaScript modules over HTTP. React needs a JSX-capable React project. All include only the selected renderer and its controller. See Docs in the app for usage, cleanup, accessibility and color limitations.

Screenshot previews use a local, resized copy in memory. The opposite theme is simulated with inversion and a compensating hue rotation. The input image is never included in downloaded examples or shared links. The player estimates animation frame frequency in the sample iframe, which is not a benchmark of a deployed website.

For a release check, exercise both directions, rapid toggles, scrolling, resizing, disabled motion, and actual devices. Test exported components in the target site to verify palette, stacking and layout.


## Pull Cord

Open #cord and filter the collection by Nature, Creatures, Cosmos, Machines or Objects. Select Try cord, tap a handle or pull it down to change the whole page.

The 18 full-screen cords are Nimbu Mirchi, The Mirror Dimension, The Portal, Thunderstorm, Sleeping Dragon, Water Universe, Cosmic Eye, Pocket Universe, Mechanical Spider, Frozen Time, Magnetic Core, Butterfly Effect, Reality Glitch, Soap Bubble, Gravity Reversal, Ghost Candle, Living DNA and Sky Whale. Go directly to a design using its route, for example #cord/storm. In a standalone export, the page theme uses the dark class on the html element. Gravity Reversal and Reality Glitch animate visible text and elements marked with data-fx-item.

The collection also includes Living Ferrofluid, Solar Eclipse, Vintage Edison, Bioluminescence, Hourglass, Golden Feather, Japanese Lantern, Saturn, Mercury and Ember. All switch the site theme and remember it across visits. Choose Customize to edit each cord. Motion adjusts pull speed, drag distance in CSS pixels, transition duration and spring behavior. Appearance adjusts accent color, both backgrounds, length, thickness, size, detail speed and particle density. Your settings stay in this tab until reload. Copy code or Download saves the current values in a standalone file. Pull-Cord.html uses Ember. Other standalone files have the design name in their filename. Drag a handle down by the configured pull distance and release, tap it, or focus it and press Space or Enter. Escape cancels a drag. The standalone example stores its own theme preference and requires no network access. Motion pauses offscreen and settles after a few seconds. Reduced motion switches immediately.

## Hanging preview and integration

Pull the butterfly at the top of the homepage or select a cord in the gallery, choose Customize, then Try on site. Return with Edit cord. Settings are kept for the current tab session until reload. Open Get code to copy or download an HTML snippet, React component, or full standalone demo. The floating integrations leave your website colors to your CSS. Background controls set the demo colors and the animation wash. See [the React guide](packages/react/README.md) for the component API and the limitations of the embedded mirror.

## Personal library

Use a heart to favorite a transition or cord. In Transitions, select Favorites in the category menu. In Pull Cord, select Favorites in the filter row. From either editor, Presets saves a named configuration for that design in this browser. Applying a preset restores its controls. The × beside a saved name removes it. A preset stores settings only, never an uploaded image. Clearing site data removes favorites and saved presets.

Cord motion styles preview the spring response without changing the page theme. Test pull runs the full transition. Appearance includes a Reflections control. Copy link encodes your settings in the URL fragment. Share a hosted URL for other people to try it. A local preview address is only accessible from the computer serving it.

## Customizing a pull

Search by design, gesture or material. Try pulling quickly, then pulling slowly and holding before release. Gravity, elasticity and damping affect how the handle settles. Appearance changes the strand independently from the handle. Undo and redo cover the current editing session. The frame rate is sampled while the preview renders.

Inspect reveal isolates the page change from the initial gesture and particle effects. Compare uses the design’s original timing and palette alongside the edited version. Preview on your site accepts a light and a dark screenshot. With one image the inspector simulates the other theme with a tint. Move the grip with the arrow keys or hold Shift for larger steps. Screenshot files stay in memory and are excluded from all exports. Dragging the grip saves the position as a percentage of the available area in links, presets and floating embeds.

## Cord studio

Open Pull Cord → Open studio. Pick a handle and a reveal independently. The handle controls the physical gesture and launch. The reveal sets the outline and lighting of the page change. A second tap during an active page reveal reverses it on supported browsers. Inspect reveal compares timing and palette while keeping the handle fixed. Motion curves shows a spring estimate and lets you shape the start and finish of the reveal. Performance mode limits canvas resolution and reduces particle work on supported scenes.

Position controls the floating HTML, React and Vue defaults. The full demo remains centered. Changing an inset or the side returns to pixel placement. The desktop and mobile frames crop the uploaded screenshot to fit, without reflowing its contents. To reuse an edited pairing, save a preset or copy the link, then choose Get code in the editor.

### Generate a default component locally

With Node installed, run one of these commands from the extracted TinyMotion directory. No packages or server are required for generation.

```sh
node install.mjs butterfly react
node install.mjs water vue
node install.mjs mirror html
node install.mjs dragon next ./Dragon.jsx
node install.mjs bioluminescence demo
node install.mjs --help
```

The command creates one new file. Existing files are preserved. Use the React and Vue folders for examples. The HTML snippet goes before the closing body tag. A demo is a complete offline HTML page.

## Preview and testing

The inspector uses WebGL to refract uploaded images in water and glass reveals when available. Performance mode uses plain image sampling. Live pages use View Transitions with SVG distortion where supported. The player reduces resolution when frame delivery slows, then raises it after sustained recovery. Reduced motion skips the live reveal.

Undo and redo retain each handle's edits for the current session. Use Ctrl or Command with Z for undo and add Shift for redo. Use Space with the page background focused to test a pull. Save a preset before reloading to keep edits.

Run `node build.mjs`, `node verify.mjs` and `node visual-check.mjs`. The visual test compares mask coverage at 25%, 50% and 75% of every reveal in both directions at two screen sizes. After reviewing an intentional shape change, use `node visual-check.mjs --record` to replace the baseline. It checks geometry, not pixels from the finished browser composite.

## Motion Mixer

Choose a handle in the studio, select Studio, then open Motion Mixer. Eight recipes combine a reveal with up to two of twelve accents. Each layer supports forward or reverse motion and Normal, Screen, Multiply or Add blending. Reverse changes the motion inside the chosen timing interval and preserves the intensity envelope. Each optional accent has two round timing points and a diamond for peak intensity. Drag a point horizontally or focus it and use Left and Right. Shift changes the step to 5 percentage points. Home and End move to the available limits. Use Intensity for the maximum strength. Setting an accent to None disables it.

The tracks share the reveal clock. The handle moves before the reveal starts. Overlapping tracks paint on the same transparent layer and commit a single theme change. Inspect mix starts at the midpoint. Scrub the timeline or play at quarter speed. Compare shows the original reveal beside the mix. Test pull includes the gesture and the full-page transition.

Save recipe stores the current setup as a browser preset for the selected handle. Copy link includes the controls in the URL fragment. Get code creates a self-contained implementation of the selected mix. Disabled mixes omit the accent renderer from the export.

Focus isolates the stage. Settings opens a floating panel. Escape closes the panel first and then leaves Focus. The fullscreen button still uses native fullscreen when available.

Browsers without View Transitions use transparent accents over a single in-place theme change. Reduced motion skips the animation. Use the accompanying Mixes folder for working examples.

## Motion DNA and placement

In Pull Cord → Customize → Motion, choose Silk, Gravity, Dream, Electric, Organic or Luxury. Each style previews the spring and surface without changing your theme. Original resets the style parameters. History lets you return to earlier edits for this cord in the current session. Use Presets to keep a version or Copy link to share it on the same host. A short starting link can use #cord/butterfly?style=silk.

In Motion Mixer, drag a line to shift an entire layer, or focus it and use Left or Right. Shift moves five percentage points at a time. Copy to layer replaces the other layer. Inspect mix scrubs both layers together.

Open Preview on your site → Free placement to drag and resize the hanging control on an empty canvas or on a local screenshot. Zoom and pan are for editing. Placement and width carry into the embed.

Under Get code, connect an existing button using a CSS selector. Remove its old toggle handler first. Use HTML playground to check the theme against sample HTML and CSS. The sample stays separate from the exported control.

Minified contains 28 standalone HTML fragments for existing pages. Use one before the closing body tag. To rebuild compact files, install Terser 5.46.1 as a development dependency and run node minify.mjs. The browser app does not require Terser.

## Showcase and Studio

Open Showcase on the homepage or in Pull Cord. Pull or tap to change the page theme, use the arrow keys or swipe sideways to browse, and press Escape to close. Auto tour is optional and stops when you leave the tab. Customize opens the current handle.

Simple mode keeps the common controls visible. Studio adds the full physics and material controls, curve editor and motion mixer. Surprise me applies a coordinated look and keeps the same handle. Use Undo to go back. Original temporarily previews the base design. Get code always exports your edits.

Heart a design, then use Collections to group saved transitions and cords. Collections are local to this browser and site origin.

Record & performance shows the React file size, recent rendering rate and canvas dimensions. Record demo captures five seconds of silent WebM on supported browsers. Wait for the current transition to finish first. The recorder reconstructs canvas layers and the clipped theme reveal, so browser-only filters, surrounding page text and DOM transforms can differ. A supplied screenshot may be visible in your video. Recording requires no microphone or screen sharing.

See [installation examples](docs/INSTALL.md) for HTML, Vue, React and Next.js. Generated standalone files and minified embeds require no network connection.

## Static deployment

The offline build stays in `index.html`. For a public site, set `TINYMOTION_PUBLIC_URL` to the HTTPS origin where the site will be served. Deploy at the domain root. Netlify can use its assigned production URL automatically. Other hosts should supply the variable at build time.

Run these commands from the project directory with Node 22 or later.

```sh
node build.mjs --site
node verify.mjs
node visual-check.mjs
node check-site.mjs
node preview.mjs
```

Open [the compressed local preview](http://127.0.0.1:4192/). Without a public origin, the preview uses localhost in canonical links, social images and the sitemap. Rebuild with the public origin before uploading. Publish only the generated `dist/` folder from a fresh checkout. Enable directory indexes, compression and custom 404 handling. Hosts without Netlify header support need equivalent rules from `dist/_headers`. Only the fingerprinted script gets immutable caching.

The hosted site serves separate gallery posters and a shared application script. The standalone offline file embeds those assets. Both versions support existing fragment links. Hosted navigation uses routes such as `/cord/edison/`, `/studio/eclipse/` and `/docs/react/`. Verify direct reload, back navigation and the copied configuration URL after deployment.

Press `?` for shortcuts or `/` to search a gallery. The footer can reopen the most recently viewed design. Save a preset to retain its settings. Uploaded screenshots stay in the current tab and are excluded from shared links.
