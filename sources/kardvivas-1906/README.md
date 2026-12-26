# Leszák Károly, *Kardvívás* ("Sabre Fencing"), 2nd edition, 1906 — English source

An English translation of the first three chapters of a Hungarian sabre-fencing textbook, kept here as source material: the translation, a glossary and the figures. The postures, the movements and the exercises of the app that are made from it are listed below. The app sets it beside an older book, Lovag Arlow Gusztáv's *A kardvívás* of 1902 ([`../arlow-1902`](../arlow-1902/README.md)), and beside the author's own guide to teaching a class of 1913 ([`../utmutatas-1913`](../utmutatas-1913/README.md)), to show what changed.

## The book

| | |
|---|---|
| Title | *Kardvívás* ("Sabre Fencing") |
| Author | Leszák Károly (Károly Leszák; Hungarian name order), Royal Hungarian Honvéd fencing master, 1st class, teacher at the Ludovika Academy |
| Edition | 2nd edition, Budapest, 1906, "Molnárok Lapja" press; property of the author |
| Standing | Textbook adopted for the Ludovika Academy and the Honvéd cadet schools by Ministry of Defence Decree No. 5791/21 of 30 January 1906 |
| Language | Hungarian |
| Source file | [`../pdf/17152.pdf`](../pdf/17152.pdf) (see [Rights](#rights)): 146 pages, 300 dpi scan with an OCR text layer (ABBYY FineReader 12, 2017) |

The scanned pages carry a faint "OSZK" watermark and library stamps (Országos Széchényi Könyvtár, the Hungarian National Széchényi Library). The file name `17152` is the book's number in the Hungarian Electronic Library (*Magyar Elektronikus Könyvtár*, MEK), <https://www.mek.oszk.hu/17100/17152/>, as a web search on 24 December 2026 showed. The library's record itself has not been read, so what it says of the author and of reuse is still unknown.

The book has three parts: individual training (Part One), school fencing in pairs, with cuts, parries, feints, ripostes and time (Part Two, Chapters III–XII), and guidance for real bouts (Part Three, Chapter XIII). The full table of contents is translated in [`en/00-front-matter.md`](en/00-front-matter.md).

## What is translated

Foreword, Introduction, **Part One** (Chapters I–II) and the first chapter of Part Two (**Chapter III**): everything up to the end of §26, book p. 29.

- Part One is where the book describes the grip, the basic and fencing stances, the six sabre attitudes, the nine sabre positions, the swings, the parry swings, the footwork and the air-cut drills, with 17 figures.
- Chapter III is where two fencers meet: the master–pupil method, the fencing distances, the salute, the invitations, the simple thrust, the direct cut, the bind, and the thrusts and cuts from the opponent's bind, with 6 photographs of pairs. Its exercises are tables of what the pupil answers to each invitation or bind of the master; the [glossary](glossary.md#the-pair-exercises-of-chapter-iii-at-a-glance) has them all in one.

| File | Contents | Book pages | PDF pages |
|---|---|---|---|
| [`en/00-front-matter.md`](en/00-front-matter.md) | Cover, title page, full table of contents (§§17–65 provisional) | cover, I, III–V | 1, 5, 7–9 |
| [`en/01-foreword.md`](en/01-foreword.md) | Foreword (*Előszó*) | VII–VIII | 11–12 |
| [`en/02-introduction.md`](en/02-introduction.md) | §§1–4: concept, aim, parts of the sabre, grip | 1–2 | 13–14 |
| [`en/03-chapter-1-basic-stance.md`](en/03-chapter-1-basic-stance.md) | Chapter I, §§5–12: basic stance, sabre attitudes, fencing line, openings, swings, starting positions, parry swings | 3–13 | 15–25 |
| [`en/04-chapter-2-fencing-stance.md`](en/04-chapter-2-fencing-stance.md) | Chapter II, §§13–16: fencing stance, foot and body movements, air cuts, parry swings with cuts | 14–19 | 26–31 |
| [`en/05-chapter-3-school-fencing-in-pairs.md`](en/05-chapter-3-school-fencing-in-pairs.md) | Chapter III, §§17–26: master–pupil method, distance, salute, invitations, thrusts, cuts, the bind | 20–29 | 32–41 |
| [`glossary.md`](glossary.md) | Hungarian ↔ English terms, the nine sabre positions and the pair exercises of Chapter III at a glance, commands | — | — |
| [`figures/`](figures/) | Figures 1–23 cropped from the scan, and `manifest.json` | — | — |

## Postures made from it

The twelve base postures of the app's Book knowledge tab (the group "Leszák, 1906" in `site/js/bases.js`, the poses in `site/js/library.js`) are taken from this translation. `tests/book.test.js` checks each against what the book says of it. The tab also shows the book's photograph of each posture beside the stage, the figure named in the table below, as printed.

| Pose | Book | Figure | Where the model only approximates the book |
|---|---|---|---|
| `basicStance` | §5 | 2 | Heels touching: the feet are 12 cm apart. |
| `atEase` | §7 | — | The book gives only the sabre and the "comfortable stance"; the rest is the app's. |
| `tierce` | §11 I | 7, 17 | Close to the existing guard, with the elbow more bent. |
| `seconde` | §11 II | 8 | The edge read as "up and to the right", the 1/2 position (see the open questions below). |
| `prime` | §11 III | 9, 20 | The point is a hand's breadth above the left knee, between the text and the photograph, where it is higher. |
| `quinte` | §11 IV | 10 | The book names no hand position: the 1st, as in parry 5. |
| `quarte` | §11 V | 11 | — |
| `lowTierce` | §11 VI | 12 | — |
| `lowQuarte1` | §11 VII.1 | 13 | — |
| `lowQuarte2` | §11 VII.2 | 14 | — |
| `sixte` | §11 VIII | 15 | The edge "up" is shown in the 4th position, which gives it with the blade turned out to the right. |
| `septime` | §11 | 16 | The book names no hand position: the 2nd. |

Where the book puts the hand across the body (prime, quarte, low quarte 1, sixte), the pose turns the upper arm and the forearm out of the plane of the sword shoulder, with two numbers the pose model gained for it, `armYaw` and `foreYaw`. The photographs are views from the front, as the opponent sees the fencer, and the stage shows the fencer in a mirror, which makes him right-handed as the book's is, so the one can be laid beside the other. The stage opens the book's postures at −82° (`BOOK_CAMERA` in `site/js/bases.js`), about where the photographer stood, to go by how far apart the feet are in the photographs: at that angle the feet, the sword arm and the blade fall on the page much as they do in Figs. 7–16, compared by eye. Four of the poses were set against the photographs from there, within what the text says. In `tierce` the blade slants in from the hand, so that its point comes up by the right eye (Fig. 7). In `seconde` the arm goes out in front with the elbow hanging below the shoulder, and the blade slopes down and in to the hip (Figs. 8 and 19). In `prime` the arm goes out in front of the chest, about level, with the hand by the left shoulder and the edge left and up, the 4/1 (Figs. 9 and 20). `quinte` is held high enough to pass over the head. In the exercises for two, where the blades overlap, tierce and seconde are held with the point more to the side of the hand (`FACING` in `site/js/pairs.js`), since otherwise the one blade would go through the other.

**Not yet translated:** Chapter IV onwards (book p. 30 on): the blade attacks (§§27–31), the parries proper (§§32–35), and the rest of Part Two and Part Three. The last figure of the book, Fig. 24, is in Chapter IV.

## Conventions

- **Sections** are cited as §N, using the book's own numbered items (*pontok*, §1–65). Figures keep the book's numbers (Fig. 1–23).
- **Pages.** `[p. 5]` in the text marks where the printed page changes. For the arabic-numbered pages, PDF page = book page + 12 (book p. 1 = PDF p. 13). Front matter uses roman numerals (title page I = PDF p. 5, foreword VII–VIII = PDF pp. 11–12).
- **Hungarian terms** appear in italics in brackets where they matter. Italian, French and German words that the book itself prints in brackets are kept as printed.
- **Commands** are in quotes, with the executive word in italics as in the print: "Tierce – *one!*".
- **Translator's notes** are blockquotes labelled "Translator's note". They flag ambiguities, misprints in the original and forward references. Anything that is my reading of the text rather than the text itself is worded as such.
- **Sabre, not sword.** *Kard* is "sabre" throughout (see the glossary for this and the other choices).
- **Pronouns.** The Hungarian is gender-neutral, so the English avoids gendered pronouns for the fencer, pupil, master and opponent.

## Method and checking

The PDF's text layer is good for running prose but unreliable for the things that matter most here: it drops words printed letter-spaced (the command words), cannot read the diagram labels or the bracketed tables, and merges figure captions into the text. Every page in scope was therefore read from its page image against the text layer, and doubtful spots were checked in 300 dpi crops. Examples of what this caught: the lunge description lost the words *gyors előre* ("quickly forward") in the text layer; the commands of §12–§16 were garbled; the labels of Fig. 3 and the brace groupings of the air-cut lists exist only in the image. Also, the sans-serif section headings print the digit 1 as a bare vertical bar, so the text layer reads the headings of §1, §11 and §13 as "I.", "II." and "I3."; they are the numbers 1, 11 and 13.

The translation was made by Claude, an AI model, working from the page images. After the first draft of each part (first the Foreword to §16, then Chapter III), two independent review passes (also AI, each given the scan and the files here, and working apart from the other) re-read every translated page against its scan. They reported no wrong side, direction, number, foot, command or table cell in the main text. They did raise wording and note issues, and in the first part page-marker issues; I checked each against the page images, and the valid ones were applied. The translation has still not been reviewed by a Hungarian speaker or a fencing historian, so a few terms may not be the ones a specialist would choose. Doubtful points are flagged in the translator's notes and listed below. Treat it as a careful working translation, not a certified one.

## Known problems in the original

As printed; none is changed silently in the translation.

1. **§11 IV, quinte (book p. 9).** The text says the point must be so high "that the inner face is *not* covered" (*fedezve ne legyen*). That contradicts the position's purpose (§12: after the quinte the head is protected). Translated literally and marked [*sic*], with a note on the likely intended sense.
2. **§12 B (book p. 13).** The counter-parry list is numbered 1, 3, 3, 4, 5. Renumbered 1–5.
3. **§15 I (book p. 17).** The tierce list is numbered 1, 2, 3, 4, 5, 5, 7, 8, 9. The sixth item is numbered 6 here.
4. **§16 A (book p. 18).** The bracketed list of cuts omits the inner-face cut, which B), C) and the example on p. 19 include.
5. **§15, head cut.** The brace puts the head cut with the inner swing, but the example command for tierce uses the outer swing. See the note in Chapter II.
6. **§24 and §26 (book pp. 27, 29).** Some cuts from the opponent's bind go to an opening that §12 says the position protects: the outer face at the tierce bind (both sections), and in §26 also the inner face at the quarte bind, the side at the seconde bind and the belly at the prime bind. The thrust at the seconde bind in §26 goes below, while those in §§20 and 23 go above. Explained in the notes, and marked in the glossary's table.
7. **§25 (book p. 28).** The outer-face cut at the quarte bind lacks the mark "(l.)", "with a swing", that every other cut in the table has.
8. **Fig. 23 (book p. 26).** The caption is printed without its opening bracket: "23. ábra)."

