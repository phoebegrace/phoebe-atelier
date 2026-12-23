# Phoebe Atelier

A concept shop for a clothing label: linen, cotton and handwoven patadyong from Antique.
The clothes hang on a clothesline. Drag the line and they swing; choose one and it comes forward with its details,
prints and colourways, sizes and an add-to-bag button, all on the same page. A lookbook re-dresses the whole line in one click.

- `docs/` is the website. Serve it with any web server, for example `python3 -m http.server -d docs`.
- `render/garments.py` models and renders every garment on its hanger (Blender's Cycles engine, driven by Python; needs `pip install bpy`).
  Each piece is rendered in pale cloth, with a mask and a map of where every pixel sits on the flat cloth
  (`python render/garments.py passes raw 1000 1250 tee ...`). The page uses those to lay any print over the folds:
  stripes, gingham, polka dots, colour blocks, a palm print and the patadyong weave are all drawn live in `docs/app.js`.
  Where the page may not read those pictures back (a locked-down frame, or a picture that fails to load), the piece hangs
  in its pale cloth and offers no looks; everything else keeps working.
- `render/extras.py` renders the sunlit wall and the close-up of the weave.
- `python3 render/assets.py raw docs` crops the renders and writes `docs/data.js`.
- Motion uses GSAP and ScrollTrigger, kept in `docs/vendor/`.

Phoebe Atelier is a concept. Prices, sizes, delivery and returns are samples and nothing can be bought.

## Live preview

Once GitHub Pages is turned on for this repository (Settings, Pages, deploy from the `main` branch and the `/docs` folder), the site is served at https://phoebegrace.github.io/phoebe-atelier/
