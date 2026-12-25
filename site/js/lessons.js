// Leszák Károly's Útmutatás a kardvívás csoporttanításához ("Guide to Teaching Sabre Fencing in a Group", Budapest 1913), as
// the Book knowledge tab has it: its chapters, from the translation in sources/utmutatas-1913. The book is a course of 77
// lessons for a class and has no pictures.
//
// The words are this page's own, short and plain, but nothing the book says is left out. The exercises are the translation's,
// cell for cell (lesson-exercises.js), and the tests hold the lessons, the pages, the commands and the exercises to it. What
// the book leaves open, or prints by mistake, is in a `note`, apart from what it says.
//
// The book describes no posture and hardly a movement: the author's book of 1906 has done that. So what is seen in motion here
// is in part that book's: its postures, and its scenes, by their ids (`from1906`). The lessons' own are in lesson-scenes.js.

import { LESSONS } from "./lesson-exercises.js";

// What a part says is a list of blocks, as book.js has them. A part has the numbers of its lessons (`sections`, with `unit` to
// say that they are lessons), its name in English and in Hungarian, and the book's pages.
export const FIGURES = {};
export const SCENE_FIGURES = {};

const posture = (pose) => ({ pose });
const from1906 = (id, name) => ({ scene: `book-${id}`, name });
const movement = (id, name) => ({ scene: `lesson-${id}`, name });
const motions = (...targets) => ({ motions: targets });
const range = (first, last = first) => Array.from({ length: last - first + 1 }, (_, i) => first + i);

// ---------- The exercises ----------
//
// An exercise has the number of its lesson and its own: "17.1" is the first of Lesson 17. A row that goes on with the exercise
// above it, after what is there, says "then".
const numbered = (lesson, no) => (no ? `${lesson}.${no}` : "then");
const table = (kind, head) => (first, last) => {
  const rows = range(first, last).flatMap((lesson) => (LESSONS[lesson]?.[kind] ?? []).map(([no, one, other]) => [numbered(lesson, no), one, other]));
  return { table: { head: ["No.", ...head], rows } };
};
const withTheMaster = table("pupil", ["The master", "The pupil"]);
const attackAndDefence = table("defender", ["The attacker", "The defender"]);
/** The exercises that the book sets across both columns, each by its number. */
const together = (first, last) => ({ list: range(first, last).flatMap((lesson) => (LESSONS[lesson]?.together ?? []).map(([no, what]) => [numbered(lesson, no), `${what}.`])) });

/** How long something lasts from lesson to lesson, in words: "15 minutes in Lessons 47–50 and 10 in Lesson 51". */
function lasting(key, first, last) {
  const runs = [];
  for (const lesson of range(first, last)) {
    const minutes = LESSONS[lesson]?.[key];
    if (minutes === undefined) continue;
    const run = runs.find((one) => one.minutes === minutes);
    if (run) run.lessons.push(lesson);
    else runs.push({ minutes, lessons: [lesson] });
  }
  if (runs.length === 1 && runs[0].lessons.length === last - first + 1) return runs[0].minutes === true ? "with no time given" : `${runs[0].minutes} minutes`;
  const listed = ({ lessons }) => (lessons.length > 2 && lessons.at(-1) - lessons[0] === lessons.length - 1 ? `Lessons ${lessons[0]}–${lessons.at(-1)}` : `Lesson${lessons.length > 1 ? "s" : ""} ${lessons.join(", ").replace(/, (\d+)$/, " and $1")}`);
  // No stretch of lessons that a part tells of has more than two.
  return runs.map((run, i) => `${run.minutes === true ? "no time given" : `${run.minutes}${i ? "" : " minutes"}`} in ${listed(run)}`).join(", and ");
}
const times = (first, last = first) => {
  const free = range(first, last).some((lesson) => LESSONS[lesson]?.free !== undefined);
  return `On command, foot exercises with sabre swings: ${lasting("minutes", first, last)}.${free ? ` Free fencing at the end: ${lasting("free", first, last)}.` : ""}`;
};

const lessons = (first, last, { title, hungarian = [], pages, body }) => ({
  id: last > first ? `lessons-${first}-${last}` : `lesson-${first}`,
  sections: range(first, last),
  unit: "Lesson",
  title,
  hungarian: [`${first === last ? first : `${first}–${last}`}. vívóóra`, ...hungarian].join("; "),
  pages,
  body,
});

const INVITATIONS = ["tierce", "seconde", "prime", "quarte", "quinte"];

