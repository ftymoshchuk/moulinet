// Leszák Károly's Kardvívás ("Sabre Fencing", 2nd edition, Budapest 1906), as the Book knowledge tab has it: its figures, and
// its chapters, section by section, as far as sources/kardvivas-1906 has it translated.
//
// The words are this page's own, short and plain, but nothing the book says is left out: every rule, every table and every
// command is here, in the book's order. The tests hold the sections, the pages, the tables, the commands and the figures to
// the translation. What the book leaves open, or prints by mistake, is in a `note`, apart from what it says.

// The book's figures, cropped from a scan of it. Each file is a copy of the one of the same name in
// sources/kardvivas-1906/figures/, so that the page can be published without the rest of sources/, and the tests hold each to
// be the same file as the original and to say what the manifest says of it: its number in the book, its printed caption (in
// English), the book's page, and the file's width and height, so that the page keeps room for it before it loads. All are
// photographs but Fig. 3, which is a drawing.
export const FIGURE_DIR = "img/kardvivas-1906/";
const figure = (n, file, caption, page, width, height, kind = "Photograph") => [n, { n, dir: FIGURE_DIR, file, caption, page, width, height, kind }];
export const FIGURES = Object.fromEntries([
  figure(1, "fig-01-grip.jpg", "The grip of the fencing sabre.", 2, 666, 921),
  figure(2, "fig-02-basic-stance.jpg", "Basic stance.", 3, 592, 957),
  figure(3, "fig-03-openings-diagram.jpg", "The openings.", 4, 787, 980, "Drawing"),
  figure(4, "fig-04-short-swing-to-head-1st-movement.jpg", "Short swing to the head, 1st movement.", 6, 628, 943),
  figure(5, "fig-05-short-swing-to-side-1st-movement.jpg", "Short swing to the side, 1st movement.", 7, 620, 932),
  figure(6, "fig-06-short-swing-to-face-from-left-1st-movement.jpg", "Short swing to the face from the left, 1st movement.", 7, 637, 868),
  figure(7, "fig-07-tierce-position.jpg", "Tierce position.", 8, 597, 956),
  figure(8, "fig-08-seconde-position.jpg", "Seconde position.", 8, 589, 939),
  figure(9, "fig-09-prime-position.jpg", "Prime position.", 9, 609, 942),
  figure(10, "fig-10-quinte-position.jpg", "Quinte position.", 9, 583, 948),
  figure(11, "fig-11-quarte-position.jpg", "Quarte position.", 10, 591, 953),
  figure(12, "fig-12-low-tierce-position.jpg", "Low tierce position.", 10, 614, 966),
  figure(13, "fig-13-low-quarte-1-position.jpg", "Low quarte (1) position.", 10, 560, 941),
  figure(14, "fig-14-low-quarte-2-position.jpg", "Low quarte (2) position.", 10, 627, 957),
  figure(15, "fig-15-sixte-position.jpg", "Sixte position.", 11, 645, 971),
  figure(16, "fig-16-septime-position.jpg", "Septime position.", 11, 599, 959),
  figure(17, "fig-17-tierce-in-fencing-stance-side-view.jpg", "Tierce position, from the side.", 14, 1273, 826),
  figure(18, "fig-18-chest-cut-at-tierce-invitation.jpg", "Chest cut (left); tierce invitation (right).", 23, 1196, 768),
  figure(19, "fig-19-head-cut-at-seconde-invitation.jpg", "Seconde invitation (left); head cut (right).", 24, 1292, 876),
  figure(20, "fig-20-inner-face-cut-at-prime-invitation.jpg", "Inner-face cut (left); prime invitation (right).", 24, 1326, 900),
  figure(21, "fig-21-outer-face-cut-at-quarte-invitation.jpg", "Quarte invitation (left); outer-face cut (right).", 25, 1346, 888),
  figure(22, "fig-22-side-cut-at-quinte-invitation.jpg", "Quinte invitation (left); side cut (right).", 25, 1330, 858),
  figure(23, "fig-23-belly-cut-at-quinte-invitation.jpg", "Belly cut (left); quinte invitation (right).", 26, 1270, 818),
]);
const figures = (...numbers) => numbers.map((n) => FIGURES[n]);

// The photographs of the movements and the pair exercises, beside each in the practice library, by the scene's id.
export const SCENE_FIGURES = {
  "book-short-swings": figures(4, 5, 6),
  "book-direct-cuts-tierce": figures(18),
  "book-direct-cuts-seconde": figures(19),
  "book-direct-cuts-prime": figures(20),
  "book-direct-cuts-quarte": figures(21),
  "book-direct-cuts-quinte": figures(22, 23),
};

// What a section says is a list of blocks: a paragraph, as text, or one of
//   { title }       a heading inside the section
//   { list }        points, each [what, how]
//   { steps }       things done in order, numbered
//   { table }       { head, rows }, the first cell of each row its name
//   { commands }    the words of command, in the order they are given
//   { note }        what the book leaves open, or a word from this page and not from the book
//   { motions }     what is seen in motion beside the passage that comes after it, up to the next: base postures by pose, and
//                   scenes of the practice library by id, with a short `name` to pick each by where there are more than one
//
// A section has its number or numbers in the book (`sections`), its name in English and in Hungarian, the book's pages, its
// figures. A section with figures has one motion at most.
const posture = (pose) => ({ pose });
const movement = (id, name) => ({ scene: `book-${id}`, ...(name && { name }) });
const exercise = (invitation) => movement(`direct-cuts-${invitation}`, `At ${invitation}`);
const motions = (...targets) => ({ motions: targets });
const INVITATIONS = ["tierce", "seconde", "prime", "quarte", "quinte"];
const eachBind = (kind, binds = INVITATIONS) => binds.map((bind) => movement(`${kind}-${bind}`, `At ${bind}`));
const POSITIONS = ["tierce", "seconde", "prime", "quinte", "quarte", "lowTierce", "lowQuarte1", "lowQuarte2", "sixte", "septime"];

