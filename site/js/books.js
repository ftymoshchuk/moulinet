// The books of the Book knowledge tab: which there are, in the order they came out, and what the page has of each. A book is a
// section of the page (SECTIONS in library.js), and is found by the section's id: its chapters and figures are here, its
// postures in bases.js and its movements in library.js. What two books teach of the same thing is set side by side in compare.js.
import * as arlow from "./arlow.js";
import * as leszak from "./book.js";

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
};

/** The sections that are books, from the oldest on. */
export const BOOK_IDS = Object.keys(BOOKS).sort((a, b) => BOOKS[a].year - BOOKS[b].year);

/** The parts of a section's book one after another, in the book's order: none for a section that is not a book. */
export const partsOf = (section) => (BOOKS[section]?.chapters ?? []).flatMap(({ sections }) => sections);
