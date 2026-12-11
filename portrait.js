/* portrait.js — default settings (safe to commit; contains no photo).
   my-portrait.js (created by tools/embed-photo.js) loads AFTER this and may
   override name / cupids / photoData with your own baked-in photo. */
window.PORTRAIT = Object.assign({
  name:    "Kritika",   // the name the cupid writes (empty "" = no name)
  cupids:  null,       // null -> 28 on laptop, 16 on phone; or a number
  seconds: 15,         // how long the weave takes
  photoData: null,     // a data: URL, set by my-portrait.js when you bake a photo

  // ---- FONT for the written name ----------------------------------------
  // To change it: drop a .ttf/.otf in the "fonts" folder, then set BOTH lines
  // below. nameFontFile is the path to the file; nameFont is any label you like.
  // Fonts already in this project's "fonts" folder:
  //   "fonts/Hugh is Life Personal Use .ttf"
  //   "fonts/Lucy Said Ok Personal Use.ttf"
  //   "fonts/Beauty Gadish OTF.otf"
  nameFont:     "Lucy Said Ok",
  nameFontFile: "fonts/Lucy Said Ok Personal Use.ttf",
}, window.PORTRAIT || {});