export const CHAPTERS = [
  {
    title: "The book",
    sections: [
      {
        id: "foreword",
        sections: [],
        title: "The book and its author",
        hungarian: "Előszó",
        pages: "VII–VIII",
        body: [
          "Kardvívás, “Sabre Fencing”, was written by Leszák Károly, a fencing master first class of the Royal Hungarian Honvéd, who taught at its Ludovika Academy. This is the second edition, printed in Budapest in 1906. The Minister of Defence adopted it as the textbook of the Academy and of the Honvéd cadet schools by a decree of 30 January 1906.",
          "Leszák wrote it from 15 years of experience. He drew on Arlow's work of the same name, A kardvívás, and Captain Székely László of the Honvéd helped to prepare it for the press.",
          { title: "What the foreword asks" },
          {
            list: [
              ["Why fence", "It is one of the noblest and most useful sports, and every educated man, the soldier above all, should learn it as well as he can. It strengthens the body and the mind alike. It builds courage and self-confidence, and a calm bearing in difficult moments."],
              ["Practice", "It cannot be learned from a book. Only exercises done with tireless diligence bring results."],
              ["Slowly first", "Learn and practise the elementary things slowly and exactly, and go on to the bout only little by little, as you progress."],
              ["Teaching", "A good fencer is not a good teacher at once. The book is there to help masters and officers teach with a purpose, and Chapter III uses the “master–pupil” method for it."],
              ["Large classes", "The master must keep the pupils interested. It is made easier for beginners by practising §§5–12 in the basic stance at first. Pupils of the military schools know the foot and body movements already."],
              ["The first lesson", "Someone who has never fenced gets the sabre in the hand at once: the grip, one or two swings, tierce position, and from it the fencing stance. After that, footwork and work with the sabre take turns all the time."],
              ["A plan", "Plan the whole course by the hours there are each week. The book's order need not be kept to the letter: give more weight to what the pupils find hard, and repeat it more often."],
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Introduction",
    sections: [
      {
        id: "aim",
        sections: [1, 2],
        title: "What sabre fencing is, and what it is for",
        hungarian: "A kardvívás fogalma; A kardvívás célja",
        pages: "1",
        body: [
          "Sabre fencing is the art of using the sabre knowingly and to good effect.",
          "It has two aims: to keep yourself unhurt when someone attacks you with a sabre, and to make the opponent unable to fight on. It is not skill of the body alone, nor knowledge alone, but the two joined completely, in an action that takes up body and mind.",
          "Practising it builds willpower, sharpens the eye for what happens, and makes decisions quicker. It also makes the body stronger and more skilful, and its bearing and movements light and easy.",
        ],
      },
      {
        id: "sabre",
        sections: [3],
        title: "The parts of the sabre",
        hungarian: "A vívókard alkotó részei",
        pages: "1",
        body: [
          "The fencing sabre has a hilt and a blade. The basket belongs to the hilt. The blade has three parts:",
          {
            list: [
              ["The strong", "The part nearest the basket. It is used only for parrying."],
              ["The middle", "Used for cutting and for parrying alike."],
              ["The weak, and the point", "The last part, for cutting and thrusting."],
            ],
          },
          "The back of the weak is called the back edge. A blade attack can be made with it.",
        ],
      },
      {
        id: "grip",
        sections: [4],
        title: "The grip",
        hungarian: "A vívókard fogása",
        pages: "1–2",
        body: [
          {
            list: [
              ["Index finger and thumb", "They hold the base of the grip firmly. The index finger closes round it on its right side until its first joint faces the thumb, and the thumb rests obliquely against the back of the grip."],
              ["Palm", "The front of the palm is set against the grip, so the hollow of the palm stays empty."],
              ["The other three fingers", "The middle, ring and little fingers join the index finger, hold the grip and press it firmly against the base of the palm."],
            ],
          },
          "The grip is right only if your force goes into these three points of it:",
          {
            steps: ["where the first joint of the index finger presses,", "where the first joint of the thumb rests,", "where the front of the palm rests."],
          },
          { note: "The book does not say whether the “first joint” is counted from the fingertip or from the hand. It describes a right-handed fencer all through these chapters." },
        ],
        figures: figures(1),
      },
    ],
  },
  {
    title: "Chapter I. In the basic stance",
    sections: [
      {
        id: "basic-stance",
        sections: [5],
        title: "The basic stance",
        hungarian: "Alapállás",
        pages: "3",
        body: [
          motions(posture("basicStance")),
          {
            list: [
              ["Feet", "The heels touch and the feet make an angle of 90°, the toe of the right foot pointing straight at the opponent."],
              ["Body", "Natural and upright, turned “half left”: the left shoulder back and the right hip drawn in a little."],
              ["Left hand", "On the left hip."],
              ["Sword arm", "Stretched out level, at shoulder height."],
              ["Sabre", "Held with the regular grip, the edge to the right and the point forward. It makes an obtuse angle with the arm."],
            ],
          },
          { note: "The book gives no angle for “half left”, only where the shoulder and the hip go." },
        ],
        figures: figures(2),
      },
      {
        id: "attitudes",
        sections: [6],
        title: "The six sabre attitudes",
        hungarian: "Kardhelyzetek",
        pages: "3–4",
        body: [
          motions(posture("basicStance")),
          "Start in the basic stance and turn the outstretched, level arm about its own axis. Which way the edge then faces gives six numbered attitudes.",
          {
            table: {
              head: ["Attitude", "The edge faces", "The blade", "On this page's hand slider"],
              rows: [
                ["1st", "up", "the angle with the arm stays obtuse, so the point goes a little down", "1st"],
                ["2nd", "right", "as in the basic stance", "2nd"],
                ["3rd", "down", "the point a little up", "3rd"],
                ["4th", "fully left", "level, the point a little to the right", "4th"],
                ["5th", "between down and left", "between the 3rd attitude and the 4th", "3/4"],
                ["6th", "between right and down", "between the 2nd attitude and the 3rd", "2/3"],
              ],
            },
          },
          { note: "An attitude is only how the arm and the blade are turned. Where the hand and the point are held is a sabre position, such as tierce (§11)." },
        ],
      },
      {
        id: "at-ease",
        sections: [7],
        title: "At ease",
        hungarian: "Pihenő állás",
        pages: "4",
        body: [
          motions(posture("atEase")),
          { commands: ["At ease!"] },
          "Lower the arm with the sabre until the point touches the ground in front of the right foot. The left hand and the right foot may leave their places, and you stand comfortably.",
        ],
      },
      {
        id: "fencing-line",
        sections: [8],
        title: "The fencing line",
        hungarian: "A vívóvonal",
        pages: "4",
        body: [
          "The fencing line is the space between the two opponents. At the side it ends at the straight line that joins their corresponding shoulders; it reaches up to the head and down to the ground.",
          "With the point of the sabre inside it, the point is in one of three lines:",
          {
            list: [
              ["The high line", "Above shoulder height."],
              ["The middle line", "At shoulder height."],
              ["The low line", "Below shoulder height."],
            ],
          },
          { note: "The book speaks of one straight line at the side. This page reads it as two, right shoulder to right shoulder and left to left, so that the fencing line is a corridor. “Outside the line” then means past its side, which is where the point goes in a parry (§12) and in an invitation (§19)." },
        ],
      },
      {
        id: "openings",
        sections: [9],
        title: "The openings",
        hungarian: "A rések",
        pages: "4",
        body: [
          "By the rules of chivalry, only what is above the opponent's hips may be attacked: the upper body, the arm, the hand and the head. These are the openings. They are marked off with the opponent's right arm as the reference.",
          {
            table: {
              head: ["Openings", "What is in them"],
              rows: [
                ["Outer upper", "head, outer face, outer upper arm and hand"],
                ["Outer lower", "side, lower arm and hand underneath"],
                ["Inner upper", "head, inner face, chest, arm and hand on the inside"],
                ["Inner lower", "chest and belly"],
              ],
            },
          },
          "The drawing shows the head and the upper body, with the outer openings on the left of the picture and the inner ones on the right. Its labels are in Hungarian:",
          {
            table: {
              head: ["On the drawing", "In English"],
              rows: [
                ["fej", "head"],
                ["külső arc", "outer face"],
                ["belső arc", "inner face"],
                ["mell", "chest"],
                ["oldal", "side"],
                ["has", "belly"],
                ["külső felső rések", "outer upper openings"],
                ["belső felső rések", "inner upper openings"],
                ["külső alsó rések", "outer lower openings"],
                ["belső alsó rések", "inner lower openings"],
              ],
            },
          },
          { note: "The chest is in both of the inner openings and the head in both of the upper ones, as the book has it." },
        ],
        figures: figures(3),
      },
      {
        id: "circular-swings",
        sections: [10],
        title: "Sabre swings: the circular swings",
        hungarian: "Kardlendítések: a) Körszerű lendítések",
        pages: "5–6",
        body: [
          motions(movement("inner-swings", "Inner swings"), movement("outer-swings", "Outer swings")),
          "The swings prepare you for cuts and parries. They strengthen the arm and make its movements surer, so the book wants them practised a great deal first.",
          {
            list: [
              ["The arm", "Guide the sabre by moving the forearm from the elbow and turning the upper arm from the shoulder. The wrist hardly moves."],
              ["The muscles", "Tense only those that hold the sabre firmly. The others come in more as the sabre goes forward, to speed it up and to stop it."],
              ["The way back", "As the sabre is taken back the elbow bends fully and the point goes behind the body for a moment, to be swung forward from there."],
            ],
          },
          "There are two kinds: circular swings, in a large arc, and short swings, also called coupé.",
          { title: "The six circular swings" },
          "All of them start from the basic stance. An inner swing passes in front of the body, an outer one goes out to the right.",
          {
            list: [
              ["Inner swing to the head", "First pass to the 1st attitude. The forearm lowers the point and swings the sabre round in a circle in front of the left hip, the chest and the face. It ends with the edge forward, the arm out and the basket level with the right shoulder, the sabre at an obtuse angle to the arm."],
              ["Outer swing to the head", "Bring the sabre into the 4th attitude. Bend the elbow and take it back, swinging the sabre to the right and back, then up in an arc and forward beside the right side of the face. It ends as the inner swing does. Arch the body to help it."],
              ["Inner swing to the side", "The forearm raises the point toward you and swings the sabre past the face, the left shoulder and the left hip, then forward and up in an arc. It ends with the arm out, the upper edge of the basket level with the shoulder, the edge slanting up to the right and the point level with the right hip."],
              ["Outer swing to the chest", "The forearm raises the sabre to the right temple and makes an acute angle with the upper arm, which stays level. From there it swings the sabre in an arc outward and forward toward the chest. It ends with the arm out at an obtuse angle to the sabre, outward, the basket level with the right shoulder and the edge slanting down to the left. Arch the body to help it."],
              ["Inner swing to the face from the left", "Like the swing to the side, but all of it at the height of the face and the left shoulder. It ends with the basket at chin height and the sabre level, the edge to the right."],
              ["Outer swing to the face from the right", "Like the swing to the chest, but the swing forward goes higher, to the face."],
            ],
          },
          { note: "The book has no pictures of the circular swings, and does not say more about how the body arches." },
        ],
      },
      {
        id: "short-swings",
        sections: [10],
        title: "Sabre swings: the short swings",
        hungarian: "Kardlendítések: b) Rövid lendítések",
        pages: "6–7",
        body: [
          motions(movement("short-swings")),
          "In a short swing the sabre goes back, and comes forward again along the same path.",
          {
            list: [
              ["To the head (Fig. 4)", "Start from the 3rd attitude. The elbow rises and the forearm bends back at an acute angle, toward the right of the chin. The sabre swings behind the back until its point has sunk to about the height of the middle of the left upper arm. Bring it back to where it began by the same path, faster and faster."],
              ["To the side (Fig. 5)", "Start from the 2nd attitude. Swing back so that the strong of the blade, directed toward the left hip, cuts obliquely across the middle of the upper body, and the elbow rises level with the shoulder. Then swing straight forward into the opponent's side, the edge facing obliquely up to the right."],
              ["To the face from the left (Fig. 6)", "Start from the 2nd attitude. Bend the forearm in, with the elbow, toward the left shoulder, until shoulder, elbow and blade lie in one level plane and the point goes backward. Then swing forward from the left to the face, the edge facing obliquely up to the right."],
            ],
          },
          { note: "The photographs show the first movement of each, the swing back." },
        ],
        figures: figures(4, 5, 6),
      },
      {
        id: "positions",
        sections: [11],
        title: "The starting sabre positions",
        hungarian: "Kiinduló kardállások",
        pages: "8–12",
        body: [
          motions(...POSITIONS.map(posture)),
          "The positions are taught first in the basic stance, and straight afterwards in the fencing stance (§13). Tierce, seconde, prime, quinte and quarte are taken from the basic stance.",
          {
            list: [
              ["I. Tierce", "Bend the elbow moderately and take the basket back a little, pressing the elbow down, so that the basket covers the hand and the forearm. The sabre is in the 6th attitude, the point at the height of the right eye and in the line."],
              ["II. Seconde", "The forearm brings the sabre back in a circle in front of the face and the chest and swings it on, forward and to the right, until the point is level with the right hip, in the low line, the blade obliquely to the right and up. The upper edge of the basket is level with the right shoulder, and the elbow moderately bent."],
              ["III. Prime", "A movement like that of seconde brings the sabre in front of the chest, but it swings forward and to the left: the point in the low line, level with the left knee, and the edge obliquely left and up. The elbow is moderately bent, and the upper edge of the basket at the height of the left shoulder."],
              ["IV. Quinte", "The same movement brings the sabre in front of the right side of the face, and from there it swings forward and up, until the basket is in front of the right temple and the point a little to the left of the left temple, and higher. The elbow is moderately bent."],
              ["V. Quarte", "Draw the basket sharply in front of the pit of the stomach, so that the blade comes into the 5th attitude. The elbow sinks to the hip, the forearm is level and points half left, and the point stands to the left, outside the line, level with the left eye."],
              ["VI. Low tierce", "Bend and lower the arm until the elbow rests on the right hip. The forearm slopes a little down, the lower edge of the basket is below the hip and the edge is turned outward. The point is level with the right temple, outside the line."],
              ["VII. Low quarte (1)", "It protects the belly. The elbow is pressed to the hip and the forearm goes to the left, backward, and down, the edge to the left and down. The point is outside the line, at eye height."],
              ["VII. Low quarte (2)", "It protects against low thrusts. Jerk the bent arm down as if giving a blow, until the strong of the blade is below the hip, the sabre level, its point fully to the left and its edge down: quinte turned over."],
              ["VIII. Sixte", "It comes from tierce. Raise the elbow toward the left shoulder, so that the forearm stands upright and the hand comes toward the left eye. The point rises backward in an arc and sinks to the right until the sabre is almost level, the edge up."],
              ["Septime", "A yielding parry, begun exactly as sixte. To protect the outer upper openings as well, carry the blade on from sixte almost straight down, holding the hand to the right of the right temple, at head height."],
            ],
          },
          "Low tierce, the two low quartes, sixte and septime are auxiliary parries. They are used only in school fencing, and later in free fencing.",
          { note: "Two places in the print are doubtful. For quinte it says that the inner face is not to be covered, which goes against what the position is for, and is probably a slip. For seconde it does not say whether it is the blade or its edge that goes “to the right and up”." },
        ],
        figures: figures(7, 8, 9, 10, 11, 12, 13, 14, 15, 16),
      },
      {
        id: "parry-swings",
        sections: [12],
        title: "Parry swings",
        hungarian: "Hárítási lendítések",
        pages: "12–13",
        body: [
          motions(...POSITIONS.map(posture)),
          "These prepare for the parries and for guiding the sabre correctly. They too are practised without footwork at first. The movements are like those that take you into the positions (§11), but you start from one of the positions or from an invitation (§19), and the point goes further out of the line. That is what lets the sabre ward off a cut or a thrust.",
          {
            table: {
              head: ["After the parry swing into", "this is protected"],
              rows: [
                ["tierce", "the outer upper openings"],
                ["seconde", "the outer lower openings"],
                ["prime", "the inner lower openings"],
                ["quinte", "the head"],
                ["quarte", "the inner upper openings"],
                ["low tierce", "the outer lower openings"],
                ["low quarte (1)", "the belly"],
                ["low quarte (2)", "against a low thrust"],
                ["sixte", "the head"],
                ["septime", "the outer upper openings"],
              ],
            },
          },
          motions(...INVITATIONS.map((from) => movement(`parry-swings-${from}`, `From ${from}`))),
          { title: "A) Simple parry swings" },
          "From each of the first five positions there are four, one into each of the others and back along the same path. From tierce: into seconde and back, into prime and back, into quarte and back, into quinte and back. With the same from seconde, prime, quarte and quinte, that makes 5 × 4 = 20.",
          { commands: ["Basic stance!", "Tierce – one!", "Seconde – one!", "Quinte – one!", "Basic stance!", "At ease!"] },
          motions(movement("counter-parry-swings")),
          { title: "B) Counter-parry swings" },
          "Starting from an invitation, the sabre goes round in a circular arc and comes back into the same invitation.",
          {
            table: {
              head: ["From", "The arc goes"],
              rows: [
                ["tierce", "outward and downward"],
                ["seconde", "up and inward"],
                ["prime", "up and outward"],
                ["quarte", "down and outward"],
                ["quinte", "down, and it starts toward yourself"],
              ],
            },
          },
          { commands: ["Counter-tierce – one!", "Counter-seconde – one!", "Counter-prime – one!", "Counter-quarte – one!", "Counter-quinte – one!"] },
          motions(movement("half-counter-parry-swings")),
          { title: "C) Half-counter-parry swings" },
          "Make half of the counter-parry movement, and from there go by the shortest way into another position. The command names the position you end in.",
          {
            table: {
              head: ["From", "Into"],
              rows: [
                ["tierce", "quinte"],
                ["tierce", "prime"],
                ["quarte", "seconde"],
                ["seconde", "quarte"],
              ],
            },
          },
          { commands: ["Half-counter-quinte – one!", "Half-counter-prime – one!", "Half-counter-seconde – one!", "Half-counter-quarte – one!"] },
          { note: "The book explains the counter-parry more fully in §33, which is not translated yet." },
        ],
      },
    ],
  },
  {
    title: "Chapter II. In the fencing stance",
    sections: [
      {
        id: "fencing-stance",
        sections: [13],
        title: "The fencing stance",
        hungarian: "Vívóállás",
        pages: "14",
        body: [
          motions(posture("tierce")),
          { commands: ["Fencing stance!"] },
          {
            steps: [
              "From the basic stance, bend the legs until the knees are above the toes.",
              "Place the right foot about two foot-lengths straight forward, and set it down with a light stamp of the heel.",
              "The sabre comes into tierce position.",
            ],
          },
          "The weight is spread over both legs. The left knee is above the left toe, and the right lower leg stands upright.",
          "If another position is wanted in the fencing stance, it is always ordered separately, for example “Seconde” “Position!”.",
        ],
        figures: figures(17),
      },
      {
        id: "footwork",
        sections: [14],
        title: "Foot and body movements",
        hungarian: "Láb- és testmozdulatok",
        pages: "14–16",
        body: [
          motions(movement("steps", "Steps"), movement("lunges", "Lunges"), movement("jumps", "Jumps")),
          "These take you forward or back in the fencing line, and sideways if need be. They develop the legs and the upper body, make a beginner's stance firmer and the movements rounder, and teach you to be master of your own body. They must not disturb what the sabre and the arm have to do. All of them start from the fencing stance.",
          {
            list: [
              ["1. Step forward: “Forward – one!”", "To come closer. Raise the toe of the right foot and swing the lower leg forward without raising the knee, so that the foot goes forward by a foot-length just above the ground and steps on the heel. The left foot follows, and the weight of the upper body with it. The upper body keeps its position."],
              ["2. Step back: “Back – one!”", "To get away. Place the left foot a foot-length back, just above the ground, and the weight of the body with it. Then, as if gripping with the left foot, bring the right foot back quickly and stamp down on the whole sole. The upper body keeps its position."],
              ["3. Lunge: “Lunge – one!”", "To reach the opponent by the shortest way and by surprise. Stretch the right arm out quickly and bend the upper body forward from the hip. Then swing the right leg forward at the knee, just above the ground, while the left leg stretches, and set it down about a step ahead, heel first. The lunge is right if the right thigh and lower leg make a right angle, the upper body is roughly in line with the stretched left leg, and the left sole is flat on the ground."],
              ["4. Recovery from the lunge: “Position!”", "To withdraw after your attack and be ready again. Draw the left leg in and push off with the right, take the upper body back, and quickly set the right foot where it stands in the fencing stance. The body must not rise above its height in that stance."],
              ["5. Lunge back: “Lunge back – one!”", "To stop an attack while it is being made, for example with a stop thrust (the book adds “passatto sotto”). Lunge by stretching the left leg backward; as you begin, all the weight is on the right leg. On “Position!” the left foot stays where it is and you come into the fencing stance as after the ordinary lunge."],
              ["6. Jump forward: “Jump forward – one!”", "Used in blade attacks. It gives the blow more force, and may disconcert the opponent. Lift the right foot for an instant with the weight on the left, and push off with the left for a jump of about a step. The heel of the right foot lands first, then the left foot."],
              ["7. Jump back: “Jump back – one!”", "The quickest way out of any attack. Bend the knees more deeply and throw yourself up and well back with both feet at once, swinging the right lower leg toward the thigh for more thrust. You must land in the fencing stance."],
              ["8. Double lunge: “Double lunge – one!”", "To gain ground again when the opponent has gone back from your first attack (radoppió). Lunge, bring the left foot closer to the right and settle into the fencing stance, and lunge again."],
            ],
          },
          motions(movement("footwork-combined", "With the lunge"), movement("knees-and-lean", "Knees and leaning")),
          { title: "Combined" },
          "Once the simple movements are mastered they are practised together, on these commands. “Position!” follows each of the first four.",
          {
            table: {
              head: ["No.", "Command", "Its Italian name"],
              rows: [
                ["9", "“Forward and lunge – one!”", "patinando"],
                ["10", "“Back and lunge – one!”", ""],
                ["11", "“Back and lunge back – one!”", ""],
                ["12", "“Jump forward and lunge – one!”", "ballestra"],
                ["13", "“Bend the knees deeply!”", ""],
                ["14", "“In the lunge, lean backward and forward!”", ""],
              ],
            },
          },
          "The last two happen in fencing, so they can be practised too, but the others matter most.",
          { note: "The Italian words are spelt as the book prints them. It measures in foot-lengths and steps, and gives no other figures." },
        ],
      },
      {
        id: "air-cuts",
        sections: [15],
        title: "Air cuts",
        hungarian: "Levegővágások",
        pages: "16–18",
        body: [
          motions(...INVITATIONS.flatMap((from) => ["circular", "short"].map((swing) => movement(`air-cuts-${from}-${swing}`, `${from[0].toUpperCase()}${from.slice(1)}, ${swing}`)))),
          "Air cuts are the swings of §10, made with a lunge from any position at the openings of an imaginary opponent. “Outer” and “inner” in the name of a cut mean that opponent's. They are exercises before the real cuts, with larger movements.",
          "The book lists 40 of them. In this table “inner” and “outer” are circular swings, the inner and the outer one, and “short” is the short swing.",
          {
            table: {
              head: ["Cut", "From tierce", "From seconde", "From prime", "From quarte", "From quinte"],
              rows: [
                ["head", "inner, short", "inner", "inner", "short", "inner"],
                ["side", "inner, short", "inner, short", "inner, short", "inner", "inner, short"],
                ["outer face", "inner, short", "inner, short", "inner, short", "inner, short", "inner, short"],
                ["inner face", "outer", "outer", "outer", "short", "outer"],
                ["chest", "outer", "outer", "outer", "short", "outer"],
                ["belly", "outer", "outer", "outer", "short", "outer"],
              ],
            },
          },
          { title: "The commands" },
          { commands: ["Tierce position!", "With outer swing, head cut – one!", "Position!", "With short swing, outer-face cut – one!", "Position!", "Forward and with short swing, head cut – one!", "Position!", "Basic stance!", "At ease!"] },
          { commands: ["Seconde position!", "With inner swing, head cut – one!", "Seconde position!", "Forward and with short swing, outer-face cut – one!", "Seconde position!"] },
          { commands: ["Prime position!", "With inner swing, side cut – one!", "Prime position!", "Forward, with outer swing, chest cut – one!", "Prime position!"] },
          { commands: ["Quarte position!", "With inner swing, outer-face cut – one!", "Quarte position!", "Forward, with short swing, inner-face cut – one!", "Quarte position!"] },
          { commands: ["Quinte position!", "With inner swing, side cut – one!", "Quinte position!", "Forward, with short swing, outer-face cut – one!", "Quinte position!"] },
          { note: "From tierce the book's list gives the head cut the inner swing, while its example commands the outer one. §10 has both." },
        ],
      },
      {
        id: "parry-swings-and-cuts",
        sections: [16],
        title: "Parry swings with air cuts",
        hungarian: "Hárítási lendítések levegővágásokkal összekötve",
        pages: "18–19",
        body: [
          "A parry swing (§12), and after it an air cut (§15).",
          motions(movement("parry-cuts-seconde", "Seconde and each cut"), movement("parry-cuts-simple", "From each position")),
          { title: "A) Simple parry swings" },
          {
            table: {
              head: ["From position", "first a parry swing into", "and after it a cut at the"],
              rows: [
                ["tierce", "seconde", "head"],
                ["seconde", "prime", "side"],
                ["prime", "quarte", "chest"],
                ["quarte", "quinte", "belly"],
                ["quinte", "tierce", "outer face"],
              ],
            },
          },
          { commands: ["Tierce position!", "Seconde and head cut – one!", "Position!", "Seconde and side cut – one!", "Position!", "Seconde and chest cut – one!", "Position!", "Seconde and belly cut – one!", "Position!", "Seconde and outer-face cut – one!", "Position!", "Seconde and inner-face cut – one!", "Position!"] },
          "The kind of swing need not be commanded here, and “Position!” can only mean tierce position.",
          motions(movement("parry-cuts-counter-1", "Tierce, seconde, prime"), movement("parry-cuts-counter-2", "Quarte, quinte, tierce")),
          { title: "B) Counter-parry swings" },
          {
            table: {
              head: ["From the invitation", "first the parry swing", "and after it a cut at the"],
              rows: [
                ["tierce", "counter-tierce", "head"],
                ["seconde", "counter-seconde", "side"],
                ["prime", "counter-prime", "chest"],
                ["quarte", "counter-quarte", "belly"],
                ["quinte", "counter-quinte", "outer face"],
                ["", "", "inner face"],
              ],
            },
          },
          "The examples are made up in the same way as under A).",
          motions(movement("parry-cuts-half-counter")),
          { title: "C) Half-counter-parry swings" },
          {
            table: {
              head: ["From the invitation", "first the swing"],
              rows: [
                ["tierce", "half-counter-quinte"],
                ["tierce", "half-counter-prime"],
                ["seconde", "half-counter-quarte"],
                ["quarte", "half-counter-seconde"],
              ],
            },
          },
          "After it comes a cut at the head, side, chest, belly, outer face or inner face.",
          motions(movement("parry-cuts-with-a-step")),
          { title: "All three together" },
          { commands: ["Tierce position!", "Back, seconde and head cut – one!", "Quinte position!", "Counter-quinte and side cut – one!", "Seconde position!", "Half-counter-quarte, back and head cut – one!", "Tierce position!", "Basic stance!", "At ease!"] },
          { note: "The book prints the columns of A) and B) apart and does not say how they go together. The example goes through the cuts one after another with the same parry swing, so this page reads each column as a list to choose from, not each row as one exercise." },
        ],
      },
    ],
  },
  {
    title: "Chapter III. School fencing in pairs",
    sections: [
      {
        id: "master-and-pupil",
        sections: [],
        title: "Master and pupil",
        hungarian: "Mester-tanítvány",
        pages: "20",
        body: [
          motions(...INVITATIONS.map(exercise)),
          "In school fencing the pupils used to be paired off and set facing each other, both in the fencing stance, to practise what they had been shown. Leszák finds the “master–pupil” method more correct, and says why.",
          {
            list: [
              ["The old way", "Nobody can stand for an hour in one place with bent knees and a taut bearing. Nor can such a fencer correct the opponent's faults: trying to spoils their own stance, without any real rest. Both get used to a bad posture."],
              ["Master and pupil", "One of the two acts as the master, and stands comfortably, with the knees straight. The master sees the pupil's faults more easily, and learns to teach."],
              ["What it is good for", "Pupils can teach each other in their free time without a master, above all with a good fencing book that has examples. Those who later have to instruct troops will do it better."],
            ],
          },
          { note: "In the book's photographs of this chapter the master's knees are at least a little bent all the same. On the stage the master, B, stands in the fencing stance." },
        ],
      },
      {
        id: "distance",
        sections: [17],
        title: "Fencing distance",
        hungarian: "Vívótávolság",
        pages: "20–21",
        body: [
          "The distance is measured between the toes of the right feet of two opponents who face each other in the fencing stance.",
          {
            list: [
              ["Middle distance", "One fencer can thrust or cut the other from the lunge."],
              ["Long distance", "It takes a step forward and a lunge."],
              ["Short distance", "They reach each other without a lunge."],
              ["Closed distance", "They are so close that their baskets touch."],
              ["Outside fencing distance", "They stand further apart than the long distance."],
            ],
          },
          "For school fencing the pupils stand at long and middle distance. Parries and ripostes are done at short distance. Free fencing starts from long distance.",
          { note: "The distance is what a fencer can reach; the book gives no measures. The pair exercises in this section's practice library are at middle distance." },
        ],
      },
      {
        id: "salute",
        sections: [18],
        title: "The salute",
        hungarian: "Tisztelgés",
        pages: "21",
        body: [
          motions(movement("salute", "The salute"), movement("salute-no-guest", "Without a guest")),
          "Before school fencing begins, the pupil salutes:",
          {
            steps: [
              "From “Position”, bring the sabre into the 4th attitude.",
              "Bend the forearm back toward the right shoulder and take the sabre back past the upright, while the elbow rises.",
              "Take the sabre back into the 4th attitude.",
              "With the arm stretched out, swing the sabre level to the left.",
              "There turn it into the 2nd attitude, and swing it all the way out to the right.",
              "Finish with the inner swing, and arrive in seconde position.",
            ],
          },
          "As the sabre swings to the left and to the right, the upper body and the eyes turn with it. If there is no guest, leave out steps 4 and 5.",
          { note: "“Position” is most likely tierce, which is what the command means in §20. The book does not say how the feet stand, nor which of the inner swings ends the salute." },
        ],
      },
      {
        id: "invitations",
        sections: [19],
        title: "Invitations",
        hungarian: "Meghívások (invito)",
        pages: "21",
        body: [
          motions(...INVITATIONS.map(exercise)),
          "In an invitation the sabre is held as in one of the sabre positions, but with the point outside the line. That gives the opponent a chance to attack, and you give it on purpose.",
          "The invitations have the names of the positions: tierce, seconde, prime, quarte and quinte invitation.",
        ],
      },
      {
        id: "thrusts",
        sections: [20],
        title: "Thrusts, and the simple thrust",
        hungarian: "Szúrások; a) Egyszerű szúrás",
        pages: "21–22",
        body: [
          "There are four kinds:",
          {
            list: [
              ["a) Simple thrust", "Below."],
              ["b) Disengage thrust (cavazione)", "See §23."],
              ["c) Bound thrust", "In §28, not translated yet."],
              ["d) Evading thrust (cavazione in's tempó)", "In §50, not translated yet."],
            ],
          },
          motions(...eachBind("simple-thrust"), movement("simple-thrust-commands", "With a step")),
          { title: "The simple thrust" },
          "It can be practised against every invitation and from any sabre position. It has three movements:",
          {
            steps: [
              "Bring the sabre into the 2nd attitude and, with the arm stretched out, into the line. The point is directed between the opponent's armpit and hip, and the fist is at shoulder height.",
              "Lean the upper body forward, bringing the weight with it, as far as you can keep your balance.",
              "Make the lunge.",
            ],
          },
          "In school fencing the thrust must be practised most thoroughly. Nothing else gets beginners used to a long lunge, and it is the first school in guiding the sabre. Once it goes well on the spot, join it to a step “Forward” and “Back”.",
          {
            table: {
              head: ["The master gives", "The pupil, from any position"],
              rows: [
                ["tierce invitation", "thrust inside"],
                ["seconde invitation", "thrust above"],
                ["prime invitation", "thrust below"],
                ["quarte invitation", "thrust outside"],
                ["quinte invitation", "thrust below"],
              ],
            },
          },
          {
            table: {
              head: ["Command", "and after it"],
              rows: [
                ["“Forward and thrust!”", "“Position!”"],
                ["“Forward and thrust!”", "“Quinte position!”"],
                ["“Back and thrust!”", "“Prime position!”"],
                ["“Seconde, back and thrust!”", "“Tierce position!”"],
                ["“Quinte, forward and thrust!”", "“Position!”"],
              ],
            },
          },
          "“Position!” always means tierce position.",
          { note: "The book does not say what “inside”, “above”, “below” and “outside” are measured from. Most likely it is the side of the opponent's arm on which the thrust arrives." },
        ],
      },
      {
        id: "cuts",
        sections: [21],
        title: "Cuts, and the direct cut",
        hungarian: "Vágások; A közvetlen vágás",
        pages: "22–26",
        body: [
          "There are five kinds:",
          {
            list: [
              ["a) Direct cut", "Below."],
              ["b) Disengage cut", "See §24."],
              ["c) Swung cut", "See §25."],
              ["d) Angle cut (coupé)", "See §26."],
              ["e) Evading cut (cavazione in's tempo)", "In §50, not translated yet."],
            ],
          },
          motions(...INVITATIONS.map(exercise)),
          { title: "The direct cut" },
          "It can start from any sabre position and be made at any invitation, with a circular swing or by the short way.",
          "The short way is the “straight cut”. Bend the arm slightly and bring the point only a little out of the line, in a very small arc, and go straight into the opponent's opening.",
          {
            table: {
              head: ["The master gives", "The pupil, from any position: a cut at the"],
              rows: [
                ["tierce invitation", "side · head · inner face · chest (Fig. 18) · belly"],
                ["seconde invitation", "arm (above) · outer face · head (Fig. 19) · chest"],
                ["prime invitation", "side · arm (below) · outer face · inner face (Fig. 20)"],
                ["quarte invitation", "arm · outer face (Fig. 21) · head"],
                ["quinte invitation", "side (Fig. 22) · belly (Fig. 23) · chest · inner face"],
              ],
            },
          },
          "These can also be joined to a step “Forward”:",
          {
            table: {
              head: ["Command", "and after it"],
              rows: [
                ["“Forward and belly cut – one!”", "“Position!”"],
                ["“Forward and head cut – one!”", "“Quinte position!”"],
                ["“Forward and side cut – one!”", "“Prime position!”"],
              ],
            },
          },
          { commands: ["Basic stance – at ease!"] },
        ],
        figures: figures(18, 19, 20, 21, 22, 23),
      },
      {
        id: "bind",
        sections: [22],
        title: "The bind",
        hungarian: "A kötés",
        pages: "26–27",
        body: [
          motions(movement("binds-own", "Your own bind"), movement("binds-opponent", "The opponent's bind")),
          "In a bind you push the opponent's sabre, held in the line, out of the line with your own, and your sabre comes into an invitation. That opens some part of the opponent to you. As far as possible, press with the strong of your blade on the weak of the opponent's.",
          "An invitation is made without touching the other blade; a bind is made in contact with it.",
          {
            list: [
              ["Your own bind", "You make it, as above."],
              ["The opponent's bind", "The opponent makes it: the strong of the opponent's sabre works on the weak of yours, and pushes it out of the line."],
            ],
          },
          "The arm and the sabre can take different ways to it, which give five binds: the simple bind, the counter-bind, the half-counter-bind, the disengage bind and the return bind.",
          { note: "§27 describes the five, and is not translated yet. The English names of the last two are provisional until then." },
        ],
      },
      {
        id: "disengage-thrust",
        sections: [23],
        title: "Disengage thrust",
        hungarian: "Váltószúrás (cavazione)",
        pages: "27",
        body: [
          motions(...eachBind("disengage-thrust"), movement("disengage-thrust-forward", "With a step forward")),
          "It can be made only from the opponent's bind. The point passes in a spiral to the other side of the opponent's arm while your own arm stretches forward, and you thrust into the opening that is uncovered.",
          "Joined to a step “Forward”, the sabre does not leave the opponent's as you step. Lower your point and push it forward first, without pushing the opponent's sabre out of its place, and only then make the spiral and thrust with a lunge.",
          {
            table: {
              head: ["The master makes", "The pupil"],
              rows: [
                ["tierce bind", "disengage thrust – inside"],
                ["seconde bind", "disengage thrust – above"],
                ["prime bind", "disengage thrust – below"],
                ["quarte bind", "disengage thrust – outside"],
                ["quinte bind", "disengage thrust – below"],
              ],
            },
          },
        ],
      },
      {
        id: "disengage-cut",
        sections: [24],
        title: "Disengage cut",
        hungarian: "Váltóvágás",
        pages: "27–28",
        body: [
          motions(...eachBind("disengage-cuts")),
          "This too can be made only from the opponent's bind. Go round the opponent's basket with a movement like that of the disengage thrust, and cut in on the opposite side of the blade.",
          {
            table: {
              head: ["The master makes", "The pupil: a cut at the"],
              rows: [
                ["tierce bind", "arm (inside) · outer face · arm (below) · side"],
                ["seconde bind", "arm (above) · outer face · head"],
                ["prime bind", "arm (below) · side"],
                ["quarte bind", "arm (outside) · outer face"],
                ["quinte bind", "arm (below) · side"],
              ],
            },
          },
          { note: "The outer face at the tierce bind is doubtful: tierce protects it (§12), and at tierce the book lists the inner face elsewhere (§§21, 25). It may be a misprint, but it stands in §26 too." },
        ],
      },
      {
        id: "swung-cut",
        sections: [25],
        title: "Swung cut",
        hungarian: "Lendített vágás",
        pages: "28",
        body: [
          motions(...eachBind("swung-cuts")),
          "It is like the direct cut made with a circular swing, but it starts from the opponent's bind. It differs from the disengage cut only in its larger arc.",
          {
            table: {
              head: ["The master makes", "The pupil, with a swing: a cut at the"],
              rows: [
                ["tierce bind", "inner face · chest · belly · side"],
                ["seconde bind", "head · inner face · chest"],
                ["prime bind", "side · outer face · arm"],
                ["quarte bind", "outer face"],
                ["quinte bind", "side · inner face · chest · belly"],
              ],
            },
          },
          { note: "The print marks every cut “with a swing” but the one at the quarte bind, which is probably an oversight." },
        ],
      },
      {
        id: "angle-cut",
        sections: [26],
        title: "Angle cut, or coupé",
        hungarian: "Szögvágás (kupé)",
        pages: "29",
        body: [
          motions(...eachBind("angle-cuts", ["tierce", "quarte", "seconde", "prime"])),
          "Also from the opponent's bind. Lift the sabre across, above or below the opponent's blade, at an acute angle, and strike down on the opposite side of the opponent's basket. It is the same as the cut with a short swing (§10), except that it starts from a bind.",
          {
            table: {
              head: ["The master makes", "The pupil, coupé"],
              rows: [
                ["1. tierce bind", "a cut at the head · outer face · arm (inside)"],
                ["2. quarte bind", "a cut at the head · inner face · outer face · arm (above)"],
                ["3. seconde bind", "side cut · thrust below"],
                ["4. prime bind", "a cut at the belly · chest"],
              ],
            },
          },
          "In teaching the command is “coupé”, which is a better word to command with than “angle cut”.",
          { note: "Some of these go to an opening that the position should protect (§12): the outer face at the tierce bind, the inner face at the quarte bind, the side at the seconde bind and the belly at the prime bind. The book gives no reason, and no example for the quinte bind." },
        ],
      },
    ],
  },
];

/** Every section of the book the page has, in the book's order. */
export const BOOK_SECTIONS = CHAPTERS.flatMap(({ sections }) => sections);

/**
 * A section's number as the book has it, such as "§9" or "§§1–2", or "" for one the book does not number. In a book that has
 * lessons for sections, its `unit`, the number is bare, "9" or "1–2", which is what a list has room for.
 */
export function sectionNumber({ sections, unit }) {
  if (sections.length === 0) return "";
  const numbers = sections.length === 1 ? `${sections[0]}` : `${sections[0]}–${sections.at(-1)}`;
  return unit ? numbers : `${sections.length === 1 ? "§" : "§§"}${numbers}`;
}

/** Where in the book a section is, such as "§4, book pp. 1–2" or "Lessons 2–3, book p. 8". */
export function sectionPlace(section) {
  const { sections, unit } = section;
  const number = unit && sections.length ? `${unit}${sections.length > 1 ? "s" : ""} ${sectionNumber(section)}` : sectionNumber(section);
  return `${number ? `${number}, book` : "Book"} ${section.pages.includes("–") ? "pp." : "p."} ${section.pages}`;
}
