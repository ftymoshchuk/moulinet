# Leszák Károly, *Útmutatás a kardvívás csoporttanításához* ("Guide to Teaching Sabre Fencing in a Group"), 1913 — English source

An English translation of a whole Hungarian booklet on teaching sabre to a class, kept here as source material. It is the third book of the app's Book knowledge tab, and by the author of the second: it is the course that puts his *Kardvívás* of 1906 ([`../kardvivas-1906`](../kardvivas-1906/README.md)) into 77 lessons, and it takes the movements themselves as known from there.

## The book

| | |
|---|---|
| Title | *Útmutatás a kardvívás csoporttanításához* ("Guide to Teaching Sabre Fencing in a Group") |
| Author | Leszák Károly (Károly Leszák; Hungarian name order), Royal Hungarian Honvéd chief fencing master, teacher at the Ludovika Academy |
| Edition | Budapest, 1913, published by the Association of Hungarian Fencing Masters; printed by the successors of F. Buschmann; price 1 crown |
| Language | Hungarian, with a few Italian terms in brackets |
| Pictures | None |
| Source file | [`../pdf/17196.pdf`](../pdf/17196.pdf): 65 pages, a scan with an OCR text layer |

`17196` is the book's number in the Hungarian Electronic Library (*Magyar Elektronikus Könyvtár*, MEK), by a web search (25 December 2026). The library's own record could not be opened while this was made, so nothing here rests on it.

The book has a foreword, a chapter on the way of teaching, half a page on what the words mean, and the lessons. It prints no table of contents; [`en/00-front-matter.md`](en/00-front-matter.md) has one made from its headings.

## What is translated

All of it, book pp. 3–50, with the cover and the title page.

| File | Contents | Book pages | PDF pages |
|---|---|---|---|
| [`en/00-front-matter.md`](en/00-front-matter.md) | Cover, title page, a table of contents made from the headings | 1–2 | 6–9 |
| [`en/01-foreword.md`](en/01-foreword.md) | Foreword (*Előszó*): why teach in a group | 3–4 | 10–11 |
| [`en/02-the-way-of-teaching.md`](en/02-the-way-of-teaching.md) | The way of teaching (*Az oktatás módja*): the class, the master–pupil method, free fencing | 5–6 | 12–13 |
| [`en/03-division-of-the-material.md`](en/03-division-of-the-material.md) | Division of the teaching material (*A tananyag felosztása*): the names that changed since 1906 | 7 | 14 |
| [`en/04-lessons-1-20.md`](en/04-lessons-1-20.md) | Lessons 1–20 | 7–15 | 14–22 |
| [`en/05-lessons-21-38.md`](en/05-lessons-21-38.md) | Lessons 21–38 | 16–24 | 23–31 |
| [`en/06-lessons-39-56.md`](en/06-lessons-39-56.md) | Lessons 39–56 | 25–36 | 32–43 |
| [`en/07-lessons-57-77.md`](en/07-lessons-57-77.md) | Lessons 57–77 | 36–50 | 43–57 |
| [`glossary.md`](glossary.md) | Hungarian ↔ English terms, the names that changed since 1906, and the exercises at a glance | — | — |

## Conventions

They are those of the other two translations, so that the three can be laid side by side.

- **Lessons** are cited by number and page: "Lesson 30, p. 20". An exercise is cited as the page of the app has it, by its lesson and its own number: 30.2 is the second of Lesson 30.
- **Pages.** `[p. 9]` marks where the printed page changes. PDF page = book page + 7.
- **The two columns.** The print sets an exercise in two columns, the master's (or the attacker's) and the pupil's (or the defender's), with what comes later lower down. The tables keep the columns and that order; a row without a number goes on with the exercise above it. An exercise that the print sets across both columns is a numbered line.
- **Commands** are in quotes, the executive word in italics as in the print: "Tierce – *one!*".
- **Italian terms** in brackets are kept with the book's spelling.
- **Translator's notes** are blockquotes. What is a reading of the text and not the text itself is worded as such ("presumably").
- **Pronouns.** The Hungarian is gender-neutral, and so is the English.
- **Spelling.** The print leaves out most long vowels in its headings; Hungarian words are quoted as they are spelt today.

## Method and checking

The translation was made by Claude, an AI model, from the page images, with the scan's text layer beside them. Two independent passes (also AI, each given the scan and the files here, and not the reasoning behind them) then re-read every page against its scan; what they found, some twenty-six places, was checked on the page images and corrected. The translation has not been reviewed by a Hungarian speaker or a fencing historian. Treat it as a careful working translation, not a certified one.

## Known problems in the original

As printed; none is changed silently in the translation. The notes in each file have them all.

