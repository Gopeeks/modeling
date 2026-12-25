# Site Configuration

Edit this file to update your portfolio. After saving, copy your changes into `config.js` (same folder) — the website reads from there.

---

## Identity

```
name:     Gopika Nair
tagline:  Model & Creative
```

---

## Hero Section

The big full-screen image at the top. Sizes for every screen are in photos/hero/.

```
hero_image: photos/PGN_6062.jpg   (photos/hero/PGN_6062-1000/1600/2400/3200.jpg)
```

---

## About Section

Shown between the gallery and Credits (the "Every frame…" line was removed). Also written into index.html for search engines.

```
bio:
  Gopika Nair is a 5'9" South Asian model based in New York City, where she lives with her Yorkie, Twix. Originally from California, she works across editorial, commercial, beauty and lifestyle.
```

---

## Contact Section

```
contact_heading:
  Let's Create
  Something Beautiful

contact_body:
  Available for editorial, commercial, and artistic collaborations.

email:     gopiikanaiir@gmail.com

instagram: https://instagram.com/gopeeks
linkedin:  (not shown on this site)
```

---

## Portfolio Images

List the images you want shown in the gallery, in order.
Each entry has a `file` and optional `size`: `normal` | `tall` | `wide`

```
- file: photos/PGN_5948.jpg   size: tall
- file: photos/PGN_5960.jpg   size: normal
- file: photos/PGN_6062.jpg   size: normal
- file: photos/PGN_6069.jpg   size: tall
- file: photos/PGN_6316.jpg   size: wide
- file: photos/PGN_6321.jpg   size: normal
- file: photos/PGN_6348.jpg   size: normal
- file: photos/PGN_6353.jpg   size: tall
- file: photos/PGN_6418.jpg   size: normal
- file: photos/PGN_6462.jpg   size: wide
- file: photos/1.jpeg         size: normal
- file: photos/2.jpeg         size: tall
- file: photos/3.jpeg         size: normal
- file: photos/4.jpeg         size: normal
- file: photos/5.jpeg         size: wide
- file: photos/IMG_9121.jpg   size: tall
- file: photos/IMG_9128.jpg   size: normal
- file: photos/IMG_9139.jpg   size: normal
- file: photos/IMG_9145.jpg   size: wide
- file: photos/IMG_9151.jpg   size: normal
- file: photos/IMG_9164.jpg   size: normal
- file: photos/IMG_9179.jpg   size: tall
- file: photos/IMG_9214_bright.jpg   size: normal
- file: photos/IMG_9254.jpg   size: normal
- file: photos/IMG_9255.jpg   size: tall
- file: photos/IMG_9263.jpg   size: normal
- file: photos/IMG_9270.jpg   size: normal
- file: photos/IMG_9276.jpg   size: wide
- file: photos/IMG_9282.jpg   size: normal
```

Digitals are not in the homepage gallery; they only appear on the Digitals page below.

---

## Digitals Page (digitals.html)

Shown in this order. `wide` = horizontal shot spanning two columns.
Upright digitals have the top 25% cropped off (empty space above the head).

```
photos/digitals/DSC00479.jpg   wide
photos/digitals/DSC00464.jpg
photos/digitals/DSC00495.jpg
photos/digitals/DSC00486.jpg
photos/digitals/DSC00470.jpg
photos/digitals/DSC00521.jpg
photos/digitals/DSC00467.jpg
photos/digitals/DSC00490.jpg
```

## Comp Card (comp-card.html)

One letter-size page: header, 2×2 photos, measurements.
Photo files and crops live in `comp-layout.js` (saved from dev mode).

```
#0 top-left:     photos/comp/DSC00479.jpg   (zoomed 1.3×)
#1 top-right:    photos/comp/DSC00490.jpg   (zoomed 1.25×)
#2 bottom-left:  photos/comp/DSC00486.jpg   (zoomed 1.25×)
#3 bottom-right: photos/comp/DSC00470.jpg
```

## Footer

```
footer_text: © 2026 Gopika Nair. All rights reserved.
```
