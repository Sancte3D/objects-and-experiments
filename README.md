# Objects and experiments

An English-language portfolio for a portable instrument and two interactive studies. The centre mark is the home link.

- **Products** presents Field Ambience with six CAD views. Open a view to zoom, then use the arrows, swipe or press Escape.
- **Playground** includes Five Notes (A, S, D, F, G, Hold and Clear) and Perforations (three sliders and SVG export).
- **Journal** and **Studio** open over the current view.
- The sound button starts and stops a synthesized loop. Nothing plays automatically.

## Running

Open `index.html` in a current browser. No build, third-party scripts or environment variables are required. The site uses relative asset paths and fragment routes, so it works below a GitHub Pages project path.

## Editing

`index.html` contains the global layout. `app.js` contains page content, navigation and the image gallery. `experiments.js` contains Web Audio, Canvas and SVG export. Layout, colours and breakpoints are in `styles.css`.

## Credits

The product images were rendered in Blender from the Field Ambience 6.3 CAD assembly. Dial caps, grille details, finishes and the screen interface are visual studies. The sound is a Web Audio study. Wave and perforation graphics are drawn mathematically in the browser.

The locally hosted Inter Regular Latin subset is distributed under the SIL Open Font License. See `assets/Inter-OFL.txt`. The font licence does not apply to the product design or renders.
