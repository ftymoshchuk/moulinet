// What changed from one book of the Book knowledge tab to another, one thing at a time: from Arlow's book to Leszák's a stance, a
// position, a swing or a foot movement, and from Leszák's book of 1906 to the lessons of 1913 what a class is taught, and how.
//
// A topic says in a few words what changed, then has what each of its books teaches side by side, `sides`, by the book's
// section (BOOKS in books.js), and then the points, `rows`. A side has
//   at       the parts of the book it is from, by their ids in its chapters, the one to read first
//   motions  what is seen in motion, as in the chapters (book.js): a posture by its `pose`, or a scene of the practice library
//            by its id, with a `name` to pick it by. `part` is [first, last], the steps of the scene to show, where the scene
//            shows more than the topic is about
//   figures  the book's figures, by their numbers
// A row is one point: { what, both } where the books teach the same, { what, arlow, leszak } or whatever two books the topic is
// of where they do not, and that with `gap` where one of them says nothing of it, which is no change. The words are this
// page's own, from the translations in sources/, so what a book is said not to say is what it does not say in the chapters
// that are translated.

const posture = (pose, name) => ({ pose, ...(name && { name }) });
const scene = (id, name, part) => ({ scene: id, name, ...(part && { part }) });
const same = (what, both) => ({ what, both });
const changed = (what, arlow, leszak) => ({ what, arlow, leszak });
const inOne = (what, arlow, leszak) => ({ what, arlow, leszak, gap: true });
// The same two for the topics of Leszák's book of 1906 and the lessons of 1913.
const later = (what, leszak, lessons) => ({ what, leszak, lessons });
const laterInOne = (what, leszak, lessons) => ({ what, leszak, lessons, gap: true });