export const CHAPTERS = [
  {
    title: "The book",
    sections: [
      {
        id: "foreword",
        sections: [],
        title: "Why teach in a group",
        hungarian: "Előszó",
        pages: "3–4",
        body: [
          "Útmutatás a kardvívás csoporttanításához, “Guide to Teaching Sabre Fencing in a Group”, is by Leszák Károly, the author of Kardvívás (1906). The Association of Hungarian Fencing Masters reviewed it and published it in Budapest in 1913. It is for the master, not for the pupil: a plan of 77 lessons, from the grip of the sabre to a competition.",
          { title: "What the foreword says" },
          {
            list: [
              ["The difficulty", "With the troops, in clubs and in schools there are barely two or three hours of sabre a week, and 15 or 20 pupils or more in one hour. Taking them on the blade one by one, the master would be in a very difficult position."],
              ["The answer", "Place the pupils in a group, and have them do the sabre and foot exercises they have been shown on command, all at once."],
              ["Everyone works", "In a group each pupil works for almost the whole hour without getting too tired. Taught alone, a beginner would hardly stand ten minutes, and ten minutes are not enough."],
              ["What it is for", "Sabre is not learned only for duels. It is beautiful movement of the body, and sport."],
              ["Many opponents", "Working with someone else from lesson to lesson, the pupils do not become one-sided. They meet good and bad habits already in school fencing, and learn to adapt to them."],
              ["Interest", "Pupils whose interest is awake come with love, and can hardly wait for the next exercise, as they notice their own progress."],
              ["The whole of sabre", "Strictly speaking it is five cuts, one thrust and five parries. Joined to the foot exercises, step by step and in various forms, they give all the phrases of school and free fencing."],
              ["Why 77", "That many are just enough for a proper result in a season of seven months. If there is less time, two lessons can be done in one hour."],
              ["A plan", "The teaching succeeds only by a well worked-out plan, with exercises that have proved themselves, joined to one another step by step. There was none, and this book is meant to be it."],
            ],
          },
          { note: "The book does not say which five cuts it counts. The lessons cut at six places: the head, the outer face, the chest, the side, the belly, and the hand or arm." },
        ],
      },
    ],
  },
  {
    title: "How to teach a class",
    sections: [
      {
        id: "class",
        sections: [],
        title: "The class, and the master–pupil method",
        hungarian: "Az oktatás módja",
        pages: "5–6",
        body: [
          "In a large hall the pupils stand facing one another in two open rows that use its whole length and width. In a smaller one they can stand in rows of four, or perhaps six. So each has room, nobody is in another's way, and the master sees everyone when giving the commands.",
          "They stand face to face so that they see one another's movements, pick up a good bearing and a good way of guiding the sabre from those opposite, and compete with them in speed and in doing the exercise rightly.",
          {
            list: [
              ["On command", "As far as the tenth lesson the master commands through the whole hour, and after that for 30 minutes, later 20, and in the end perhaps only 10. The legs and the arm have to be made ready before school fencing."],
              ["After that", "The rest of the hour is for school fencing, for the introduction to free fencing, and for free fencing."],
            ],
          },
          { title: "The master–pupil method" },
          "The master shows a phrase with one well-practised pupil, and then the pupils go through it in pairs. One of the two is the instructor: standing comfortably, this one gives the commands, finds the mistakes and corrects them. The instructor learns the good movements from the other, and learns to teach as well, so that the pupils can practise in their free time without the master. They change about, so that it is not always the same opponent.",
          "At least three or four phrases go to each lesson. When they are shown, the pupils stand round the master in a circle.",
        ],
      },
      {
        id: "towards-free-fencing",
        sections: [],
        title: "Toward free fencing",
        hungarian: "Az oktatás módja",
        pages: "6",
        body: [
          "The master's work succeeds only if the pupils can be brought to free fencing. The book does it in two stages.",
          { title: "The introduction: attacker and defender" },
          "It begins when the pupils can do the simple cut, the thrust, the blade attacks, the simple and double parries and the feint attacks quickly enough. Both work from the fencing stance.",
          {
            list: [
              ["The attacker", "Makes the set phrases as fast as possible, and tries at all costs to hit with the first intention."],
              ["The defender", "Stands with the back to the wall. Tries to recognise the real cut, to parry it at the last moment, and to hit with a quick riposte before the attacker is up from the lunge and gains ground."],
              ["Changing over", "When the attacker gets tired, the two change roles."],
              ["Only simple attacks", "The attacks are the simplest possible, and quick. Against double feints, or feints after a blade attack, a defender at the wall would hardly manage."],
            ],
          },
          { title: "Free fencing" },
          "It begins when the pupils are practised enough in the simple cuts, the blade attacks, the simple feints, the fore-cuts, the stop thrusts, the second intention and the parries.",
          {
            steps: [
              "The pupils stand in a circle, and two skilful ones come out, salute each other from the long fencing distance, take up the fencing stance and begin.",
              "The master talks over with the pupils the faults that occur, and tells them the rules, such as where the “Volt” counts when both are hit.",
              "The pairs then use the middle of the hall in its full length, so that they can move forward and back without being in one another's way.",
              "At certain intervals the pairs change, so that each pupil meets at least two or three opponents in the hour.",
            ],
          },
          { note: "“Volt”, literally “was”, is presumably what a fencer calls to own to a hit. The book does not explain it. A fore-cut is a cut into the opponent's attack, usually at the hand or the arm." },
        ],
      },
      {
        id: "words",
        sections: [],
        title: "What the words mean now",
        hungarian: "A tananyag felosztása",
        pages: "7",
        body: [
          "The names of the actions are nearly the same as in the author's Kardvívás of 1906. A few have been replaced with words that were in general use.",
          {
            table: {
              head: ["In 1906", "In these lessons"],
              rows: [
                ["hárítás, parry", "védés, parry"],
                ["ellen-, counter-", "kör-, circular"],
                ["félellen-, half-counter-", "félkör-, half-circular"],
                ["counter-parry", "circular parry"],
                ["half-counter-parry", "half-circular parry"],
                ["counter-tierce beat", "circular tierce beat"],
                ["disengage thrust (váltószúrás)", "evading thrust (kitérő szúrás)"],
                ["evading thrust, cavazione in tempo (kitérő szúrás)", "evading thrust into the tempo (kitérő szúrás a tempóba)"],
              ],
            },
          },
          "Counter-time (ellentempó, controtempo) has kept its name. Nothing else that matters has changed.",
          { note: "So the same two words mean different things in the two books. The “evading thrust” of these lessons is the “disengage thrust” of 1906, and the “evading thrust” of 1906 is made into the tempo here." },
        ],
      },
    ],
  },
  {
    title: "Lessons 1–9: on command",
    sections: [
      lessons(1, 1, {
        title: "The first lesson",
        pages: "7–8",
        body: [
          "Before the pupils get a sabre, say a few words about how to behave in the hall, and that nobody fences without a mask and a fencing jacket.",
          {
            steps: [
              "Call them together in a circle, say what sabre fencing is worth, and show the grip.",
              "Show the parts of the sabre and what each is for.",
              "Place the pupils facing one another in two open rows.",
            ],
          },
          motions(posture("basicStance"), posture("atEase")),
          "Show the basic stance, and begin the commands. Then show the sabre attitudes.",
          { commands: ["Basic stance!", "At ease!"] },
          motions(from1906("short-swings", "The short swings")),
          { title: "The first swings" },
          "The short swing to the face, the short swing to the side and the short swing to the head.",
          motions(from1906("steps", "The step forward and back")),
          { title: "The first steps" },
          "The arm soon tires of the swings, above all at the beginning. So lay the sabre on the ground and go over to the feet, with the hands on the hips: the fencing stance, and the step “forward!” and “back!”.",
          { note: "The swings and the steps that play here are the 1906 book's, which these lessons take as known. The steps are shown with the sabre in tierce position." },
        ],
      }),
      lessons(2, 3, {
        title: "Circular swings and the lunge",
        pages: "8",
        body: [
          "Each of these lessons first repeats what has been learnt so far, and then has something new.",
          motions(from1906("inner-swings", "Inner swings"), from1906("outer-swings", "Outer swings")),
          { title: "Lesson 2" },
          "From the fencing stance the knees bend deeply, and come up into the fencing stance again. The new swings are circular: inner to the head, inner to the side, and outer to the head.",
          motions(from1906("lunges", "The lunge"), from1906("knees-and-lean", "Knees and lean")),
          { title: "Lesson 3" },
          "The circular swing to the chest. The lunge without the sabre, the hands on the hips. Leaning back and forward in the lunge. And the tierce position, in the basic stance.",
          { note: "Lesson 3 does not say whether the swing to the chest is an inner or an outer one. In the 1906 book it is an outer one. The movements that play here are that book's." },
        ],
      }),
      lessons(4, 7, {
        title: "The positions, the cuts and the salute",
        pages: "9",
        body: [
          "From Lesson 4 on the sabre is always in the hand. Each lesson again begins with what has been learnt so far.",
          motions(movement("first-commands", "The commands of Lesson 4")),
          { title: "Lesson 4" },
          "The sabre goes into tierce and the feet into the fencing stance, each to its count. Before every lunge the arm is stretched out.",
          { commands: ["Tierce – one!", "Fencing stance – two!"] },
          { commands: ["Arm extended for the thrust – one!", "Lunge – two!", "Tierce – one!", "Fencing stance – two!"] },
          "Then the head cut with a lunge:",
          { commands: ["Swing for the head cut – one!", "Lunge and head cut – two!"] },
          motions(posture("tierce"), posture("seconde"), posture("quinte"), posture("quarte")),
          { title: "The positions" },
          "Each lesson adds a position, learnt in the basic stance, and new cuts made from the fencing stance with a lunge.",
          {
            table: {
              head: ["Lesson", "New position", "Cuts with a lunge"],
              rows: [
                ["4", "tierce, and the fencing stance after it", "head"],
                ["5", "seconde", "outer face"],
                ["6", "quinte", "side, head, outer face"],
                ["7", "quarte", "chest, head, outer face"],
              ],
            },
          },
          "Lesson 7 also has the step forward and thrust, with a lunge, to the command “one – two”.",
          motions(from1906("salute", "The salute")),
          { title: "The salute" },
          "In Lesson 5 comes the salute in six counts.",
          { note: "The lessons do not describe the salute. The one that plays here is from the 1906 book (§18), which has six numbered movements." },
        ],
      }),
      lessons(8, 9, {
        title: "Parry swings, and the step with a cut",
        pages: "10",
        body: [
          motions(from1906("parry-swings-tierce", "Parry swings from tierce")),
          { title: "Parry swings" },
          "Lesson 8 adds the prime position, in the basic stance, and with it the pupils have all five. Going over in the basic stance from one position into another is called a parry swing. From tierce there are four:",
          { commands: ["Seconde – one!", "Quinte – one!", "Prime – one!", "Quarte – one!"] },
          { note: "The scene is from the 1906 book, where the parry swings are made in the fencing stance." },
          motions(posture("prime")),
          "The new position is prime.",
          motions(movement("step-and-cut", "Step forward and cut")),
          { title: "Step forward and cut" },
          "Lesson 8 has the step forward and head cut, to the command “one – two”. In the step the sabre stays in tierce until the left foot touches the ground.",
          "Lesson 9 has the step forward with the side cut, the chest cut and the outer-face cut, to the same command. At first it is done only from tierce, and later from quinte, quarte, prime or seconde.",
          motions(from1906("jumps", "The jumps")),
          { title: "The jump back" },
          "Lesson 9 ends with the jump back.",
        ],
      }),
    ],
  },
  {
    title: "Lessons 10–20: school fencing begins",
    sections: [
      lessons(10, 10, {
        title: "The first school fencing",
        pages: "10–11",
        body: [
          "From here on the hour begins with the foot and body exercises and the sabre swings on command, for 30, 20, 15 and later 10 minutes. The rest of it is school fencing. The pupils stand in a circle to be shown each phrase.",
          "Before school fencing begins, the master shows the short, the middle and the long fencing distance, speaks of the fencing line, and explains the master–pupil method. The pupils are also told that they have to salute before they fence.",
          motions(...INVITATIONS.map((invitation) => from1906(`simple-thrust-${invitation}`, `At ${invitation}`))),
          { title: "The thrust" },
          "The thrust must be practised most thoroughly, because nothing else gets fencers used to a long lunge. It is also the first school in guiding the sabre. Two pupils can practise these exercises by themselves.",
          withTheMaster(10),
          { note: "The table is the same as in §20 of the 1906 book, and the scenes are made from that." },
        ],
      }),
      lessons(11, 13, {
        title: "The first cuts at an invitation",
        pages: "11–12",
        body: [
          motions(from1906("direct-cuts-seconde", "At seconde"), from1906("direct-cuts-quinte", "At quinte"), from1906("direct-cuts-quarte", "At quarte")),
          "The master gives an invitation, and the pupil cuts into the opening. Each cut is made first without a lunge and later with one.",
          withTheMaster(11, 13),
          times(11, 13),
          { note: "The scenes are from the 1906 book (§21) and have all the cuts it lists at each invitation. The one exercise of Lesson 11, and of Lesson 12, has no number in the print. The chest cut of Lesson 13 has no word about the lunge." },
        ],
      }),
      lessons(14, 16, {
        title: "The first parries, and beats in the air",
        pages: "12–13",
        body: [
          motions(movement("swings-with-steps", "Swings with a step")),
          { title: "Swings joined to a step" },
          "By Lesson 14 the sabre swings can be joined to the foot movements. The swing goes before the step.",
          {
            list: [
              ["Forward", "“Seconde and step forward”, and “tierce and step forward”, each to “one!”."],
              ["Back", "“Quinte and step back”, and “quarte and step back”, each to “one!”."],
            ],
          },
          motions(movement("beats-in-the-air", "Beats in the air")),
          { title: "Beats without a blade" },
          "From Lesson 15 the pupils practise beats (batutta) with a step forward, naturally without touching a blade. The aim is that the pupil learns to set a limit to the beat.",
          {
            list: [
              ["Lesson 15", "From quinte: seconde beat, step forward, and outer-face cut with a lunge, to the command “one – two”."],
              ["Lesson 16", "From tierce: quarte beat, step forward, and outer-face cut with a lunge, to the same command."],
            ],
          },
          motions(from1906("simple-thrust-commands", "Thrusts with a step")),
          { title: "The exercises" },
          "The parries are first practised without a riposte, at the short fencing distance. Later the riposte is added, without a lunge.",
          withTheMaster(14, 16),
          together(14, 16),
          times(14, 16),
          { note: "“Every possible riposte”: the pupil parries with the parry named, and ripostes at whatever is open. The book does not list the ripostes, or say who parries; as the parry is what is taught, it is presumably the pupil. The scene of the thrusts with a step is from the 1906 book (§20)." },
        ],
      }),
      lessons(17, 20, {
        title: "Cut, parry and cut",
        pages: "14–15",
        body: [
          "The pupil cuts, the master parries and cuts back, and the pupil parries that and cuts again. The book calls it “cut–parry and cut”, because the last cut counts not as a riposte but as a simple cut. On the way the pupil comes back into the fencing stance.",
          withTheMaster(17, 20),
          together(17, 20),
          { title: "On command" },
          "Lesson 17 has one more beat in the air: from seconde a quinte beat with a step forward, and then a side cut or a chest cut with a lunge, to “one – two”. The beats are repeated in every lesson.",
          motions(movement("feints-on-command", "Feints on command")),
          { title: "The first feints" },
          "In Lesson 19 the class goes over to the simple feint attacks, in a double row, and repeats them in every lesson from then on.",
          {
            table: {
              head: ["“one!”", "“two!”", "“position!”"],
              rows: [
                ["head feint and step forward", "side cut with a lunge", "tierce"],
                ["side feint and step forward", "outer-face cut with a lunge", "tierce"],
              ],
            },
          },
          times(17, 20),
          { note: "There is no scene of cut, parry and cut yet." },
        ],
      }),
    ],
  },
  {
    title: "Lessons 21–38: blade and feint",
    sections: [
      lessons(21, 22, {
        title: "The evading thrust",
        pages: "16",
        body: [
          motions(movement("cut-and-two-parries", "A cut and two parry swings"), movement("parry-and-cut-swings", "Parry and cut swings")),
          { title: "On command" },
          "After a cut in the air or a feint attack the pupil can come up with two parry swings (Lesson 21).",
          {
            table: {
              head: ["“one!”", "“two!”", "“three!”"],
              rows: [
                ["step forward and side cut", "quinte–seconde, fencing stance", "–"],
                ["side feint and step forward", "with a swing, head cut and lunge", "seconde–quinte, fencing stance"],
              ],
            },
          },
          "In the basic stance a parry swing and a cut swing can be joined to a single “one!”: seconde and head, or quinte and side, and so on (Lesson 22).",
          motions(...["tierce", "seconde", "quarte", "prime"].map((bind) => from1906(`disengage-thrust-${bind}`, `At the ${bind} bind`)), from1906("disengage-thrust-forward", "With a step forward")),
          { title: "Out of the bind" },
          "The master binds, and the pupil leaves the bind with an evading thrust.",
          withTheMaster(21, 22),
          "With a step forward it goes like this. In the step you do not leave the opponent's sabre: you lower the point of your own and push it forward, without pushing the other out of its place. Only at the same moment as the left foot is set down do you make the evading thrust, with a lunge.",
          together(21, 22),
          times(21, 22),
          { note: "The evading thrust is what the 1906 book calls the disengage thrust (§23), and the scenes are that book's. It has a fifth one, at the quinte bind, which the lessons leave out." },
        ],
      }),
      lessons(23, 27, {
        title: "The binds, and the circular parries",
        pages: "17–19",
        body: [
          motions(from1906("binds-own", "The five binds")),
          { title: "The bind" },
          "The master holds the sabre in the line, and the pupil binds it. The bind is always practised from the long fencing distance:",
          { steps: ["Touch the blade.", "Step forward and bind it down, pushing it out.", "Cut or thrust, with a lunge."] },
          withTheMaster(23, 27),
          motions(from1906("counter-parry-swings", "Circular"), from1906("half-counter-parry-swings", "Half-circular")),
          { title: "Circular and half-circular parries" },
          "In a circular parry the sabre goes round the opponent's and comes back to where it began. In a half-circular one it makes half of that way, and goes from there into another position.",
          together(23, 27),
          "The compound exercises are repeated in every lesson, and from Lesson 23 on “cut–parry and cut” can be practised too.",
          times(23, 27),
          { note: "The scenes are from the 1906 book, where these parries are called counter-parries and half-counter-parries. The circular parries of tierce and quarte are in Lessons 21 and 22. The prime parry of Lesson 25 is the simple one again, as in Lesson 20." },
        ],
      }),
      lessons(28, 29, {
        title: "The beat, and evading in time",
        pages: "19–20",
        body: [
          "After the bind comes the beat, on the master's sabre held in the line. And before the feints begin, the pupils learn a few evading cuts and evading thrusts into the tempo: to evade the opponent's blade in time and at the right moment. The master starts into a bind, and the pupil evades it and cuts or thrusts with a lunge.",
          withTheMaster(28, 29),
          together(28, 29),
          times(28, 29),
          { note: "From Lesson 29 on each lesson has a simple parry and riposte after a beat. The book does not say who beats: presumably the master, who then attacks." },
        ],
      }),
      lessons(30, 33, {
        title: "The simple feints",
        pages: "20–22",
        body: [
          motions(movement("feint-head", "Head"), movement("feint-side", "Side"), movement("feint-chest", "Chest"), movement("feint-outer-face", "Outer face")),
          { title: "Round the parry" },
          "The pupil feints at an opening, the master parries, and the pupil goes round the parry and cuts or thrusts into what it has left open.",
          {
            table: {
              head: ["The feint", "The parry it draws", "The end"],
              rows: [
                ["head (30)", "quinte", "side, chest, or thrust below"],
                ["side (31)", "seconde", "outer face, head, or thrust above"],
                ["chest (32)", "quarte", "outer face, head, or thrust above"],
                ["outer face (33)", "tierce", "side, chest, or thrust below"],
              ],
            },
          },
          { title: "The exercises" },
          "Beside the feints there are beats, and the first two bound thrusts (filo).",
          withTheMaster(30, 33),
          together(30, 33),
          times(30, 33),
          { note: "In the scenes the master's parries do not meet the pupil's blade. The thrusts after the quarte and the tierce parry are not shown." },
        ],
      }),
      lessons(34, 38, {
        title: "Round a circular parry, and double parries",
        pages: "22–24",
        body: [
          "Now the bind is circular too, and the feint is a feigned thrust: the master answers it with a circular parry, and the pupil goes round that.",
          withTheMaster(34, 38),
          { title: "Double parries" },
          "Two parries one after the other, and then the riposte.",
          together(34, 38),
          times(34, 38),
          { note: "The thrust feints of Lessons 37 and 38 have no side named, unlike the others. There are no scenes of these exercises yet." },
        ],
      }),
    ],
  },
  {
    title: "Lessons 39–62: the right moment",
    sections: [
      lessons(39, 41, {
        title: "Tempo attacks as an invitation is given",
        hungarian: ["Tempótámadások"],
        pages: "25–26",
        body: [
          "A tempo attack goes in at the moment when the opponent changes from one thing to another. The book has four kinds. The first:",
          { list: [["a)", "A simple cut or thrust, or a feint attack, as the opponent goes over from one invitation into another. It must come while the invitation is being made, before it is completed."]] },
          withTheMaster(39, 41),
          together(39, 41),
          times(39, 41),
          { note: "“Tempo” is the moment at which the opponent can be hit. The simple thrust has no side named here; Lesson 10 has one for each invitation. Where Lesson 39 has only “face cut”, it is presumably the outer face." },
        ],
      }),
      lessons(42, 46, {
        title: "Out of a bind, and the defender at the wall",
        hungarian: ["Tempótámadások"],
        pages: "27–30",
        body: [
          { list: [["b)", "The second tempo attack: a simple cut or thrust, or a feint attack, as the opponent goes over from a bind into an invitation."]] },
          withTheMaster(42, 46),
          { title: "The introduction to free fencing" },
          "It begins in Lesson 42, with exercises made of a simple cut or thrust, a parry and a riposte. The two stand at the long fencing distance, the defender beside the wall. An attacker who notices that the defender starts into a parry even before the attack should not cut or thrust at the guarded place but into the uncovered opening. Feints are not allowed for the time being.",
          attackAndDefence(42, 46),
          times(42, 46),
          { note: "A back-edge beat (fokütés) is made with the back edge near the point." },
        ],
      }),
      lessons(47, 51, {
        title: "Evading a bind, and back-edge beats",
        hungarian: ["Tempótámadások"],
        pages: "30–33",
        body: [
          { list: [["c)", "The third tempo attack: as the opponent goes over into a bind, an evading cut or thrust, or an evading feint attack."]] },
          withTheMaster(47, 51),
          { title: "Attacker and defender" },
          "From Lesson 50 the attacker binds, and the defender does not evade the bind but parries and ripostes.",
          attackAndDefence(47, 51),
          times(47, 51),
          { note: "Lesson 48 prints “outer-face cut or chest cut” after a feint at the outer face, though the tierce parry it draws covers that. After the same feint Lessons 33, 51 and 53 have the side and the chest, so it is presumably a slip for the side." },
        ],
      }),
      lessons(52, 56, {
        title: "Feints after a beat, and the feint riposte",
        hungarian: ["Ütés utáni cselek"],
        pages: "33–36",
        body: [
          "The pupil beats, feints, and goes round the parry. New too is the feint riposte: after the parry the riposte itself begins with a feint.",
          withTheMaster(52, 56),
          { title: "Attacker and defender" },
          "From Lesson 55 the attacker may use feints as well.",
          attackAndDefence(52, 56),
          times(52, 56),
        ],
      }),
      lessons(57, 57, {
        title: "As the blade comes into the line",
        hungarian: ["Tempótámadások"],
        pages: "36–37",
        body: [
          { list: [["d)", "The fourth tempo attack: as the opponent brings the blade into the fencing line, a beat or a bind, finished with a simple cut or a feint cut."]] },
          withTheMaster(57),
          attackAndDefence(57),
          times(57),
        ],
      }),
      lessons(58, 58, {
        title: "Attacks into the tempo: the stop thrust",
        hungarian: ["Támadások a tempóba"],
        pages: "37–38",
        body: [
          "An attack into the tempo is an intervening attack: it is made into the opponent's feint attack. It can be a simple cut or thrust, or a feint cut too, and it can go into the first, the second or the last movement of the feint attack.",
          {
            list: [
              ["What belongs to it", "The stop thrust, the fore-cut, and the evading thrust or cut carried out in tempo."],
              ["And further", "The feint into the tempo, the counter-time (controtempo), and the stop thrust into the feint riposte."],
            ],
          },
          withTheMaster(58),
          "The stop thrust is only right if it shuts out the finishing cut of the opponent's attack.",
          times(58),
          { note: "The two names are close, but not the same. A tempo attack goes in as the opponent changes position, an attack into the tempo as the opponent attacks." },
        ],
      }),
      lessons(59, 60, {
        title: "The second intention",
        pages: "38–39",
        body: [
          "Against an opponent whose riposte has become a habit you attack with the second intention: you let the attack be parried, parry the riposte while still in the lunge, and riposte yourself.",
          withTheMaster(59, 60),
          together(59, 60),
          attackAndDefence(59, 60),
          times(59, 60),
        ],
      }),
      lessons(61, 62, {
        title: "Evading a beat, into the tempo",
        hungarian: ["Kitérőszúrás a tempóba"],
        pages: "39–40",
        body: [
          "The master attacks with a beat. The pupil, whose sabre is in the line, evades the beat and thrusts (cavazione in tempo), and the thrust shuts out the blade that is coming.",
          withTheMaster(61, 62),
          together(61, 62),
          { title: "Attacker and defender" },
          "In Lesson 62 the attacker may use any bind or beat, and the defender has the blade in the line.",
          attackAndDefence(61, 62),
          times(61, 62),
          { note: "“Shutting out”: presumably your own blade and basket keep the cut from arriving. Lesson 61 has only “face cut” in its first exercise." },
        ],
      }),
    ],
  },
  {
    title: "Lessons 63–77: to the competition",
    sections: [
      lessons(63, 64, {
        title: "Double feints",
        hungarian: ["Kettőscselek"],
        pages: "41–42",
        body: [
          motions(movement("double-feint-head-side", "Head, side"), movement("double-feint-side-outer-face", "Side, outer face")),
          { title: "Round two parries" },
          "The pupil feints twice, and goes round both of the master's parries.",
          withTheMaster(63, 64),
          together(63, 64),
          { title: "Attacker and defender" },
          "The defender no longer stands beside the wall.",
          attackAndDefence(63, 64),
          times(63, 64),
          { note: "In Lesson 63 the thrust after the seconde parry goes “below”. Every other lesson has it above after that parry, so it may be a slip, and the scene has it above." },
        ],
      }),
      lessons(65, 65, {
        title: "The stop thrust into the feint riposte",
        hungarian: ["Föltartószúrás a cselvisszavágásba"],
        pages: "42–43",
        body: [
          "Also called appuntata. If the opponent parries your opening attack and answers with a riposte that begins with a feint, you stay in the lunge and thrust into the opening the feint sets free. It is only right if it stops the finishing movement of the feint riposte, so that you are not hit.",
          withTheMaster(65),
          times(65),
          { note: "Both stop thrusts are printed as “above”. Against the same feint and cut as in the first exercise, Lesson 58 has the stop thrust below." },
        ],
      }),
      lessons(66, 68, {
        title: "The evading feint thrust into the tempo",
        hungarian: ["Kitérő cselszúrás a tempóba"],
        pages: "43–45",
        body: [
          "Each of these lessons builds one long phrase in four steps, each an answer to the one before it.",
          {
            steps: [
              "The pupil beats, steps forward and cuts.",
              "The master only feigns the beat, and the pupil evades it and thrusts into the tempo.",
              "Now the pupil feigns the beat. The master evades it and thrusts, and the pupil, who meant this from the start, parries the thrust and ripostes: the second intention.",
              "The master does the same, and the pupil feigns the evading thrust, goes round the master's parry and thrusts.",
            ],
          },
          withTheMaster(66, 68),
          times(66, 68),
        ],
      }),
      lessons(69, 71, {
        title: "The evading feint cut into the tempo",
        hungarian: ["Kitérőcselvágás a tempóba"],
        pages: "45–47",
        body: [
          "The same four steps, but the last one ends with a cut at the hand and a jump back.",
          withTheMaster(69, 71),
          times(69, 71),
        ],
      }),
      lessons(72, 72, {
        title: "The repeat cut",
        pages: "47",
        body: [
          "Against a double feint the pupil stops the second movement with a thrust or a fore-cut. And against an opponent who parries and does not riposte, the pupil cuts again.",
          withTheMaster(72),
          times(72),
        ],
      }),
      lessons(73, 74, {
        title: "Counter-time",
        hungarian: ["Ellentempó"],
        pages: "48–49",
        body: [
          "Counter-time (controtempo) is an attack with the second intention, against an opponent who attacks into the tempo with a feint. When the opponent answers your attack with an intervening feint attack, you make an intervening attack of your own into the movement of that feint: a fore-cut at the hand with a jump back, or a stop thrust that shuts out the finishing cut.",
          withTheMaster(73, 74),
          times(73, 74),
          { note: "The “upper arm” of Lesson 74 is felsőkar. Beside the “outer arm” of Lesson 73 it may mean the upper side of the arm." },
        ],
      }),
      lessons(75, 77, {
        title: "Repeated attacks, and the competition",
        pages: "49–50",
        body: [
          "The last exercises are for an opponent who parries and goes away without a riposte: stepping back, against whom the attack is repeated with a double lunge (Lesson 75), or jumping back, which takes a lunge with a step (Lesson 76).",
          withTheMaster(75, 76),
          together(75, 76),
          times(75, 76),
          { title: "Lesson 77" },
          "The last lesson is a single line: arranging a fencing competition.",
        ],
      }),
    ],
  },
];

/** Every part of the book, in the book's order. */
export const BOOK_SECTIONS = CHAPTERS.flatMap(({ sections }) => sections);