1. **Foreword (p. 3)** counts five cuts. The lessons cut at six places, and the book does not say which five it means.
2. **Lessons 39, 44 and 61** print only "face cut" where the others have "outer-face cut". The outer face is presumably meant.
3. **Lesson 48, row 1 (p. 31)** ends in an "outer-face cut or chest cut" after a feint at the outer face, which the tierce parry covers. After the same feint Lessons 33, 51 and 53 have the side and the chest.
4. **Lesson 63, row 1 (p. 41)** has the thrust "below" after the seconde parry. Every other lesson has it above after that parry (31, 36, 40, 42, 54).
5. **Lesson 65 (p. 42)** has the stop thrust "above" against a head feint and side cut, where Lesson 58 has it "below".
6. **Lesson 74, row 1 (p. 48)** names the "upper arm" (*felsőkar*), where the upper side of the arm may be meant.

## Open questions

- Who parries, and who beats, in the exercises printed across both columns. The parry is what is taught, so it is presumably the pupil's, against the master's attack.
- What "Volt" is, the word whose rule the master explains when both are hit (p. 6). Presumably it is what a fencer calls to own to a hit.
- Which way the swings of the first lessons go, where the 1906 book has two of a kind.

## Rights

The book dates from 1913. I have not confirmed when its author died, nor the reuse terms of the book or of the scan; the scan is in this repository because its owner put it there, and the repository is public. The question is [issue 33](https://github.com/ftymoshchuk/moulinet/issues/33) of the repository, for this book as for the other two. The chapters on the site are not the translation: they tell what the book says in the page's own words, with its commands and with its exercises as the translation has them.

## The chapters made from it

`site/js/lessons.js` tells the whole book in thirty-two parts: the foreword, the way of teaching, what the words mean, and the lessons in groups that belong together. Its tables are built from `site/js/lesson-exercises.js`, which has every exercise of the 77 lessons cell for cell. `tests/lessons.test.js` holds both to the translation: every lesson and every page told once and in order, every exercise under its number, the minutes of each lesson, and every command of the book's and no other.

The book names seven postures and describes none. Those shown beside it are the 1906 book's, with that book's photographs, and so are the movements it only names (the swings, the steps, the lunge, the jumps, the salute, the thrusts, the first cuts, the binds, the round parries). The page says so where they stand.

## Scenes made from it

Thirteen scenes (`site/js/lesson-scenes.js`), held to the translation by `tests/lessons.test.js`.

| Scenes | Lessons | What they show |
|---|---|---|
| On command (7), one fencer alone | 4, 8–9, 14, 15–17, 19, 21, 22 | the first commands with the sabre; the step forward and cut; parry swings with a step; beats in the air; feints on command; a cut and two parry swings after it; a parry swing and a cut swing together |
| Simple feints (4), a pair | 30–33 | the feint at the head, the side, the chest and the outer face, round the parry each draws, to the ends the lesson gives |
| Double feints (2), a pair | 63, 64 | head and side, side and outer face, round both parries |

What the app chose, where the book leaves it open:

- The timing, and the way of the sabre round a parry. The book gives neither.
- Which swing a cut on command is made with: the short one.
- That each beat in the air stops in the position of its name.
- In the pairs the blades do not touch: the pupil goes round the parry while it is still coming.
- In Lesson 63 the last thrust goes above and not below, for the reason given under "Known problems".

Not shown: the thrust above after the quarte parry (Lesson 32) and the thrust below after the tierce parry (Lesson 33). The thrusts of the scenes are the ones made from the 1906 book, which has none that goes there after those parries, and no new ones were made.

Not made yet: cut, parry and cut (Lessons 17–20), and from Lesson 28 on everything but the six feints above. That is the beats (from Lesson 28), the bound thrusts (32, 33), the thrust feints round a circular parry and the double parries (34–38), the tempo attacks (39–57), the stop thrust (58, 65), the second intention (59, 60), the evading of a beat into the tempo (61, 62, 66–71), and the repeat cut, the counter-time and the repeated attacks (72–77). Parts of the book with no motion beside them have none for this reason.

## The comparison with the 1906 book

`site/js/compare.js` has a group of six topics on the author's two books: what the actions are called, the first lessons, the master, the pupil and the class, the fencing distance, the thrust, and the cuts at an invitation. It speaks only of what is translated of the 1906 book, §§1–26, so "not said" means not said there. That the two books have the same thrusts, and that the first cuts of the lessons are among those of the 1906 table, is tested (`tests/compare.test.js`); the other statements were checked by reading the two translations.

## Suggested next steps

- Make the exercises that have no scene yet, beginning with cut, parry and cut.
- Translate the later sections of the 1906 book (§§27–50), which describe what these lessons only name: the bound thrust, the beats, the feints and the attacks into the tempo.
- Settle the question of the rights.