## Open questions

Points the page does not settle. Keep them open when turning the text into postures.

- **Seconde (§11 II):** *pengéje rézsút jobbra fölfelé* has no verb. Is it the slope of the blade or the direction its edge faces?
- **Half-left (§5):** the angle of the body is not given, only the drill term and the positions of the shoulder and hip.
- **Grip (§4):** "first joint" (*első íz*) of the index finger and thumb: counted from the fingertip or from the hand?
- **Fencing line (§8):** the text says "the straight line" joining the corresponding shoulders. Two lines (a corridor) or one?
- **Openings (§9):** *kar* in "outer upper arm and hand" and "lower arm and hand": the anatomical upper arm and forearm, or the arm by region? Chapter III speaks for the arm by region: it has cuts at the arm "above", "below", "inside" and "outside" (§§21–26). It does not say how far up the arm the target goes.
- **Cuts at covered openings (§§24, 26):** misprints, or cuts that do land there after the disengage or the coupé? See item 6 above.
- **The sides of a thrust (§§20, 23):** "inside", "above", "below", "outside" are not defined; presumably the side of the opponent's arm or sabre on which the thrust arrives.
- **The salute (§18):** which of the inner swings ends it, and whether it is done in the basic stance or the fencing stance.
- **Combining the drills (§16 A, B):** the book prints lists in columns and gives one example; it does not say in words how they combine.

