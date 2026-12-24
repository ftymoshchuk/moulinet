// Lovag Arlow Gusztáv's A kardvívás ("Sabre Fencing", Budapest 1902), as the Book knowledge tab has it: its figures, and its
// chapters, as far as sources/arlow-1902 has it translated, which is the foreword, the introduction and Chapters I to IV.
//
// As with the first book (book.js, which says what a section is made of): the words are this page's own, short and plain, but
// nothing the book teaches is left out, and it is in the book's order. The tests hold the sections, the pages, the commands and
// the figures to the translation. What the book leaves open, or prints by mistake, is in a `note`.
//
// The book numbers its items from 1 to 55 through all its chapters; they are shown with the same § as the other book's.

// The book's figures, cropped from the scan of it, as sources/arlow-1902/figures has them. All are photographs.
export const FIGURE_DIR = "img/arlow-1902/";
const figure = (n, file, caption, page, width, height) => [n, { n, dir: FIGURE_DIR, file, caption, page, width, height, kind: "Photograph" }];
export const FIGURES = Object.fromEntries([
  figure(1, "fig-01-hungarian-sabre.jpg", "The Hungarian fencing sabre and its grip.", 6, 1100, 525),
  figure(2, "fig-02-italian-sabre.jpg", "The Italian fencing sabre and its grip.", 7, 1160, 470),
  figure(3, "fig-03-grip-3rd-hand-position.jpg", "The grip (3rd hand position).", 8, 1160, 675),
  figure(4, "fig-04-grip-1st-hand-position.jpg", "The grip (1st hand position).", 9, 1160, 725),
  figure(5, "fig-05-first-position.jpg", "The first position.", 10, 490, 1095),
  figure(6, "fig-06-sabre-in-the-high-line.jpg", "The sabre in the high line.", 11, 535, 1055),
  figure(7, "fig-07-tierce-guard-front.jpg", "The tierce guard (from the front).", 12, 500, 1095),
  figure(8, "fig-08-tierce-guard-side.jpg", "The tierce guard (from the side).", 13, 1050, 825),
  figure(9, "fig-09-seconde-guard-front.jpg", "The seconde guard (from the front).", 14, 500, 1000),
  figure(10, "fig-10-seconde-guard-side.jpg", "The seconde guard (from the side).", 15, 1135, 860),
  figure(11, "fig-11-head-cut-direct-and-outer-swing-1st-movement.jpg", "Exercise for the head cut with a straight swing, and with a swing on the outside (1st movement).", 21, 660, 1065),
  figure(12, "fig-12-head-cut-inner-swing-1st-movement.jpg", "Exercise for the head cut with a swing on the inside (1st movement).", 21, 670, 1040),
  figure(13, "fig-13-outer-face-cut-swing-1st-movement.jpg", "Exercise for the outer-face cut with a swing (1st movement).", 22, 715, 1050),
  figure(14, "fig-14-side-cut-swing-1st-movement.jpg", "Exercise for the side cut with a swing (1st movement).", 23, 612, 1015),
  figure(15, "fig-15-chest-and-belly-cut-swing-1st-movement.jpg", "Exercise for the chest and belly cuts with a swing (1st movement).", 24, 660, 1065),
  figure(16, "fig-16-prime-invitation.jpg", "The prime invitation and parry (from the front).", 26, 595, 1090),
  figure(17, "fig-17-seconde-invitation.jpg", "The seconde invitation and parry (from the front).", 27, 502, 995),
  figure(18, "fig-18-tierce-invitation.jpg", "The tierce invitation and parry (from the front).", 28, 460, 1060),
  figure(19, "fig-19-quarte-invitation.jpg", "The quarte invitation and parry (from the front).", 29, 509, 1060),
  figure(20, "fig-20-quinte-invitation.jpg", "The quinte invitation and parry (from the front).", 30, 590, 1050),
]);
const figures = (...numbers) => numbers.map((n) => FIGURES[n]);

// The photographs of the movements, beside each in the practice library, by the scene's id.
export const SCENE_FIGURES = {
  "arlow-salute": figures(5, 6),
  "arlow-fencing-stance": figures(5, 6, 7, 8, 9, 10),
  "arlow-swing-head-straight": figures(11),
  "arlow-swing-head-inside": figures(12),
  "arlow-swing-head-outside": figures(11),
  "arlow-swing-outer-face": figures(13),
  "arlow-swing-side": figures(14),
  "arlow-swing-inner-face": figures(15),
  "arlow-swing-chest-and-belly": figures(15),
  "arlow-invitations": figures(16, 17, 18, 19, 20),
};

const posture = (pose) => ({ pose });
const movement = (id, name) => ({ scene: `arlow-${id}`, ...(name && { name }) });
const motions = (...targets) => ({ motions: targets });