export const COMPARISONS = [
  {
    title: "Holding the sabre",
    topics: [
      {
        id: "grip",
        title: "The grip",
        summary: "Arlow holds the sabre with the fingers only and guides it by where its weight lies. Leszák says how each finger lies, and names three points that all the force has to go into. Both put the thumb on the back of the grip, and neither closes the palm round it.",
        sides: {
          arlow: { at: ["grip"], figures: [3, 4] },
          leszak: { at: ["grip"], figures: [1] },
        },
        rows: [
          same("The palm", "It does not close round the grip."),
          changed("The thumb", "Propped on the back of the grip, not laid on completely, and never to slip off it.", "Rests obliquely against the back of the grip, facing the first joint of the index finger."),
          changed("The other fingers", "The fingers alone hold the sabre; how each one lies is not said.", "The index finger closes round the base of the grip. The other three press it against the base of the palm."),
          changed("What carries it", "The ball of the hand: the grip lies on it, almost wedged in between it and the thumb, and the cuts have their support there.", "Three points: the first joint of the index finger, the first joint of the thumb, and the front of the palm."),
          changed("Where to hold it", "As near the centre of gravity as possible, so that the weight is felt less.", "At the base of the grip."),
          inOne("The sabre itself", "The Italian one is preferred for schooling, with its straighter blade, thinner grip and wider guard plate. The Hungarian one is for back-edge cuts.", "One fencing sabre, and no kinds of it."),
        ],
      },
      {
        id: "hand-positions",
        title: "The hand positions",
        summary: "It is the same idea with the same first four numbers, by which way the edge faces. Arlow then names the halves between them as fractions; Leszák gives two of them numbers of their own, the 5th and the 6th, and leaves out the other two.",
        sides: {
          arlow: { at: ["lines-and-hand"], motions: [posture("highLine")], figures: [3, 4] },
          leszak: { at: ["attitudes"], motions: [posture("basicStance")] },
        },
        rows: [
          same("The first", "The edge faces up."),
          same("The second", "The edge faces right."),
          same("The third", "The edge faces down."),
          same("The fourth", "The edge faces left."),
          changed("Between right and down", "The 2/3.", "The 6th attitude."),
          changed("Between down and left", "The 3/4.", "The 5th attitude."),
          changed("The other two halves", "The 1/2, right and up, and the 4/1, left and up. The seconde guard and the prime invitation need them.", "No number. Where the edge slants up, as in prime, the book says so in words."),
          changed("What they are called", "Hand positions.", "Sabre attitudes."),
        ],
      },
    ],
  },
  {
    title: "Stances",
    topics: [
      {
        id: "standing",
        title: "The first stance: the first position and the basic stance",
        summary: "The feet and the body are the same almost word for word. The arms are not: Arlow's fencer stands ready to salute, the sabre down and the mask in the left hand, and Leszák's stands ready to swing, the arm already out and the left hand on the hip.",
        sides: {
          arlow: { at: ["first-position"], motions: [posture("firstPosition")], figures: [5] },
          leszak: { at: ["basic-stance"], motions: [posture("basicStance")], figures: [2] },
        },
        rows: [
          same("The feet", "The heels touch and the feet are at 90°, the right one pointing straight at the opponent."),
          same("The body", "Naturally upright and half turned: the left shoulder back, the right hip drawn in a little."),
          changed("The sword arm", "Stretched out downward, in front of the right thigh.", "Stretched out level, at the height of the shoulder."),
          changed("The sabre", "The point straight in front of the right foot, a span from the ground.", "The point forward, the blade at an obtuse angle to the arm."),
          same("The edge", "To the right."),
          changed("The left hand", "Holds the mask, at the left side of the chest.", "On the left hip."),
          changed("What it is for", "The salute, and going into the fencing stance.", "Learning everything the sabre does: the attitudes, the swings and the positions, before the fencing stance comes at all."),
        ],
      },
      {
        id: "fencing-stance",
        title: "The fencing stance",
        summary: "The legs did not change. Arlow has two guards to stand in, tierce and seconde, and builds the defence on the second; Leszák has one, in tierce, and any other position has to be ordered.",
        sides: {
          arlow: { at: ["fencing-stance"], motions: [posture("tierceGuard"), posture("secondeGuard"), scene("arlow-fencing-stance", "Taking the stance", [0, 4])], figures: [8, 10] },
          leszak: { at: ["fencing-stance"], motions: [posture("tierce")], figures: [17] },
        },
        rows: [
          same("The knees", "Bent until they are over the toes."),
          same("The right foot", "Two foot-lengths straight forward, put down with a light stamp of the heel."),
          changed("Where it is taken from", "The first position, in two counts: the sabre into the high line, then the legs.", "The basic stance, on one command. The sabre comes into tierce."),
          changed("The guards", "Two: tierce, for attack and defence alike, and seconde, for the weight on defence.", "One, in tierce position."),
          changed("The arm in tierce", "The forearm level, the edge right and down.", "The elbow moderately bent and pressed down, the basket drawn back so that it covers the hand and the forearm; the edge right and down."),
          changed("The point in tierce", "Directed at the opponent's right eye.", "At the height of the right eye, in the line."),
          changed("The stamp", "It has a name, the signal (appell), and a purpose: the stance is right, and the opponent knows that you are ready.", "Only that it is light, and made with the heel."),
          inOne("The weight", "Not said for the stance.", "Spread over both legs."),
        ],
      },
      {
        id: "line-and-distance",
        title: "The fencing line and the distance",
        summary: "Here the same words mean different things. Arlow's fencing line is a line on the floor to step along, and Leszák's is the space between the two bodies, which a point is in or out of. And Arlow measures the distance by the sabres, Leszák by what can be reached.",
        sides: {
          arlow: { at: ["distance", "first-position", "lines-and-hand"] },
          leszak: { at: ["distance", "fencing-line"] },
        },
        rows: [
          changed("The fencing line", "The straight line that joins the toes of the opponents' right feet.", "The space between the opponents, up to the head and out to the line that joins their shoulders."),
          changed("The lines for the point", "Two: high, with the arm level, and low, with the arm slanting down to the hip.", "Three: high, middle and low, above, at and below the height of the shoulder."),
          changed("How it is measured", "With both sabres in the high line, the points just touch in the first position. In the fencing stance the blades then cross in the upper third.", "Between the toes of the right feet, by what you can reach."),
          same("The long distance", "It takes a step forward and a lunge to reach the body."),
          same("The middle distance", "The body can be reached with the lunge."),
          changed("Nearer than that", "The close distance, another step on. To be avoided under regular circumstances.", "The short distance, where parries and ripostes are practised without a lunge, and the closed one, where the baskets touch."),
        ],
      },
      {
        id: "salute",
        title: "The salute",
        summary: "Both raise the sabre in front of the opponent first and then, when others are watching, greet to the left and to the right. Arlow's is upright and ends where it began. Leszák's draws the sabre back past the upright, and ends with a swing into seconde, ready to go on.",
        sides: {
          arlow: { at: ["salute"], motions: [scene("arlow-salute", "Simple"), scene("arlow-salute-audience", "With an audience")], figures: [6] },
          leszak: { at: ["salute"], motions: [scene("book-salute-no-guest", "Without a guest"), scene("book-salute", "With a guest")] },
        },
        rows: [
          changed("It begins", "In the first position, the sabre going into the high line with the edge to the right.", "From “Position”, the sabre going into the 4th attitude, the edge to the left."),
          changed("To the opponent", "The arm bends until the sabre is upright, the edge to the left and the basket to the right of the right eye.", "The forearm bends back toward the right shoulder and the elbow rises, the sabre going back past the upright."),
          changed("To the left and the right", "For an audience. The sabre is raised upright again before each side, and is stretched out to it.", "For a guest. One level swing out to the left and then all the way to the right, the body and the eyes turning with it."),
          same("The edge on the way", "It turns to the right for the right side."),
          changed("It ends", "Back in the first position.", "With an inner swing, in seconde position."),
        ],
      },
    ],
  },
  {
    title: "Positions of the sabre",
    topics: [
      {
        id: "tierce",
        title: "Tierce",
        summary: "It is the same place for the sabre. What it takes to turn it into an invitation is the same too: the point leaves the line, and nothing else changes.",
        sides: {
          arlow: { at: ["invitations", "fencing-stance"], motions: [posture("tierceInvitation", "Invitation"), posture("tierceGuard", "Guard")], figures: [18] },
          leszak: { at: ["positions", "invitations"], motions: [posture("tierce")], figures: [7] },
        },
        rows: [
          same("The edge", "To the right and down: the 2/3 of the one book is the 6th attitude of the other."),
          changed("The arm", "Bent at the elbow, the forearm level.", "The elbow moderately bent and pressed down, the basket a little back, covering the hand and the forearm."),
          changed("The point", "In the guard, at the opponent's right eye. In the invitation, a span to the right of the line.", "At the height of the right eye, in the line. In the invitation it is outside the line; how far is not said."),
          changed("It covers", "The outer side of the head, and the arm.", "The outer upper openings."),
        ],
      },
      {
        id: "seconde",
        title: "Seconde",
        summary: "It is the low position on the outside in both. For Arlow it is one of the two guards, and the one that the defence is built on. For Leszák it is one position among five, with the circle that brings the sabre into it described as well.",
        sides: {
          arlow: { at: ["invitations", "fencing-stance"], motions: [posture("secondeInvitation", "Invitation"), posture("secondeGuard", "Guard")], figures: [17] },
          leszak: { at: ["positions"], motions: [posture("seconde")], figures: [8] },
        },
        rows: [
          changed("The arm", "Easily stretched, the fist somewhat to the right, at the height of the armpit.", "The elbow moderately bent, the upper edge of the basket level with the right shoulder."),
          changed("The point", "In the guard, at the opponent's hip. In the invitation, a span to the right of the opponent's side.", "Level with the right hip, in the low line."),
          changed("The edge", "To the right and up, the 1/2.", "The book says “to the right and up”, but not whether of the blade or of its edge."),
          inOne("The way into it", "Not described.", "A circle in front of the face and the chest, and on, forward and to the right."),
          same("It covers", "The outside below: the side."),
        ],
      },
      {
        id: "prime",
        title: "Prime",
        summary: "The hand at the left shoulder, the point down, the edge to the left. The arm is what differs: Arlow stretches it almost fully and turns the elbow up, so that the fencer looks out over it, and Leszák bends it moderately.",
        sides: {
          arlow: { at: ["invitations"], motions: [posture("primeInvitation")], figures: [16] },
          leszak: { at: ["positions"], motions: [posture("prime")], figures: [9] },
        },
        rows: [
          same("The hand", "In front of the left shoulder, or at its height."),
          changed("The arm", "Almost stretched, the elbow turned up; you see out over it.", "The elbow moderately bent."),
          changed("The edge", "To the left and forward, the 4/1 (printed 1/4 here).", "Obliquely left and up."),
          changed("The point", "Downward.", "In the low line, level with the left knee."),
          inOne("The way into it", "Not described.", "In front of the chest, then forward and to the left, much as for seconde."),
          changed("It covers", "The whole inner side: the inner face, the chest and the belly.", "The inner lower openings, the chest and the belly."),
        ],
      },
      {
        id: "quarte",
        title: "Quarte",
        summary: "Two different arms for the same place of the point. Arlow carries the level forearm of tierce across to the left; Leszák pulls the basket in to the pit of the stomach and lets the elbow sink to the hip.",
        sides: {
          arlow: { at: ["invitations"], motions: [posture("quarteInvitation")], figures: [19] },
          leszak: { at: ["positions"], motions: [posture("quarte")], figures: [11] },
        },
        rows: [
          same("The forearm", "Level."),
          changed("Where the arm is", "Brought all the way in front of the left side.", "The basket drawn sharply in front of the pit of the stomach, the elbow at the hip, the forearm pointing half left."),
          same("The point", "To the left, at the height of the eye."),
          same("The edge", "Between down and left: the 3/4 of the one book is the 5th attitude of the other. Arlow says of it, here, that it faces left and forward."),
          changed("It covers", "The whole inner side of the body.", "The inner upper openings."),
        ],
      },
      {
        id: "quinte",
        title: "Quinte",
        summary: "The roof over the head, with the hand at the right temple. Arlow holds the blade level, and Leszák lets the point stand higher than the hand.",
        sides: {
          arlow: { at: ["invitations"], motions: [posture("quinteInvitation")], figures: [20] },
          leszak: { at: ["positions"], motions: [posture("quinte")], figures: [10] },
        },
        rows: [
          same("The hand", "At the right temple, the elbow bent."),
          changed("The blade", "Level, the point to the left and forward.", "The point a little to the left of the left temple, and higher."),
          inOne("The edge", "Up, the first hand position.", "Not said in the text."),
          same("It covers", "The head from above."),
          changed("How sure the text is", "It prints that “the sabre” is bent at the elbow; it must mean the arm.", "It prints that the inner face is not to be covered; probably a slip."),
        ],
      },
      {
        id: "invitations",
        title: "What an invitation is",
        summary: "Both use the same five names, and the same idea of opening one part of the body on purpose. Arlow starts from the invitations, and says that the parries are the same positions in motion. Leszák starts from the positions, and an invitation is one of them with its point taken out of the line.",
        sides: {
          arlow: { at: ["invitations", "binds"], motions: [scene("arlow-invitations", "All five")] },
          leszak: { at: ["invitations", "positions"], motions: [posture("tierce"), posture("seconde"), posture("prime"), posture("quarte"), posture("quinte")] },
        },
        rows: [
          same("The five", "Prime, seconde, tierce, quarte and quinte."),
          changed("What it is", "The position of the parry of that name, at rest.", "The sabre position of that name, with the point outside the line."),
          changed("What it covers", "Said for each, with what it gives away.", "Said for the parries (§12), not for the invitations."),
          changed("The sabre held straight out", "An invitation too, in the high line and in the low: it makes the opponent remove the blade.", "Not counted among them."),
          changed("Other positions", "None in the chapters translated so far.", "Low tierce, two low quartes, sixte and septime, as auxiliary parries."),
        ],
      },
    ],
  },
  {
    title: "Swings",
    topics: [
      {
        id: "how-to-swing",
        title: "How the sabre is swung",
        summary: "The mechanics are the same in both: from the elbow, not from the wrist, and faster toward the end. They differ in how it is practised, and in the body: still in Arlow, helping along in Leszák's outer swings.",
        sides: {
          arlow: { at: ["how-to-swing", "body-swings"], motions: [scene("arlow-swing-head-inside", "On the inside"), scene("arlow-swing-head-outside", "On the outside")] },
          leszak: { at: ["circular-swings", "short-swings"], motions: [scene("book-inner-swings", "Inner", [0, 8]), scene("book-outer-swings", "Outer", [0, 8])] },
        },
        rows: [
          same("What moves the sabre", "The forearm, from the elbow, and the turning of the upper arm."),
          changed("The wrist", "Held stiff, with the reason: it moves every way, and a cut swung from it cannot be braked.", "Hardly moves; no reason given."),
          same("The muscles", "Only those that are needed. The movement speeds up toward its end."),
          changed("The body", "Still, and the right shoulder too. Only the cuts at the inner face, the chest and the belly get a bend of the waist.", "Arches to help the outer swings."),
          changed("The kinds", "Circular ones, and straight ones, also called coupé.", "Circular ones, in a large arc, and short ones, also called coupé."),
          changed("The exercises", "Seven, A) to G), each in two counts. Then they are joined without a break.", "Nine: six circular and three short. The text gives no counts."),
          changed("Where they start", "In the high line, always with the edge down, the third hand position.", "In the basic stance, the edge to the right. For some the hand turns first."),
          changed("The feet", "The first position first, then the fencing stance, lastly with the lunge.", "The basic stance. Chapter II has them again as air cuts, in the fencing stance and with the lunge."),
        ],
      },
      {
        id: "head-straight",
        title: "To the head: the straight swing and the short swing",
        summary: "Both bend the arm and stretch it again along the same way. Arlow stops with the sabre upright at the right temple. Leszák goes on until it hangs behind the back.",
        sides: {
          arlow: { at: ["head-swings"], motions: [scene("arlow-swing-head-straight", "A) Straight")], figures: [11] },
          leszak: { at: ["short-swings"], motions: [scene("book-short-swings", "Short", [0, 6])], figures: [4] },
        },
        rows: [
          same("The hand at the start", "The edge down, the third position."),
          changed("How far back", "The forearm and the sabre upright beside the right temple.", "The forearm toward the right of the chin, the elbow raised, the sabre behind the back with its point sunk to the middle of the left upper arm."),
          same("The way forward", "Back out the way it came, the edge down, at the head."),
          changed("What the photograph shows", "Fig. 11 is given for it, but its blade hangs back behind the head: it fits the outer swing, C).", "Fig. 4 shows the swing back that the words describe."),
        ],
      },
      {
        id: "head-inside",
        title: "To the head, on the inside",
        summary: "The same circle in front of the body, from the first position of the hand. Arlow stops it halfway, with the fist over the left temple, so that the pupil learns to see out under the arm.",
        sides: {
          arlow: { at: ["head-swings"], motions: [scene("arlow-swing-head-inside", "B) Inside")], figures: [12] },
          leszak: { at: ["circular-swings"], motions: [scene("book-inner-swings", "Inner", [0, 8])] },
        },
        rows: [
          same("How it starts", "The hand turns into the first position, the edge up, and the point goes down."),
          same("The circle", "Round in front of the body, from the elbow."),
          inOne("The elbow", "Raised out to the right, and the centre of the circle to the end.", "Not said."),
          changed("What it passes", "It is told by the hand: the fist comes over the left temple, and you see out under the arm.", "It is told by the sabre: past the left hip, the chest and the face."),
          changed("The counts", "Two, with a stop over the left temple.", "None given: the sabre swings through."),
          changed("The end", "The arm stretched like a cut, the edge down, at the head.", "The arm out and the basket level with the right shoulder, the edge forward, the sabre at an obtuse angle to the arm."),
        ],
      },
      {
        id: "head-outside",
        title: "To the head, on the outside",
        summary: "Both turn the edge to the left first and let the sabre go round on the right. Arlow holds the body still and stops with the hand at the right temple; Leszák swings through and lets the body arch.",
        sides: {
          arlow: { at: ["head-swings"], motions: [scene("arlow-swing-head-outside", "C) Outside")], figures: [11] },
          leszak: { at: ["circular-swings"], motions: [scene("book-outer-swings", "Outer", [0, 8])] },
        },
        rows: [
          changed("How it starts", "The edge turns to the left and up, the 4/1.", "The sabre goes into the 4th attitude, the edge fully left."),
          same("The way", "The elbow bends, and the sabre goes round on the right, then up and forward beside the head."),
          changed("The elbow", "Turns to the right and up, until the edge faces up and the hand is at the right temple.", "Is taken back."),
          changed("The body", "Still.", "Arches to help."),
          changed("The counts", "Two, with a stop at the right temple.", "None given: the sabre swings through."),
          same("The end", "The arm out, the edge leading, at the head."),
        ],
      },
      {
        id: "outside-cuts",
        title: "To the outer face and the side",
        summary: "The targets on the opponent's outside. Arlow gives one way to each, with the sabre level in front of the neck or the breastbone. Leszák gives two: a circular swing past the left shoulder, and a short one that comes close to Arlow's.",
        sides: {
          arlow: { at: ["body-swings"], motions: [scene("arlow-swing-outer-face", "D) Outer face"), scene("arlow-swing-side", "E) Side")], figures: [13, 14] },
          leszak: { at: ["short-swings", "circular-swings"], motions: [scene("book-short-swings", "Short, to the face", [14, 22]), scene("book-short-swings", "Short, to the side", [6, 14]), scene("book-inner-swings", "Inner, to the face", [15, 22]), scene("book-inner-swings", "Inner, to the side", [8, 15])], figures: [6, 5] },
        },
        rows: [
          changed("The name of the face cut", "To the outer face.", "To the face from the left."),
          changed("The swing back for the face", "The elbow raised outward to the right, the forearm and the sabre level, the hand in front of the neck.", "Short: the forearm bent in toward the left shoulder, with shoulder, elbow and blade in one level plane, the point backward."),
          changed("The swing back for the side", "The same, at the height of the breastbone.", "Short: the strong of the blade slants across the middle of the body toward the left hip, the elbow as high as the shoulder."),
          same("The edge at the end", "To the right and slightly up. Only in Leszák's circular swing at the face is it just to the right."),
          changed("The point at the end", "In the high line for the face, and in the low line for the side.", "For the side, level with the right hip; for the face, the sabre level."),
          changed("The circular way", "None for these two.", "Past the face, the left shoulder and the left hip to the side; all of it higher for the face."),
        ],
      },
      {
        id: "inside-cuts",
        title: "To the inner face, the chest and the belly",
        summary: "Both raise the sabre to the right side of the head and swing it out and round by the right. Arlow has three targets where Leszák has two: a swing at the belly is not among Leszák's.",
        sides: {
          arlow: { at: ["body-swings"], motions: [scene("arlow-swing-inner-face", "F) Inner face"), scene("arlow-swing-chest-and-belly", "G) Chest and belly")], figures: [15] },
          leszak: { at: ["circular-swings"], motions: [scene("book-outer-swings", "To the chest", [8, 15]), scene("book-outer-swings", "To the face", [15, 22])] },
        },
        rows: [
          changed("The name of the face cut", "To the inner face.", "To the face from the right."),
          same("The swing back", "The forearm bends and brings the hand to the right side of the head."),
          changed("The upper arm", "The elbow turned up as far as possible.", "Level, the forearm at an acute angle to it."),
          changed("What helps it", "The wrist, and a bend of the waist.", "The body, arching."),
          changed("The edge at the face", "Left, the fourth position.", "As to the chest, but higher."),
          same("The edge at the chest", "Slanting to the left and down."),
          changed("The belly", "A swing of its own: the edge slants to the left and up, the 4/1.", "No swing for it."),
        ],
      },
    ],
  },
  {
    title: "Footwork",
    topics: [
      {
        id: "steps",
        title: "The step forward and the step back",
        summary: "A foot-length each way, with the body unchanged, in both books. Leszák describes the lower leg and the sole, Arlow what the step should be like: a surprise.",
        sides: {
          arlow: { at: ["steps-and-lunge"], motions: [scene("arlow-steps", "Steps")] },
          leszak: { at: ["footwork"], motions: [scene("book-steps", "Steps")] },
        },
        rows: [
          same("How far", "About a foot-length."),
          same("The upper body", "Unchanged."),
          changed("Forward", "The right foot on the heel, then the left, put down with a light stamp.", "The toe lifts and the lower leg swings, the knee not raised, the foot close to the ground and on the heel. The left foot follows with the weight."),
          changed("Back", "The left foot, then the right with a light stamp of the heel.", "The left foot with the weight, then the right, quickly, stamping on the whole sole."),
          changed("What matters", "It can be shorter or longer as needed, but always surprising and quick.", "It keeps the position of the body."),
          changed("The command", "“Forward!”, “Back!”, or in French.", "“Forward – one!”, “Back – one!”"),
        ],
      },
      {
        id: "lunge",
        title: "The lunge",
        summary: "Here the footwork changed most. Arlow keeps the body exactly as it is in the stance, and the legs do everything. Leszák sends the arm out first and bends the body forward, until it is in one line with the back leg.",
        sides: {
          arlow: { at: ["steps-and-lunge", "going-back"], motions: [scene("arlow-lunges", "Lunge", [0, 4]), scene("arlow-lunges", "Lunge back", [4, 8]), scene("arlow-lunges", "Repeated", [8, 16])] },
          leszak: { at: ["footwork"], motions: [scene("book-lunges", "Lunge", [0, 5]), scene("book-lunges", "Lunge back", [5, 10]), scene("book-lunges", "Double", [10, 20])] },
        },
        rows: [
          changed("What starts it", "The left knee, stretched suddenly, together with the step.", "The right arm, stretched out quickly; then the body, then the leg."),
          changed("The body", "Unchanged, as in the stance.", "Bent forward from the hip, roughly in line with the stretched left leg."),
          changed("How far", "About two feet.", "About a step."),
          same("The right foot", "Goes down on the heel."),
          changed("The right leg", "The shin upright.", "The thigh and the shin at a right angle."),
          changed("The left foot", "Stands to the fencing line as it did.", "Its sole flat on the ground."),
          changed("The way back", "The right heel is the brake, and the muscles of the left thigh pull the body back.", "The left leg draws in and the right pushes off. The body must not rise above its height."),
          same("The lunge back", "The left leg is stretched backward, against an attack that is being made."),
          changed("Lunging again", "The repeated lunge, against an opponent who retreats far; or a whole rush again.", "The double lunge, when the opponent has gone back from the first."),
        ],
      },
      {
        id: "rushes",
        title: "Rushes and jumps",
        summary: "Both books join a step or a jump forward with the lunge. Arlow treats each as one movement with a rhythm, the rush. Leszák teaches the parts first and puts them together afterwards.",
        sides: {
          arlow: { at: ["rushes", "going-back"], motions: [scene("arlow-rushes", "Both")] },
          leszak: { at: ["footwork"], motions: [scene("book-footwork-combined", "With the lunge"), scene("book-jumps", "Jumps")] },
        },
        rows: [
          changed("Step and lunge", "The step-rush (pattinato): the left foot follows quickly and stretches at once, long, very short, long.", "“Forward and lunge – one!” (“patinando”)."),
          changed("Jump and lunge", "The jump-rush (balestra): it should take no more time than the lunge alone.", "“Jump forward and lunge – one!” (“ballestra”)."),
          same("Landing", "The right foot touches the ground a moment before the left."),
          changed("The jump forward", "Both feet at once, the body unchanged.", "The right foot lifts, and the left pushes off."),
          changed("The jump back", "Mainly from the left leg. In the air the right foot is thrown back behind the left. Without a reason it is a great fault.", "With both feet at once, the right lower leg swinging in. The quickest way out of any attack."),
          inOne("What the other has not", "The double step back, and the jump aside (inquartata).", "Bending the knees deeply, as an exercise."),
        ],
      },
    ],
  },
  {
    title: "Teaching, 1906 and 1913",
    topics: [
      {
        id: "names",
        title: "What the actions are called",
        summary: "Leszák's lessons of 1913 keep nearly all the names of the book of 1906 and replace a few with words that were in general use. One of them moves from one action to another: the evading thrust of 1913 is not the evading thrust of 1906.",
        sides: {
          leszak: { at: ["parry-swings", "disengage-thrust", "thrusts"], motions: [scene("book-counter-parry-swings", "Counter-parry"), scene("book-half-counter-parry-swings", "Half-counter"), scene("book-disengage-thrust-tierce", "Disengage thrust")] },
          lessons: { at: ["words"] },
        },
        rows: [
          later("Round, and back into the same position", "Counter-parry (ellen-).", "Circular parry (kör-)."),
          later("Half of that way, and into another", "Half-counter-parry (félellen-).", "Half-circular parry (félkör-)."),
          later("Out of the opponent's bind, to the other side of the arm", "Disengage thrust (váltószúrás), also cavazione.", "Evading thrust (kitérő szúrás)."),
          later("Away from a blade that is only coming", "Evading thrust (kitérő szúrás), also cavazione in's tempó.", "Evading thrust into the tempo (kitérő szúrás a tempóba)."),
          later("The parry itself", "Hárítás.", "Védés. In English both are “parry”."),
          same("The positions, the invitations and the binds", "Tierce, seconde, prime, quarte and quinte."),
        ],
      },
      {
        id: "first-lessons",
        title: "The first lessons",
        summary: "Both put the sabre in the beginner's hand at once. The lessons then go more slowly: the short swings before the circular ones, the feet at first without the sabre, and one position in a lesson.",
        sides: {
          leszak: { at: ["foreword", "circular-swings", "positions"], motions: [posture("basicStance"), posture("tierce")] },
          lessons: { at: ["lesson-1", "lessons-2-3", "lessons-4-7", "lessons-8-9"], motions: [scene("lesson-first-commands", "The first commands")] },
        },
        rows: [
          same("The sabre", "In the first lesson, beginning with the grip."),
          laterInOne("Before the sabre", "Not said.", "A few words on how to behave in the hall. Nobody fences without a mask and a jacket."),
          later("The first swings", "One or two. The chapters have the circular swings first, and then the short ones.", "The three short ones: to the face, the side and the head. The circular ones come in Lessons 2 and 3."),
          later("Tierce and the fencing stance", "Both in the first lesson: tierce, and from it the fencing stance.", "The fencing stance in the first lesson, without a sabre. Tierce in Lesson 3, and the two together from Lesson 4 on."),
          later("The sabre and the feet", "They take turns all the time.", "In Lesson 1 the sabre is laid on the ground for the foot exercises, as the arm tires. From Lesson 4 on it is always in the hand."),
          later("The order of the positions", "Tierce, seconde, prime, quinte, quarte. First in the basic stance, and straight afterwards in the fencing stance.", "Tierce, seconde, quinte, quarte, prime. One in a lesson, in the basic stance."),
          laterInOne("The other positions", "Low tierce, two low quartes, sixte and septime, as auxiliary parries.", "Not said: the lessons use the first five only."),
        ],
      },
      {
        id: "class",
        title: "Master, pupil and class",
        summary: "The book of 1906 argues for the master–pupil method. The lessons take it as settled, and add what a master with a full hall needs: how the class stands, how the hour is divided, and a plan.",
        sides: {
          leszak: { at: ["master-and-pupil", "foreword"] },
          lessons: { at: ["class", "towards-free-fencing", "foreword"] },
        },
        rows: [
          same("The pairs", "One of the two acts as the master, stands comfortably and corrects the other. So this one learns to teach as well, and the pupils can practise without a master."),
          later("What speaks for it", "Nobody can stand for an hour with bent knees, and a fencer in the stance who corrects another spoils it.", "In a group each pupil works for almost the whole hour. Taught alone, a beginner would hardly stand ten minutes."),
          laterInOne("How the class stands", "Not said.", "In two open rows that face each other, or in rows of four or perhaps six."),
          laterInOne("How the hour is divided", "Not said.", "On command through the whole hour as far as Lesson 10, then for 30 minutes, and less and less down to 10. The rest is school fencing, and free fencing in the end."),
          later("The plan", "The master makes it, by the hours there are in the week. The order of the book need not be kept to the letter.", "Ready made: 77 lessons for a season of seven months, or two of them in an hour."),
          later("The way to free fencing", "Little by little. The chapters on it are not translated yet.", "First an attacker and a defender beside the wall, with simple attacks (from Lesson 42), and then free fencing at the end of the hour (from Lesson 50)."),
        ],
      },
      {
        id: "distances",
        title: "The fencing distance",
        summary: "The book of 1906 says what each distance is. The lessons have the master show three of them, and say with single exercises at which they are done.",
        sides: {
          leszak: { at: ["distance"] },
          lessons: { at: ["lesson-10", "lessons-14-16", "lessons-23-27", "lessons-42-46"] },
        },
        rows: [
          later("Which there are", "Short, middle and long, and besides these closed distance and outside fencing distance.", "Short, middle and long."),
          laterInOne("What they are", "Without a lunge; from the lunge; with a step forward and a lunge.", "Not said. They are shown to the pupils before school fencing begins."),
          same("The first parries and ripostes", "At the short distance."),
          laterInOne("The bind", "Not said.", "Always from the long distance: touch, step forward and bind, and attack with a lunge."),
          same("Free fencing", "It starts from the long distance."),
        ],
      },
      {
        id: "thrust",
        title: "The thrust",
        summary: "The lessons take over both tables of the thrust: where it goes at each invitation, and where out of each bind. Only the thrust out of the quinte bind is missing, and the thrust with a step forward has its moment.",
        sides: {
          leszak: { at: ["thrusts", "disengage-thrust"], motions: [scene("book-simple-thrust-tierce", "At an invitation"), scene("book-disengage-thrust-tierce", "Out of a bind"), scene("book-disengage-thrust-forward", "With a step")] },
          lessons: { at: ["lesson-10", "lessons-21-22", "lessons-14-16"] },
        },
        rows: [
          same("Why so much of it", "Nothing else gets fencers used to a long lunge, and it is the first school in guiding the sabre."),
          laterInOne("How it is made", "In three movements: the arm out into the line, the body forward, and the lunge.", "Not described. Before a lunge the arm is stretched out (Lesson 4)."),
          same("At the invitations", "Tierce: inside. Seconde: above. Prime: below. Quarte: outside. Quinte: below."),
          same("Out of the binds", "Tierce: inside. Seconde: above. Prime: below. Quarte: outside."),
          laterInOne("Out of the quinte bind", "Below.", "Not said."),
          same("Out of a bind, with a step forward", "The sabre does not leave the opponent's. Its point is lowered and it is pushed forward, without pushing the other out of its place."),
          later("When it leaves the bind then", "Only after that.", "At the same moment as the left foot is set down."),
        ],
      },
      {
        id: "cuts-at-invitations",
        title: "Cuts at an invitation",
        summary: "The book of 1906 lists every cut that an invitation leaves room for. The lessons begin with one or two at each, add a step, and then go on at once: the master parries and cuts back.",
        sides: {
          leszak: { at: ["cuts"], motions: [scene("book-direct-cuts-seconde", "At seconde"), scene("book-direct-cuts-quinte", "At quinte"), scene("book-direct-cuts-quarte", "At quarte"), scene("book-direct-cuts-tierce", "At tierce")] },
          lessons: { at: ["lessons-11-13", "lessons-14-16", "lessons-17-20"], motions: [scene("lesson-step-and-cut", "On command, with a step")] },
        },
        rows: [
          later("At seconde", "Arm from above, outer face, head, chest.", "Head (Lessons 11, 14 and 17)."),
          later("At quinte", "Side, belly, chest, inner face.", "Side (Lessons 12, 14 and 18) and chest (13 and 15)."),
          later("At quarte", "Arm, outer face, head.", "Outer face (Lessons 13, 15 and 20)."),
          later("At tierce", "Side, head, inner face, chest, belly.", "Chest (Lesson 19)."),
          later("At prime", "Side, arm from below, outer face, inner face.", "None in Lessons 11 to 20."),
          same("From where", "From any sabre position."),
          laterInOne("What comes after it", "Not said.", "The master parries and cuts, and the pupil parries and cuts again: “cut–parry and cut” (Lessons 17 to 20)."),
        ],
      },
    ],
  },
];

/** Every topic, in the order of the list. */
export const TOPICS = COMPARISONS.flatMap(({ topics }) => topics);