## Rights

The book dates from 1906, but I have not confirmed the author's dates or the reuse terms of the book, of the OSZK scan or of the figures cropped from it. The scan is in the repository, where its owner put it, with the translation and the figures cropped from it, so the question is open for all three.

The site shows all twenty-three figures: in the chapters of Book knowledge, and beside the postures and the pair exercises they are photographs of. They are copies of the files here, kept in `site/img/kardvivas-1906/` (with a note of where they come from), because the Pages workflow deploys only `site/`; `tests/chapters.test.js` holds each copy to be the same file as the original. The owner of the repository asked for them, and for the text of the chapters, with this question still open.

The chapters on the site (`site/js/book.js`) are not the translation. They tell what the book says in the page's own words, with its tables and its words of command. The translation itself and the glossary are not published on the site. The question of the rights is issue 33 of the repository.

## Figures

[`figures/manifest.json`](figures/manifest.json) lists each figure with its file, section, book and PDF page, printed caption (Hungarian) and English caption, and the crop box. All of them are copied to `site/img/kardvivas-1906/` for the page to show. Each figure is cut from the single embedded 300 dpi JPEG of its PDF page. To re-create one, for example Fig. 1, on PDF p. 14:

```bash
pdfimages -j -f 14 -l 14 sources/pdf/17152.pdf pdf14
# crop_px [x0, y0, x1, y1] from the manifest -> ImageMagick geometry WxH+X+Y
convert pdf14-000.jpg -crop 666x921+421+385 +repage fig-01.jpg
```