export const CHAPTERS = [
  {
    title: "The book",
    sections: [
      {
        id: "foreword",
        sections: [],
        title: "The book and its author",
        hungarian: "Előszó",
        pages: "XI–XIV",
        body: [
          "A kardvívás, “Sabre Fencing”, was written by Lovag Arlow Gusztáv, a former captain, certified fencing master of the Italian school, who taught the Budapest University Athletic Club, his own club and the one in Szolnok. It came out in Budapest in 1902, with 54 pictures; the foreword is dated December 1901.",
          "He had begun a short guide for his pupils, and it grew into a textbook. Until then, he says, one or two short and largely outdated booklets were all there was in Hungarian. Dr. Nagy Béla, that year's sabre champion of Hungary, looked through the material and helped him to put it into words.",
          { title: "What the foreword says" },
          {
            list: [
              ["Theory and practice", "Real knowledge is both. Good fencers know their own system to the smallest detail, why they do each movement as they do, and how others do it. Without theory a fencer is a machine, for which another does the thinking."],
              ["What a book is for", "Nobody learns to fence from a book. But the beginner learns the words from it, the advanced fencer the order of what has been learned, the finished one a view of the whole, and the master a thread to teach by. It also gives a ground for settling what is disputed."],
              ["The system", "The Italian one, which he learned from its best-known masters and chose after long study, but not without criticism: every advantage of the Hungarian system is used in it as well."],
              ["The order", "Attacks and parries are not collected into chapters of their own, as had been done for a hundred years, but come in the order in which they are taught, each with its use."],
              ["For whom", "For the expert and the layman alike. It also deals with opponents who cannot fence or fence irregularly, and with fencing in which the thrust is excluded."],
              ["The words", "There were hardly any Hungarian words for fencing, so he brought old ones back and made new ones. Foreign words long in use he left as they were."],
            ],
          },
          "Those photographed for the book are Berti László, Baron Sommaruga Valdemár and Hollóssy Jenő. It ends with the words “In magnis et voluisse sat est”: in great things it is enough to have willed them.",
        ],
      },
    ],
  },
  {
    title: "Introduction",
    sections: [
      {
        id: "aim",
        sections: [],
        title: "What sabre fencing is: attack and defence",
        hungarian: "Bevezetés",
        pages: "XV–XVII",
        body: [
          "Sabre fencing is the art of wielding the sabre. Two forms of the sword have grown into an art in more recent times: the foil, mainly for the thrust, and the sabre, for the thrust and the cut alike. This book is about the sabre only.",
          "Its aim is to protect our life and our body against an opponent who attacks with an equal weapon. That takes more than warding attacks off: the opponent has to be made unable to go on.",
          {
            list: [
              ["Defence", "Very important, but only negative: nobody can parry for ever, and whoever did would still not have won. What it gains is time, to wait for the moment to attack, so a parry always goes with the thought of the attack."],
              ["Attack", "Between two fencers of about the same level, the one with more of the attack in them usually wins, and so the attack has the leading part today. But the opponent is a living, thinking being too, and it succeeds only at the psychologically right moment, the tempo."],
              ["Both", "Waiting for that moment takes time, and only defence can fill it. So to be a really good attacker, you must first of all know how to defend well."],
            ],
          },
          "Fencing is neither skill of the body alone nor knowledge alone, but the two joined completely. No other sport takes up the mind so much.",
        ],
      },
      {
        id: "two-schools",
        sections: [],
        title: "The Hungarian school and the Italian one",
        hungarian: "Bevezetés",
        pages: "XVII–XX",
        body: [
          "The history of Hungarian fencing was still unwritten, he says, and names some of those who belong in it: the Hungarian noble bodyguards; Kisfaludy Sándor, the younger Bolyai János and Baron Wesselényi Miklós; and above all the master Keresztessy József, whose pupils upheld its fame for half a century.",
          "Only a few years after Keresztessy's death the Italian art of fencing ruled in Hungary. The introduction gives the reasons:",
          {
            steps: [
              "Hungarian fencing had come to a stop. There were no competitions, the halls had no contact with one another, and the public saw in fencing mainly a means for the duel.",
              "In Italy the master Radaelli had reformed sabre fencing meanwhile. It grew out of the foil, and looked to the result in sport.",
              "The turning point was the competition at the millennial celebrations. The Hungarians held their own, but the artistic spirit won: the bearing of the body, the full use of the legs, the variety and exactness of the actions.",
              "Italian masters came, and a considerable part of the Hungarian masters learned their system.",
            ],
          },
          "He sees much that the two have in common, the parries above all. “This is Hungarian fencing now, because it is Hungarians who practise it and give it its soul.” What he would keep of the old way is its realistic fencing: calm, brave and a good defender, getting near with binds and twists, and then a good feint and a quick, well-timed cut. What he will not have is fencing that only gets round the rules of a competition: in the end there are only two kinds, good and bad.",
          { note: "The millennial celebrations were those of 1896, a thousand years after the Hungarian conquest." },
        ],
      },
      {
        id: "system",
        sections: [],
        title: "The system of this book, and how to teach it",
        hungarian: "Bevezetés",
        pages: "XX–XXI",
        body: [
          "A system should be simple, clear and understandable. A good master takes the best school as the basis and uses whatever is good in the others. Here the basis is the Italian school, in full; where the book leaves it, it says so and gives the reason.",
          {
            list: [
              ["From the Hungarian school", "Its practical advantages, and the good old back-edge cuts, above all where the thrust is excluded, since they can take its place."],
              ["The parry", "Other books neglect it. This one sets out its theory, and that of the tempo in every action."],
              ["Defence", "It is based on the seconde guard. The tierce guard is only passed through on the way back. His fellow master Rákossy Gyula came to almost the same result independently."],
              ["The master", "Nobody learns without one, above all at the start: strict as a mirror that shows every fault, correcting, encouraging and guiding, and never angry."],
              ["The pupil", "Is not tormented long with the mechanics, but learns at once what each movement is good for, and early on not to make complicated what a simple movement can do."],
              ["The order", "A strictly logical one, so that from what one lesson leaves missing the pupil almost finds the next by instinct."],
            ],
          },
        ],
      },
      {
        id: "character",
        sections: [],
        title: "What fencing does for the fencer, and the foil",
        hungarian: "Bevezetés",
        pages: "XXII–XXIII",
        body: [
          "Fencing develops inventiveness, calculation, quick decision and strength of mind. It gives courage to those without it and ennobles the courage of those who had it; true fencers do not fear danger and do not seek it. For the young no other sport develops body and soul so evenly.",
          "Whoever thinks that a fencer looks for a chance to try the art with a sharp sabre is mistaken: “the art of fencing does not breed brawlers”. It teaches to conquer the passions, and to think and act chivalrously.",
          { title: "Foil fencing" },
          "It is an art of its own, and the masters who count agree that it is the natural preparatory school of the sabre: easier to learn, and with the principles much clearer. It is to fencing what grammar is to a language.",
        ],
      },
    ],
  },
  {
    title: "Chapter I. The hall, the equipment and the sabre",
    sections: [
      {
        id: "hall",
        sections: [1],
        title: "The fencing hall and the equipment",
        hungarian: "Vívóterem és felszerelés",
        pages: "3–5",
        body: [
          { title: "The hall" },
          {
            list: [
              ["Light", "From above or from both sides, so that neither fencer has a window or a lamp in the eyes. With windows along one side only it is better, when it matters, to curtain them and light the hanging lamps by day. The glare of an open flame has to be softened."],
              ["Size", "About 12 metres in length, and 2 metres of breadth for each pair; less will do in school fencing."],
              ["Floor", "Painted with something that is not slippery and is easy to clean, with the fencing line and the regular distance marked in another colour. On linoleum one can fence in any shoes."],
              ["Air", "Aired with care and dusted often, sweaty clothes carried out at once, no smoking. Between 12 and 16 degrees Réaumur, which is 15 to 20 °C."],
              ["Side rooms", "A dressing room, where the cupboards should be, a washroom, and a bathroom or a shower. Clothes are dried thoroughly before they are put away."],
            ],
          },
          { title: "The clothes" },
          "What to wear is a matter of taste, but two rules hold always: fence only in your own clothes and with your own equipment, and change completely before fencing. Sharing sweated-through clothes is unhealthy, and keeping them on gives a dangerous chill.",
          {
            list: [
              ["Shoes", "Low canvas shoes with rubber soles, which are cheaper, or deerskin ones with soles of alum-tanned leather, which last longer. With long trousers, laced shoes."],
              ["Trousers", "Wide and comfortable, best cut like riding breeches."],
              ["Shirt", "Long-sleeved, to take up the sweat; in warm weather one of net under the jacket."],
              ["Jacket", "Canvas, cheap cloth or raw silk, padded as the sabres and the fencer need it, but strong enough even against a thrust or a broken blade. For beginners a good sweater will do."],
              ["Chest protector", "Useful for some exercises; best of “English leather”, which can have a lining of frieze and sleeves that button off."],
            ],
          },
          "For public occasions there are finer clothes, of silk or velvet. The rules of the Hungarian Athletic Association forbid a smooth breast, which helps cuts and thrusts to slide off.",
          { title: "The equipment" },
          {
            list: [
              ["The mask", "It protects every part of the head, and its net is so close that not even the narrowest blade gets through. Browned is better than lacquered: flakes of lacquer stain the face and endanger the eyes."],
              ["The glove", "Thin and soft inside, or the grip is neither sure nor sensitive. Its padding, like the mask's, goes by the weight of the sabres, but a foil glove and a foil mask must never be used for the sabre."],
              ["The elbow guard", "Fastened so that it neither hinders nor slips; a silk elastic band is better than a strap."],
            ],
          },
          "Look the equipment over every time before you fence, above all whether the net of the mask suits the opponent's blade: against blades narrower than 13 mm only the “academy mask” is quite safe. And never show or explain anything without mask and gloves. Accidents have always come from disregarding these rules.",
        ],
      },
      {
        id: "sabre",
        sections: [2],
        title: "The fencing sabre",
        hungarian: "A vívókard és annak fogása",
        pages: "6–8",
        body: [
          "The fencing sabre differs from the sabres of the army mainly in how its weight is distributed, and in being light. For exercise and sport its edge and back edge are completely blunt.",
          {
            list: [
              ["The hilt", "To it belongs the basket, with the guard plate, which protects the hand. The blade is wedged into the grip so that it does not move even after long use."],
              ["The blade", "Of steel, slightly curved, 82 to 88 cm long and 10 to 17 mm wide at its middle; its end is blunted, and in the Italian blades thickened like a button."],
              ["Its three parts", "The strong is the third next to the guard plate, the middle the one in the middle, and the weak the third next to the point."],
              ["Its balance", "It is guided most surely with the centre of gravity about 5 cm from the guard plate, and stiff enough not to waver and lash about like a whip."],
            ],
          },
          { title: "The Hungarian sabre and the Italian one" },
          "The Italian sabre has a straighter blade, a thinner grip and a wider guard plate. Arlow prefers it for schooling: it can be guided more exactly, it makes the pupil keep to the grip, and thrusts are felt less. The Hungarian one is better for back-edge cuts.",
          { title: "Where the thrust is excluded" },
          "In a serious fight the sabre is stiff, sharpened along two thirds of the edge and one third of the back edge, and pointed. If the thrust is excluded, the end must be blunt, and round is not enough if it is sharp: in the heat of the fight a cut can turn into a thrust without anyone meaning it, and that is best prevented by a weapon that cannot thrust.",
          { title: "The rules for competitions" },
          {
            list: [
              ["Guard plate", "Not wider than 11 cm, and nothing but the basket to protect the back of the hand."],
              ["Blade", "11 to 17 mm wide, at least 4 mm thick at its root, and not longer than 88 cm."],
              ["The whole sabre", "Not longer than 105 cm, and at least 450 g in weight."],
              ["Point", "Blunted over the whole width of the blade, and at least 6 mm wide."],
            ],
          },
        ],
        figures: figures(1, 2),
      },
      {
        id: "grip",
        sections: [2],
        title: "The grip",
        hungarian: "A vívókard és annak fogása",
        pages: "8–9",
        body: [
          "Only the fingers hold the sabre, not the whole palm. At first it seems unnatural and weak, but only with this grip can the blade be guided exactly and surely.",
          {
            list: [
              ["Where", "As near the centre of gravity as possible, so that the weight is felt less."],
              ["The ball of the hand", "The grip lies on it, which gives the cuts a point of support, and is almost wedged in between it and the thumb."],
              ["The thumb", "Propped on the back of the grip, not laid on completely: that lets you put out more strength."],
            ],
          },
          "Beginners say that the sabre is easier to lose like this. It is not: with any grip it turns out of the hand if a beat strikes the flat of the blade toward the open part of the hand.",
          "The Hungarian sabre, with its thicker grip, is held in the same way, with a stronger support on the ball of the hand. In every grip the most important thing is that the thumb never slips off the back.",
        ],
        figures: figures(3, 4),
      },
    ],
  },
  {
    title: "Chapter II. The stance and the foot movements",
    sections: [
      {
        id: "first-position",
        sections: [3],
        title: "The first position and the fencing line",
        hungarian: "Felállás; Vívóvonal",
        pages: "10",
        body: [
          motions(posture("firstPosition")),
          "Facing the opponent, the sabre in the hand (in Italian, prima posizione):",
          {
            list: [
              ["Feet", "The heels touch and the feet stand at 90° to each other, the right foot pointing straight at the opponent."],
              ["Body", "Naturally upright, half sideways, the left shoulder pressed back and the right hip drawn in a little."],
              ["Sabre", "Held with the arm stretched out in front of the right thigh, the edge to the right, its point straight in front of the right foot, a span from the ground."],
              ["Left hand", "Holds the mask, at the left side of the chest."],
            ],
          },
          { title: "The fencing line" },
          "The imaginary straight line that joins the toes of the right feet of the two opponents. In the foot movements the fencer must not leave it, but for one exception: the jump aside.",
        ],
        figures: figures(5),
      },
      {
        id: "salute",
        sections: [3],
        title: "The salute",
        hungarian: "Tisztelgés",
        pages: "10–11",
        body: [
          motions(movement("salute", "Simple"), movement("salute-audience", "With an audience")),
          "Fencing, and every exercise, begins with the salute, from the first position:",
          {
            steps: [
              "With the edge to the right and the arm stretched out, raise the sabre level to the height of the shoulder. This is the sabre in the high line.",
              "Bend the arm and raise it upright, so that the edge is to the left and the basket comes to the right of the right eye.",
              "Lower it again, stretching it out level.",
              "Turn the edge to the right again and go back to the first position.",
            ],
          },
          "This is the simple salute. If there is an audience, do not go back after the third movement: raise the sabre again as in the second, and stretch it out to the left; raise it in the same way again and, turning the edge to the right, stretch it out to the right; and then go back to the first position.",
        ],
        figures: figures(6),
      },
      {
        id: "fencing-stance",
        sections: [3],
        title: "The fencing stance: the tierce guard and the seconde guard",
        hungarian: "Vívóállás",
        pages: "11–13",
        body: [
          motions(movement("fencing-stance", "Taking the stance"), posture("tierceGuard"), posture("secondeGuard")),
          "The fencing stance is the position of body and sabre in which you are ready for the attack and for the defence alike. A good one makes the attack easy, exposes as little of the body as possible, protects the arm and what is nearest to the opponent, and with its point prevents a direct attack.",
          "It is taken from the first position in two counts:",
          {
            steps: [
              "Bring the sabre into the high line.",
              "Bend the knees until they come over the toes, then carry the right foot two foot-lengths straight forward, the bearing of the body unchanged, and put it down with a light stamp of the heel.",
            ],
          },
          "The left foot now stands at a right angle to the fencing line and touches it with the heel; the right foot touches it with its inner edge. The stamp is called the signal (appell): it makes sure that the stance is right, and lets the opponent know that you are ready.",
          {
            list: [
              ["The tierce guard", "Bend the arm at the elbow so that the forearm is level, the point is directed at the opponent's right eye and the edge is to the right and down. It covers the hand and the outer face, and is equally fit for attack and defence. Elementary schooling mostly starts from it, so “guard” or “position” by itself means this one."],
              ["The seconde guard", "The body and the feet are the same. The forearm is level again, but turned up at the elbow so that the edge is to the right and up, and the point is directed at the opponent's hip. The shoulder is easy, the arm lightly bent. It is the better start if you want to put the weight on defence."],
            ],
          },
          "How much the point does to hold the opponent off is seen best with the sabre in the high line: no direct cut can reach you then without the opponent running on to it.",
          { note: "The book says that the word guard is mostly used for how the sabre is held, and fencing stance for the bearing of the body." },
        ],
        figures: figures(7, 8, 9, 10),
      },
      {
        id: "distance",
        sections: [3],
        title: "The fencing distance",
        hungarian: "Vívótávolság",
        pages: "13–14",
        body: [
          "The two fencers take the first position so far apart that the points of their sabres just touch when both are in the high line. In the fencing stance their blades then cross in the upper third.",
          {
            list: [
              ["Regular or long", "This one. The opponent cannot be reached from the fencing stance; you must come nearer first."],
              ["Middle", "One step forward. The opponent's hand can be reached, but not the body, except by means of the lunge."],
              ["Close", "Another step forward. Under regular circumstances it is to be avoided, since the lunge reaches the body from the middle distance."],
            ],
          },
        ],
      },
      {
        id: "steps-and-lunge",
        sections: [3],
        title: "The step and the lunge",
        hungarian: "Előre-lépés; Kitörés; Hátra-lépés",
        pages: "13–15",
        body: [
          motions(movement("steps", "Steps"), movement("lunges", "Lunges")),
          { title: "The step forward" },
          { commands: ["Forward!", "Marchez!"] },
          "With the upper body unchanged, step forward with the right foot, about a foot-length, on the heel; then with the left by as much, and put the weight on it with a light stamp. It can be shorter or longer as needed, but must always be surprising and quick.",
          { title: "The lunge" },
          { commands: ["Fendez-vous!", "Affondo!"] },
          "Stretch the left leg suddenly at the knee and at the same time, with the upper body unchanged, step forward about two feet on the heel with the right foot. The right shin stays upright, and the feet stand to the fencing line as they did.",
          "Then go back at once: the heel of the right foot is the brake, the muscles of the left thigh pull the body back, and the right foot is put down with a light stamp. The fencing stance, says the book, is the fencer's castle.",
          { title: "The step back" },
          { commands: ["Back!", "Rompez!", "Rompez la mesure!"] },
          "Step back a foot-length with the left foot, the body held unchanged, and bring the right back by as much, with a light stamp of the heel.",
        ],
      },
      {
        id: "rushes",
        sections: [3],
        title: "The rush: the step-rush and the jump-rush",
        hungarian: "Lépés-roham; Ugrás-roham",
        pages: "15–16",
        body: [
          motions(movement("rushes")),
          "To attack from the long distance you take a step or a jump forward, and then lunge. The book calls the two together a rush.",
          {
            list: [
              ["The step-rush", "In French marche forcée, in Italian pattinato. After the step of the right foot carry the left after it quickly and, together with its stamp, stretch it springily at once. Its rhythm is long, very short, long."],
              ["The jump-rush", "In Italian balestra. Jump with both feet at once, the body unchanged; the right foot touches the ground a moment earlier, and the left stretches springily as it lands, into the full lunge. Done well, it takes no more time than the simple lunge."],
            ],
          },
          "The right foot can add to the lunge with a stamp of its sole, but then the body easily loses its balance: a right foot put down close to the left, and not in its place, ends in a stumble. You must be able to stop a rush even after the jump.",
          "In both, the right foot may also go further than a foot-length: the stance is then somewhat wider, and the lunge quicker. Vary these movements: the length of the step, the jump and the lunge always depends on how far the opponent is.",
        ],
      },
      {
        id: "going-back",
        sections: [3],
        title: "Going back, going on, and the jump aside",
        hungarian: "Hátra-kitörés; Kettős hátra-lépés; Hátra-ugrás; Ismételt kitörés; Ismételt roham; Beugrás",
        pages: "16–18",
        body: [
          {
            list: [
              ["The lunge back", "On the command “Echappez!”, against an opponent who rushes at you. You come into the position of the lunge by stepping back with the left foot until its knee is stretched, and go back into the stance backward, as from the lunge."],
              ["The double step back", "In Italian doppio passo indietro. Pull the head and the body back vigorously, bring the right foot back past the left heel and put it down two foot-lengths behind it; then carry the left back into the regular stance, and stamp lightly with the right heel."],
              ["The jump back", "In Italian salto indietro. Pull the head and the body back and jump with all your strength, mainly from the left leg. While both feet are in the air the right is thrown back behind the left, about two foot-lengths, and the left into its place in the stance. Then stamp lightly with the right heel."],
              ["The repeated lunge and rush", "Against an opponent who goes far back. Rise from the lunge forward, drawing the left foot after the right to its place in the stance, and lunge again at once or, if need be, make a whole rush."],
              ["The jump aside", "In Italian inquartata, the only movement that leaves the fencing line. Jump so that the right foot falls a foot forward on the line and the left comes at 45° to the right of it, the left shoulder pulled back vigorously."],
            ],
          },
          { title: "When to jump back" },
          "Mostly to forestall an attack with a cut at the arm, like the lunge back. Pupils jump too early, and the cut falls short; so Arlow asks for a half-lunge with the cut first, and the jump from that. It also gains time to make a loosened grip firm, or when the sabre is lost, and in a duel it gives the seconds room to step between. Without a reason it is a great fault, since it uses up the room behind you.",
          "In a duel, and mostly in competitions, the fencers are placed with one step between their points. Take one or two steps forward at once on “On!”: it has its effect on the opponent, and gains you the room behind.",
          { note: "Of these, the lunge back and the repeated lunge can be seen in motion, with the lunge. The double step back, the jump back and the jump aside cannot yet: the figures of this page do not cross their feet or step off the line." },
        ],
      },
      {
        id: "foot-exercises",
        sections: [3],
        title: "The commands for practising the feet",
        hungarian: "Lábmozdulatok",
        pages: "18",
        body: [
          "All the foot movements are made on the fencing line, the feet always standing to it as in the fencing stance. Practise them without a sabre first, the hands on the hips; later stretch out the right hand as if there were a sabre in it in the tierce guard.",
          { title: "I" },
          { commands: ["First position!", "Salute: one!", "Two!", "Three!", "Four!", "Fencing stance: one!", "Two!"] },
          { commands: ["Step forward!", "Step back!", "Repeat: one!", "One!", "One!", "Signal!", "Double signal!"] },
          { commands: ["Lunge: one!", "Lean back!", "Lean forward!", "Repeat!", "Halt!", "Fencing stance!"] },
          { commands: ["Lunge back: one!", "Fencing stance: two!", "At ease!"] },
          { title: "II" },
          { commands: ["First position!", "Fencing stance!", "Lunge: one!", "Jump back!", "Lunge!"] },
          { commands: ["Step-rush: one!", "Two!", "Three!"] },
          { commands: ["Jump-rush: one!", "Two!", "Three!"] },
          { commands: ["Step-rush!", "Jump-rush!", "Lunge back!"] },
          { commands: ["Repeated lunge back: one!", "Two!", "One!", "Two!"] },
          { commands: ["Repeated lunge: one!", "Two!", "One!", "Fencing stance!"] },
          { commands: ["Lunge: one!", "Fencing stance and lunge: one!", "Repeat!", "Fencing stance!"] },
          "In “Fencing stance and lunge” the right foot is put down only in passing.",
          { title: "III" },
          { commands: ["Step-rush and repeated lunge!", "Step-rush and repeated step-rush!", "Step-rush and repeated jump-rush!", "Jump-rush and repeated lunge!", "Jump-rush and repeated step-rush!", "Jump-rush and repeated jump-rush!", "At ease!"] },
          { commands: ["Step back and lunge back!", "Step back and lunge!", "Step back and jump-rush!", "Step back!", "Step back!", "Double step back!", "Jump back!", "Jump back!", "Jump aside!", "At ease!"] },
        ],
      },
    ],
  },
  {
    title: "Chapter III. The sabre movements",
    sections: [
      {
        id: "lines-and-hand",
        sections: [4],
        title: "The lines, the hand positions and the openings",
        hungarian: "Felső vonal; alsó vonal; kézállás; rések",
        pages: "19–20",
        body: [
          motions(posture("highLine")),
          "The sabre exercises begin right at the start of the teaching. The foot exercises tire the pupil in any case, and the legs rest while the arm works.",
          {
            list: [
              ["The high line", "The right arm and the sabre are stretched out level over the fencing line, the point in front of the right shoulder."],
              ["The low line", "The stretched arm slants down, so that the point stands in front of the hip."],
            ],
          },
          { title: "The hand positions" },
          "They go by which way the edge faces.",
          {
            table: {
              head: ["Hand position", "The edge faces", "On this page's hand slider"],
              rows: [
                ["First", "up", "1st"],
                ["Second", "right", "2nd"],
                ["Third", "down", "3rd"],
                ["Fourth", "left", "4th"],
                ["1/2, 2/3, 3/4, 4/1", "between the two they are named for", "1/2, 2/3, 3/4, 4/1"],
              ],
            },
          },
          { title: "The openings" },
          "Cuts and thrusts may be directed at the whole upper body from the hips up, with the head, the arms and the hand. The openings are the upper, lower, outer and inner ones, counted from the opponent's outstretched right arm. The cuts go to the head from above, the outer (right) and the inner (left) side of the face, the side, the chest and the belly, and to the hand and the arm, upper, lower, outer and inner. By the side the right one is always meant, under the arm that wields the sabre.",
        ],
      },
      {
        id: "how-to-swing",
        sections: [4],
        title: "The cuts, and how the sabre is swung",
        hungarian: "Egyenes vágás; lendített vágás; lendítési gyakorlatok",
        pages: "20–22",
        body: [
          {
            list: [
              ["A direct cut", "Reaches the opponent's body from a given position by the shortest way."],
              ["A swung cut", "First goes round the opponent's sabre standing in the way: in a circle, the circular swing, or in a straight line, the straight or coupé swing."],
            ],
          },
          "Begin with the swing exercises (in French moulinets, in Italian molinelli), which give the guiding of the sabre its exactness and roundness. They are cuts into the air with enlarged movements, and through them you learn the school of the cuts and even of the parries.",
          { title: "From the elbow, not from the wrist" },
          "The wrist moves in every direction, so a cut swung from it cannot be braked once it has begun, least of all with a heavier sabre. The forearm moves in one direction only, and always finds a brake at the elbow. That it moves less is no drawback: by turning the upper arm you can cut in every direction all the same, and the strength of the fingers is left for the grip. The wrist is not put out of use, but its use comes later.",
          { title: "What to watch in every swing" },
          {
            steps: [
              "Hold the sabre by the rules during the whole movement: easily, the fingers pressing most in the last moment of the cut. The forearm is braked at the elbow just where the sabre touches the imagined body.",
              "The body and the right shoulder are still, and the muscles of the shoulder do not tense. The upper arm, lightly raised, gives the direction by its turning. The sabre is as it were fused with the forearm, at an obtuse angle.",
              "The arm moves like a pendulum: the weight of the sabre carries the forearm forward, with only the muscles that are needed, and faster toward the end.",
            ],
          },
          { note: "The book prints “moulinées”." },
        ],
      },
      {
        id: "head-swings",
        sections: [4],
        title: "The swing exercises for the head cut: A, B and C",
        hungarian: "Lendítési gyakorlatok, A), B), C)",
        pages: "21–23",
        body: [
          motions(movement("swing-head-straight", "A) Straight"), movement("swing-head-inside", "B) Inside"), movement("swing-head-outside", "C) Outside")),
          "They are done from the first position or from the fencing stance, and always start in the high line and the third hand position. Each has two counts.",
          {
            list: [
              ["A) With a straight (coupé) swing", "One: bend the arm at the elbow and raise the forearm and the sabre upright beside the right temple. Two: stretch it out vigorously, the edge down, at the head of the imagined opponent."],
              ["B) With a swing on the inside", "One: the hand passes into the first position and the point goes down with the forearm; raise the elbow out to the right and describe a circle with the forearm from it, turning the edge back, until the fist is over the left temple. You see out under the arm during the whole movement. Two: turn the forearm on in the same circle, the elbow staying in its place as its centre, and stretch the arm like a cut at the head."],
              ["C) With a swing on the outside", "One: turn the edge to the left and up (4/1), bend the arm and let the point down on the outside, turning the elbow to the right and up until the edge faces up and the hand is toward the right temple. Two: turn the forearm on in its circle and stretch it out springily, the edge down, at the head."],
            ],
          },
          { note: "For the first count of A the book points to Fig. 11 as well, and the caption names both exercises. But the blade in it hangs back and down behind the head, as in C, and is not upright. In Fig. 11 the fencer is seen from behind. A footnote in the next chapter, on p. 32, warns that Fig. 12 shows the exercise and not the cut: the head cut itself is not carried right over the head." },
        ],
        figures: figures(11, 12),
      },
      {
        id: "body-swings",
        sections: [4],
        title: "The swing exercises for the face, the side, the chest and the belly: D to G",
        hungarian: "Lendítési gyakorlatok, D), E), F), G)",
        pages: "22–25",
        body: [
          motions(movement("swing-outer-face", "D) Outer face"), movement("swing-side", "E) Side"), movement("swing-inner-face", "F) Inner face"), movement("swing-chest-and-belly", "G) Chest and belly")),
          {
            list: [
              ["D) The outer face", "One: bend the arm and raise the elbow outward to the right, bringing the forearm and the sabre level, the hand in front of the neck. Two: with the upper arm still, stretch the elbow springily at the outer face, the edge slightly up, so that the point comes into the high line."],
              ["E) The side", "As D, only that the level forearm and the sabre are brought to the height of the breastbone, and stretched out from there at the side. The edge is slightly up again, and the sabre has come into the low line."],
              ["F) The inner face", "One: bend the forearm and turn the elbow up to the left as far as possible, bringing it level to the right side of the head. Two: stretch it out like a cut at the inner face, with the help of the wrist and a bend of the waist, the edge to the left (fourth position)."],
              ["G) The chest and the belly", "Just like F, but on the second count the sabre and its edge slant to the left and down for the chest (3/4), and to the left and up for the belly (4/1)."],
            ],
          },
          { title: "Joined with each other" },
          "At first the exercises are done in two counts, always from the third hand position. Later they are joined, for example:",
          {
            steps: [
              "To the head, with an inner and an outer swing in turn, without a break.",
              "To the head, the outer face and the side, without a break.",
              "To the head with an inner swing, to the belly, and to the head with an outer swing.",
            ],
          },
          "Practise the swings from the first position first, then from the fencing stance, and lastly with the lunge. The parries, the book says, are nothing other than cuts made in front of the opponent's cut, so these exercises are practice for the parries too.",
          { note: "In Fig. 14 the blade slopes down to the left hip, though the text calls it level. In Fig. 15 the fencer is seen from behind; the elbow is out on the right and not up to the left, and the blade hangs back behind the shoulders." },
        ],
        figures: figures(13, 14, 15),
      },
    ],
  },
  {
    title: "Chapter IV. Approaching the opponent",
    sections: [
      {
        id: "invitations",
        sections: [5],
        title: "The five invitations",
        hungarian: "Invitó",
        pages: "26–28",
        body: [
          motions(movement("invitations")),
          "Every guard covers some parts of the body and leaves others open: these are the opening. A simple attack goes at it, straight or by going round the arm and the sabre.",
          "So you can lead the opponent's attack: cover one part of the body specially, and open another. The opponent will almost surely attack there, and you wait for it with the fitting answer. A position of the sabre that does this is an invitation. It is the same as the parry of its name; but in the invitation the sabre rests and waits, and in the parry it moves in front of a cut or a thrust already begun. It must be taken just as exactly, for if the opponent attacks where it covers, it becomes the parry.",
          {
            table: {
              head: ["Invitation", "Covers", "Gives away"],
              rows: [
                ["Prime", "the inner side: inner face, chest, belly", "the side, the outer face, the arm"],
                ["Seconde", "the side", "the whole head and the inner side"],
                ["Tierce", "the outer side of the head, the arm", "the head, the inner face, the chest, the belly, the side"],
                ["Quarte", "the inner side of the body", "the head and the whole outer side"],
                ["Quinte", "the head from above", "the side and the inner openings"],
              ],
            },
          },
          {
            list: [
              ["Prime", "The fist in front of the left shoulder, the sabre downward, its edge to the left and forward (1/4). The elbow is turned up and the arm almost stretched; you see out over it."],
              ["Seconde", "The arm easily stretched as in the seconde guard, the fist somewhat to the right at the height of the armpit, the edge to the right and up (1/2), the sabre downward and its point a span to the right of the opponent's side."],
              ["Tierce", "The tierce guard, only that the point is not in the line but a span to the right of it. The edge to the right and a little down (2/3)."],
              ["Quarte", "The forearm level as in the tierce guard, but brought all the way in front of the left side; the point at the height of the eye, somewhat to its left, the edge to the left and forward (3/4)."],
              ["Quinte", "The fist at the height of the right temple, the arm bent a little at the elbow, the sabre level with its point to the left and forward, the edge up (1st)."],
            ],
          },
          "During the step forward two invitations can be joined. Holding the sabre straight out counts as an invitation as well: level at the opponent's eye, in the high line, or slanting down at the side, in the low line. It makes the opponent remove the blade by force.",
          { note: "For quinte the book prints that the sabre is bent a little at the elbow; it must mean the arm. The prime's 1/4 is the 4/1 of the chapter before." },
        ],
        figures: figures(16, 17, 18, 19, 20),
      },
      {
        id: "binds",
        sections: [5],
        title: "The bind, the change and the contact",
        hungarian: "Kötés; átmenet; érintkezés; ujjak érzése",
        pages: "28–30",
        body: [
          motions(posture("primeInvitation"), posture("secondeInvitation"), posture("tierceInvitation"), posture("quarteInvitation"), posture("quinteInvitation")),
          {
            list: [
              ["The bind", "An invitation made in such a way that on its path your sabre presses the opponent's, held in the line, out of its place, and so opens an opening by force. Press with the middle or the strong of your blade on the weak of the other."],
              ["The change", "Going round the opponent's blade in a circle with your point first, above or below, if the bind needs it."],
              ["The contact", "The blades only touch, without pressure, mostly when both fencers seek full cover in guard."],
              ["The feeling of the fingers", "What bind and contact give: you perceive not only with the eye but through the nerves of the arm."],
            ],
          },
          { title: "When a change is needed" },
          {
            steps: [
              "To make a prime bind on a seconde bind, your own or the opponent's, or from the seconde guard.",
              "To make a quarte bind on a tierce bind, your own or the opponent's, or from the tierce guard.",
              "To make a seconde bind against the seconde guard, or a sabre in the low line, from your own seconde invitation or prime bind.",
              "To make a tierce bind against the tierce guard, or a sabre in the high line, from your own tierce invitation or quarte bind.",
            ],
          },
          "The change goes over the opponent's sabre into the prime and seconde binds, and under it into the tierce and quarte binds.",
          "The bind wins you the initiative: the opponent can only resist, yield or evade, movements that you know beforehand, and is often drawn into an attack that is forced and not thought through.",
          { title: "Three ways to approach" },
          { steps: ["In guard, with contact or without it.", "With an invitation.", "With a bind."] },
          "Then follows the most important part of the phrase, which is the fencing until a valid hit falls: to touch the opponent with a cut or a thrust. The simple ones are the simple attacks. Every touch of the upper body, with the head and the arms, counts, be it with the edge, the back edge or the point.",
        ],
      },
    ],
  },
];

/** Every section of the book the page has, in the book's order. */
export const BOOK_SECTIONS = CHAPTERS.flatMap(({ sections }) => sections);
