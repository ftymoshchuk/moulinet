// The books of the Book knowledge tab: which there are, in the order they came out, and what the page has of each. A book is a
// section of the page (SECTIONS in library.js), and is found by the section's id: its chapters and figures are here, its
// postures in bases.js and its movements in library.js. What two of the books teach of the same thing is set side by side in
// compare.js.
import * as arlow from "./arlow.js";
import * as leszak from "./book.js";
import * as lessons from "./lessons.js";

export const BOOKS = {
  arlow: {
    author: "Arlow Gusztáv",
    title: "A kardvívás",
    year: 1902,
    chapters: arlow.CHAPTERS,
    figures: arlow.FIGURES,
    sceneFigures: arlow.SCENE_FIGURES,
    intro: "Arlow Gusztáv's A kardvívás (1902), in this page's own words, with its movements playing beside them. The foreword, the introduction and Chapters I to IV are here, as far as p. 30 of the book. The rest is not translated yet.",
    // Said under the photographs of a movement, beside the stage.
    movementNote: "As printed in the book. Each is a position the movement goes through, and the stage holds it for a moment. Where a photograph and the book's words differ, the notes on the scene say so.",
  },
  leszak: {
    author: "Leszák Károly",
    title: "Kardvívás",
    year: 1906,
    chapters: leszak.CHAPTERS,
    figures: leszak.FIGURES,
    sceneFigures: leszak.SCENE_FIGURES,
    intro: "Leszák Károly's Kardvívás (1906), section by section, in this page's own words, with its movements playing beside them. The first three of its thirteen chapters are here.",
    movementNote: "As printed in the book. Each photograph is the first movement of its swing, the swing-back, which the stage holds for a moment.",
  },
  lessons: {
    author: "Leszák Károly",
    title: "Útmutatás a kardvívás csoporttanításához",
    year: 1913,
    chapters: lessons.CHAPTERS,
    figures: lessons.FIGURES,
    sceneFigures: lessons.SCENE_FIGURES,
    intro: "Leszák Károly's Útmutatás a kardvívás csoporttanításához (1913), a guide to teaching sabre to a class in 77 lessons, in this page's own words. The whole book is here, with every exercise. It has no pictures and describes hardly any movement, so some of what plays beside it is made from the author's book of 1906.",
    // It has no pictures.
    movementNote: "",
  },
};

/** The sections that are books, from the oldest on. */
export const BOOK_IDS = Object.keys(BOOKS).sort((a, b) => BOOKS[a].year - BOOKS[b].year);

/** The parts of a section's book one after another, in the book's order: none for a section that is not a book. */
export const partsOf = (section) => (BOOKS[section]?.chapters ?? []).flatMap(({ sections }) => sections);