The captions of the figures are printed in the book as "(N. ábra)"; Hungarian captions are in the manifest exactly as printed.

## Movements made from it

The practice library of the Book knowledge tab has fifteen scenes of one fencer alone (`site/js/movements.js`). `tests/movements.test.js` holds them to the translation: where each swing passes and ends, the twenty simple parry swings and what each covers, the way each circle starts, the table of half-counters, and the commands of §14.

| Scenes | Book | What they show |
|---|---|---|
| Sabre swings (3) | §10, pp. 5–7 | the inner circular swings; the outer ones; the short swings, held at the movement of Figs. 4–6 |
| Parry swings (7) | §12, pp. 12–13 | the simple ones from tierce, seconde, prime, quarte and quinte; the counter-parry swings; the half-counter-parry swings |
| Foot and body movements (5) | §14, pp. 15–16 | the steps; the lunges; the jumps; nos. 9–12, combined with the lunge; nos. 13 and 14 |

What the app chose, where the book leaves it open:

- The timing, the width of the counter-parry circles, how deeply the knees bend, and how far the body leans in the lunge.
- "Arching the body" in the outer swings (§10) is a small lean backward. The book does not describe it further.
- In the circular and short swings the shoulders give with the arm by up to 10°, forward on the inner swings and back on the outer ones. The book does not say so; it keeps the body from looking rigid. In the parry swings the body is still, as §12 has it.
- A foot-length is 28 cm, as the page draws the shoe; "about a step" is the length of the page's lunge, and "well back" two foot-lengths.
- In the lunge the body is more upright than "in the extension of the left leg", as it is in the book's own photographs of the lunge.
- The simple parry swings go the shortest way, which is what §32 (not translated yet) says of the simple parry.
- The parry swings of the auxiliary positions (low tierce, the low quartes, sixte and septime), which §12 names but does not count among its twenty, are not made yet.

