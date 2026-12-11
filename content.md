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

The big full-screen image at the top.

```
hero_image: photos/PGN_5848.jpg
```

---

## About Section

```
about_image: photos/PGN_5921.jpg

about_heading:
  Presence.
  Emotion.
  Story.

about_body:
  Every frame is a conversation. I bring authenticity, elegance, and
  intention to every shoot — whether editorial, commercial, or artistic.
  Based in the US, available worldwide.

about_cta_text:  Work Together
about_cta_link:  #contact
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
linkedin:  https://linkedin.com/in/yourhandle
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
- file: photos/IMG_9249.jpg   size: wide
- file: photos/IMG_9254.jpg   size: normal
- file: photos/IMG_9255.jpg   size: tall
- file: photos/IMG_9263.jpg   size: normal
- file: photos/IMG_9270.jpg   size: normal
- file: photos/IMG_9276.jpg   size: wide
- file: photos/IMG_9279.jpg   size: normal
- file: photos/IMG_9282.jpg   size: normal
```

Digitals by @aaditisingh, shown between Chris's and JP's photos (order is set in `grid-layout.js`):

```
- file: photos/digitals/DSC00479.jpg   size: wide
- file: photos/digitals/DSC00464.jpg   size: tall
```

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
