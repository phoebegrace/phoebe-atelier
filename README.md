# Phoebe Atelier

A concept shop for a clothing label: linen, cotton and handwoven patadyong from Antique.
The clothes hang on a clothesline. Drag the line and they swing; choose one and it comes forward with its details,
colours, sizes and an add-to-bag button, all on the same page.

- `docs/` is the website. Serve it with any web server, for example `python3 -m http.server -d docs`.
- `render/garments.py` models and renders every garment on its hanger (Blender's Cycles engine, driven by Python; needs `pip install bpy`).
  Each piece is rendered in pale cloth with a mask, so the page can dye it any colour.
- `render/extras.py` renders the sunlit wall and the close-up of the weave.
- `python3 render/assets.py raw docs` crops the renders and writes `docs/data.js`.
- Motion uses GSAP and ScrollTrigger, kept in `docs/vendor/`.

Phoebe Atelier is a concept. Prices, sizes, delivery and returns are samples and nothing can be bought.