## Air cuts made from it

After the movements come sixteen scenes of the air cuts and of the parry swings with a cut (`site/js/aircuts.js`). `tests/aircuts.test.js` holds them to the translation: the five lists of §15, cut by cut and swing by swing, the tables of §16, and every example command of both sections.

| Scenes | Book | What they show |
|---|---|---|
| Air cuts (10) | §15, pp. 17–18 | from tierce, seconde, prime, quarte and quinte, the circular swings and the short swings: the 40 cuts of the lists |
| Parry swings with cuts (6) | §16, pp. 18–19 | seconde and each of the six cuts, which is the book's example; the simple parry swings; the counter-parry swings (2); the half-counter-parry swings; the closing commands, with the step back |

What the app chose, where the book leaves it open:

- The timing, and the way back from the lunge into the position.
- From tierce the list gives the head cut the inner swing and the example commands it with the outer one. Both are there, the outer one after the list.
- §10 describes no swing to the belly: it is the one to the chest, lower. Nor does it describe a short swing to the inner face, the chest or the belly, which §15 lists from quarte: the sabre goes back past the right temple for them, since those cuts land from the right.
- The columns of §16 A and B are read straight across, a swing and a cut from each position or invitation. The sixth cut of B, to the inner face, has no invitation beside it and is made from tierce. After the half-counters come the first four cuts of the list.
- §16 says that the kind of swing need not be commanded. The cut after a parry swing is made with one that §15 lists for the position the parry ends in, the short one if it lists both.
- "Forward" is the step forward of §14, before the swing. "Back" is the step back, the back foot going as the sabre swings into the parry.
- Each cut lands as the direct cut to the same target does in the pair exercises, on an opponent a lunge away.
- "At ease" at the end holds the sabre a little further out than the posture does, so that it comes down clear of the leg.

## Exercises made from it

The same practice library has the exercises of Chapter III: the salute, and every table and example of §§20–26, thirty-five scenes.

### The direct cuts, §21

Five exercises in pairs, one for each row of the table in §21, the direct cuts at the five invitations (`book-direct-cuts-…` in `site/js/pairs.js`). `tests/exercises.test.js` holds the cuts, their order and the figure numbers to the table and the captions of the translation, and measures where each cut lands.

| Exercise | Book | Cuts, in the book's order | Photographed |
|---|---|---|---|
| Tierce invitation | §21, p. 23 | side, head, inner face, chest, belly | chest (Fig. 18) |
| Seconde invitation | §21, pp. 23–24 | arm (above), outer face, head, chest | head (Fig. 19) |
| Prime invitation | §21, p. 24 | side, arm (below), outer face, inner face | inner face (Fig. 20) |
| Quarte invitation | §21, p. 25 | arm, outer face, head | outer face (Fig. 21) |
| Quinte invitation | §21, pp. 25–26 | side, belly, chest, inner face | side (Fig. 22), belly (Fig. 23) |

What the app chose, where the book leaves it open or the model cannot follow it:

- The timing. The book gives none. At half and quarter speed the page slows these exercises further than it does other scenes, so that each step can be read.
- The start. The book lets the pupil start from any position and cut with a circular swing or a straight cut; here it is always tierce position and the straight cut.
- The cuts to the arm from above and from below are made with a short lunge, since the master holds the arm out nearest.
- The cut to the arm at the quarte invitation lands on its outside. The book says only "arm".
- For the inner face the hand turns a step beyond the 4th position, so that the edge lands flat on the face.
- After a cut to the belly or the inner face the pupil takes the blade off on the side it came from before coming back, so that it does not drag across the master.
- The commands "Forward and …" are made for the thrust (§20) and not for the direct cuts.

The steps cite the figures by number, and the page shows the photographs beside each exercise, as printed. In Figs. 19, 21 and 22 the master stands on the left; on the stage the master is always B, on the right.

### The salute, the thrusts, the binds and the attacks from them, §§18, 20, 22–26

`tests/salute.test.js`, `tests/binds.test.js` and `tests/bindcuts.test.js` hold these to the translation: the six steps of the salute, the tables row by row, the five commands of §20, and what the text says of each movement. They measure where each thrust and cut arrives, that a bind is made with the strong of one blade on the weak of the other, and that no blade goes into a body or a basket or through the other blade.

| Scenes | Book | What they show | Made in |
|---|---|---|---|
| The salute (2) | §18, p. 21 | the six steps; the same without steps 4 and 5, when there is no guest | `site/js/salute.js` |
| Simple thrusts (6) | §20, pp. 21–22 | the thrust at each of the five invitations; the five commands with a step, one after another | `site/js/pairs.js` |
| Binds (2) | §22, pp. 26–27 | the five binds as your own, and as the opponent's | `site/js/binds.js` |
| Disengage thrusts (6) | §23, p. 27 | from each of the five binds; joined to a step forward | `site/js/binds.js` |
| Disengage cuts (5) | §24, pp. 27–28 | from each of the five binds, the 13 cuts of the table | `site/js/binds.js` |
| Swung cuts (5) | §25, p. 28 | from each of the five binds, the 15 cuts of the table | `site/js/binds.js` |
| Angle cuts, or coupés (4) | §26, p. 29 | from the tierce, quarte, seconde and prime binds, the ten cuts and the thrust of the table | `site/js/binds.js` |

What the app chose, where the book leaves it open:

- The timing, and the way of the sabre between the places the book names. Those ways were found by measuring, so that the blades and the bodies keep clear of each other.
- The salute is made in the fencing stance, and the inner swing that ends it is the one to the side, which ends nearest to seconde.
- "Inside", "outside", "above" and "below" for a thrust are taken from the master's sword arm: the side of it on which the blade goes in. The point goes to the trunk, between the armpit and the hip, but for the thrust above, which goes in over the arm.
- In the scene of the five commands the master gives ground or follows, so that the lunge reaches each time.
- Each bind is started from a position on the other side of the line. Which positions a bind can start from is in §27, which is not translated yet.
- The step forward in §23 is shown at the tierce bind only.
- The angle cuts at tierce and quarte go back past the body, as the short swings of §10 do. At seconde and prime, and to the arm at quarte, such a swing would go through the master's arm or basket, so the sabre is drawn back a shorter way there.
- The cuts the translation marks as doubtful are made as they are printed: the outer face at the tierce bind (§§24, 26), and the inner face at quarte, the side at seconde and the belly at prime (§26). The notes of the scenes say so.
- The "arm" at the prime bind in §25, without a side, is cut from below, as §24 has it there.

## The chapters on the page

The Book knowledge tab has the book to read, section by section (`site/js/book.js`): §§1–26, the foreword and the words that open Chapter III. The text is the page's own, short and plain, and tells everything the translation has. What the book leaves open, and the misprints listed above, are in notes of their own, apart from what the book says. `tests/chapters.test.js` holds the sections, their pages, the tables, the words of command and the figures to the translation. A section translated from now on is added there, and the test says so if it is not.

## Suggested next steps

- Translate Chapters IV–V (§§27–35, book pp. 30–46): the blade attacks, which start from the binds of §22, and the parries proper, which §12 B points to (§33, counter-parry).
- Make the parry swings of the auxiliary positions (§12), which are the last of the movements in Chapters I and II not made yet.
- Derive postures and exercises from the translation by citing sections and figures, for example "Leszák, *Kardvívás* (1906), §11 IV, Fig. 10".
