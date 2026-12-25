// The exercises of the 77 lessons of Leszák Károly's Útmutatás a kardvívás csoporttanításához (1913), as the translation in
// sources/utmutatas-1913 has them, for the tables of the chapters (lessons.js). tests/lessons.test.js holds the two to be the same.
//
// By the number of the lesson, for those that have any:
//   minutes   how long the foot exercises with sabre swings last
//   free      how many minutes of free fencing end the lesson, or true where the book does not say
//   pupil     the exercises for a master and a pupil: [the exercise's number, what the master does, what the pupil does]. One
//             with 0 for its number goes on with the exercise above it, after what is there
//   defender  the same for an attacker and a defender
//   together  the exercises the book sets across both columns: [the exercise's number, what it is]
export const LESSONS = {
  10: {
    pupil: [
      [1, "At the tierce invitation", "Thrust inside, with a lunge"],
      [2, "At the seconde invitation", "Thrust above, with a lunge"],
      [3, "At the prime invitation", "Thrust below, with a lunge"],
      [4, "At the quarte invitation", "Thrust outside, with a lunge"],
      [5, "At the quinte invitation", "Thrust below, with a lunge"],
    ],
  },
  11: {
    minutes: 30,
    pupil: [
      [1, "Seconde invitation", "From various sabre positions: head cut; first without a lunge, later with a lunge"],
    ],
  },
  12: {
    minutes: 30,
    pupil: [
      [1, "Quinte invitation", "From various sabre positions: side cut; first without a lunge, later with a lunge"],
    ],
  },
  13: {
    minutes: 30,
    pupil: [
      [1, "Quinte invitation", "From various sabre positions: chest cut"],
      [2, "Quarte invitation", "From various sabre positions: outer-face cut; first without a lunge, later with a lunge"],
    ],
  },
  14: {
    minutes: 30,
    pupil: [
      [1, "Seconde invitation", "From various sabre positions: head cut; with a step forward"],
      [2, "Quinte invitation", "From various sabre positions: side cut"],
    ],
    together: [
      [3, "Preparatory exercises for the “tierce” or “seconde parry”, without a riposte. We practise the parries from the “short fencing distance”; later we carry out the riposte too, “without a lunge”"],
    ],
  },
  15: {
    minutes: 25,
    pupil: [
      [1, "Quinte invitation", "From various sabre positions: chest cut, with a step forward"],
      [2, "Quarte invitation", "From various sabre positions: outer-face cut"],
    ],
    together: [
      [3, "Preparatory exercises for the “quinte”, “prime” and “quarte” parry, without a riposte"],
    ],
  },
  16: {
    minutes: 25,
    pupil: [
      [1, "Quinte invitation", "From various sabre positions: step forward and thrust below, with a lunge"],
      [2, "Quarte invitation", "From various sabre positions: step forward and thrust outside, with a lunge"],
      [3, "Seconde invitation", "From various sabre positions: step forward and thrust above, with a lunge"],
      [4, "Tierce invitation", "From various sabre positions: step forward and thrust inside, with a lunge"],
    ],
    together: [
      [5, "Seconde parry and every possible riposte. (See Lesson 14: preparatory exercise for the parry.)"],
    ],
  },
  17: {
    minutes: 25,
    pupil: [
      [1, "Seconde invitation", "From the tierce position: step forward and head cut with a lunge"],
      [0, "The master parries with the quinte and gives a side cut", ""],
      [0, "", "The pupil returns to the fencing stance with a seconde parry, and cuts, with a lunge, into the uncovered opening that has been named"],
    ],
    together: [
      [2, "“Quinte” parry and every possible riposte"],
    ],
  },
  18: {
    minutes: 25,
    pupil: [
      [1, "Quinte invitation", "From the tierce position: step forward and side cut with a lunge"],
      [0, "Seconde parry and a cut of the master's choice", ""],
      [0, "", "Returns to the fencing stance with the fitting parry, and cuts, with a lunge, into the opening"],
    ],
    together: [
      [2, "“Tierce” parry and every possible riposte"],
    ],
  },
  19: {
    minutes: 20,
    pupil: [
      [1, "Tierce invitation", "From the tierce position: step forward and chest cut with a lunge"],
      [0, "Quarte parry and a cut of the master's choice", ""],
      [0, "", "Returns to the fencing stance with the fitting parry, and cuts with a lunge"],
    ],
    together: [
      [2, "“Quarte” parry and every possible riposte"],
    ],
  },
  20: {
    minutes: 20,
    pupil: [
      [1, "Quarte invitation", "From the tierce position: step forward and outer-face cut with a lunge"],
      [0, "The master parries with the tierce and gives a named cut", ""],
      [0, "", "Returns to the fencing stance with the fitting parry, and cuts with a lunge"],
    ],
    together: [
      [2, "“Prime” parry and every possible riposte"],
    ],
  },
  21: {
    minutes: 20,
    pupil: [
      [1, "Tierce bind", "Evading thrust inside"],
      [2, "Seconde bind", "Evading thrust above"],
    ],
    together: [
      [3, "“Tierce” circular parry and every possible riposte"],
    ],
  },
  22: {
    minutes: 20,
    pupil: [
      [1, "Quarte bind", "Evading thrust outside"],
      [2, "Prime bind", "Evading thrust below"],
    ],
    together: [
      [3, "“Quarte” circular parry and every possible riposte"],
    ],
  },
  23: {
    minutes: 20,
    pupil: [
      [1, "Sabre in the middle line", "From the tierce invitation: quarte bind, after it outer-face cut, head cut or thrust inside"],
    ],
    together: [
      [2, "“Quinte” circular parry and every possible riposte"],
    ],
  },
  24: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde bind, after it outer-face cut, head cut or thrust above"],
    ],
    together: [
      [2, "“Seconde” circular parry and every possible riposte"],
    ],
  },
  25: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "From the seconde invitation: tierce bind, after it side cut, chest cut or thrust below"],
    ],
    together: [
      [2, "“Prime” parry and every possible riposte"],
    ],
  },
  26: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the high line", "From the seconde invitation: quinte bind, after it side cut, chest cut or thrust below"],
    ],
    together: [
      [2, "From the seconde invitation: half-circular quarte parry and ripostes"],
    ],
  },
  27: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the seconde invitation: prime bind, after it side cut, head cut or thrust below"],
    ],
    together: [
      [2, "From the tierce invitation: half-circular quinte parry and ripostes"],
    ],
  },
  28: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "From the tierce invitation: quarte beat, after it outer-face cut, head cut or thrust inside"],
      [2, "Tierce invitation. Starts into the quarte bind", "Tierce position: evades with a head cut, an outer-face cut or a thrust outside"],
      [3, "Quarte invitation. Starts into the tierce bind", "Tierce position: evades with a side cut, a chest cut or a thrust below"],
    ],
  },
  29: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "Seconde invitation: tierce beat, after it side cut, chest cut or thrust below"],
      [2, "Quinte invitation. Starts into the seconde bind", "Seconde position: evades with a head cut, an outer-face cut or a thrust above"],
    ],
    together: [
      [3, "After a “tierce beat”, simple parry and riposte"],
    ],
  },
  30: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde beat, after it outer-face cut, head cut or thrust above"],
      [2, "Seconde invitation", "Head feint, getting round the master's quinte parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [3, "After a “quarte beat”, simple parry and riposte"],
    ],
  },
  31: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the high line", "Quinte beat, after it side cut, chest cut or thrust below"],
      [2, "Quinte invitation", "Side feint, getting round the master's seconde parry: outer-face cut, head cut or thrust above"],
    ],
    together: [
      [3, "After a “seconde beat”, simple parry and riposte"],
    ],
  },
  32: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "From the seconde invitation: tierce bind and bound thrust above. (Filo.)"],
      [2, "Tierce invitation", "Chest feint, getting round the master's quarte parry: outer-face cut, head cut or thrust above"],
    ],
    together: [
      [3, "After a “quinte beat”, simple parry and riposte"],
    ],
  },
  33: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde bind and bound thrust below. (Filo.)"],
      [2, "Quarte invitation", "Tierce position: outer-face feint, getting round the master's tierce parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [3, "After a “prime beat”, simple parry and riposte"],
    ],
  },
  34: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "From the tierce invitation: circular tierce bind, after it side cut, chest cut or thrust below"],
      [2, "Tierce invitation", "Thrust feint inside, getting round the master's circular tierce parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [3, "Double parries: “quinte–seconde” parry and riposte"],
    ],
  },
  35: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the seconde invitation: circular seconde bind, after it outer-face cut, head cut or thrust above"],
      [2, "Quarte invitation", "Thrust feint outside, getting round the master's circular quarte parry: outer-face cut, head cut or thrust outside"],
    ],
    together: [
      [3, "Double parries: “seconde–quinte” parry and riposte"],
    ],
  },
  36: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the middle line", "From the quarte invitation: circular quarte bind, after it outer-face cut, head cut or thrust inside"],
      [2, "Seconde invitation", "Thrust feint above, getting round the master's circular seconde parry: outer-face cut, head cut or thrust above"],
    ],
    together: [
      [3, "Double parries: “quinte–quarte” parry and riposte"],
    ],
  },
  37: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the low line", "From the prime invitation: circular prime bind, after it side cut, head cut or thrust below"],
      [2, "Quinte invitation", "Thrust feint, getting round the master's circular quinte parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [3, "Double parries: “seconde–prime” parry and riposte"],
    ],
  },
  38: {
    minutes: 15,
    pupil: [
      [1, "Sabre in the high line", "From the quinte invitation: circular quinte bind, after it side cut, chest cut or thrust below"],
      [2, "Prime invitation", "Thrust feint, getting round the master's circular prime parry: side cut or thrust below"],
    ],
    together: [
      [3, "Double parries: “quarte–tierce” parry and riposte"],
    ],
  },
  39: {
    minutes: 15,
    pupil: [
      [1, "Goes over from quarte into the seconde invitation", "Tierce position: step forward and simple thrust, outer-face or head cut; later head feint, getting round the master's quinte parry: side cut, chest cut or thrust below"],
      [2, "Sabre in the middle line", "From the quarte invitation: circular quarte beat, after it face cut, head cut or thrust inside"],
    ],
    together: [
      [3, "From tierce: half-circular quinte parry and riposte"],
    ],
  },
  40: {
    minutes: 15,
    pupil: [
      [1, "Goes over from seconde into the quinte invitation", "Tierce position: step forward and simple thrust, side or chest cut; later side feint, getting round the master's seconde parry: outer-face cut, head cut or thrust above"],
      [2, "Sabre in the middle line", "From the tierce invitation: circular tierce beat, after it side cut, chest cut or thrust below"],
    ],
    together: [
      [3, "From tierce: half-circular prime parry and riposte"],
    ],
  },
  41: {
    minutes: 15,
    pupil: [
      [1, "Goes over from seconde into the tierce invitation", "Tierce position: step forward and simple thrust, head or chest cut; later chest feint, getting round the master's quarte parry: outer-face cut, head cut or thrust outside"],
      [2, "Sabre in the low line", "From the seconde invitation: circular seconde beat, after it outer-face cut, head cut or thrust above"],
    ],
    together: [
      [3, "From seconde: half-circular quarte parry and riposte"],
    ],
  },
  42: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the quarte bind into the quinte invitation", "Tierce position: step forward and thrust, side or chest cut; later side feint, getting round the master's seconde parry: outer-face cut or head cut"],
      [2, "Sabre in the low line", "From the tierce position: seconde bind, bound-thrust feint, getting round the master's seconde parry: outer-face cut, head cut or thrust above"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a thrust or a cut", "From the seconde invitation: tries to recognise the cut, to parry and to riposte"],
    ],
  },
  43: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the quinte bind into the seconde invitation", "Tierce position: step forward, thrust, outer-face or head cut; later head feint, getting round the master's quinte parry: side cut or chest cut"],
      [2, "Sabre in the middle line", "From the seconde invitation: tierce bind, bound-thrust feint, getting round the master's tierce parry: side cut, chest cut or thrust below"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a thrust or a cut", "From the quinte invitation: tries to recognise the real cut, to parry and to riposte"],
    ],
  },
  44: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the seconde bind into the tierce invitation", "Seconde position: step forward and thrust, head or chest cut; later chest feint, getting round the master's quarte parry: face cut or head cut"],
      [2, "Sabre in the low line", "From the seconde invitation: back-edge beat: head cut, side cut or thrust below"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a thrust or a cut", "From the quarte invitation: tries to recognise the real cut, to parry and to riposte"],
    ],
  },
  45: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the tierce bind into the quarte invitation", "Tierce position: step forward and thrust, outer-face or head cut; later head feint, getting round the master's quinte parry: side cut or chest cut"],
      [2, "Sabre in the middle line", "From the tierce invitation: back-edge beat, outer-face cut or thrust"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a thrust or a cut", "From the tierce invitation: tries to recognise the real cut, to parry and to riposte"],
    ],
  },
  46: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the prime bind into the seconde invitation", "Seconde position: step forward and thrust or head cut; later thrust feint, getting round the master's circular seconde parry: outer-face cut or head cut"],
      [2, "Quinte position", "From the tierce position: back-edge beat, head or chest cut"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with an evading thrust", "Tierce bind: tries to parry and to riposte"],
    ],
  },
  47: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the quarte invitation into the tierce bind", "Sabre in the middle line: step forward and evading cut at the head or the chest; later evading chest feint, getting round the master's quarte parry: outer-face cut or head cut"],
      [2, "Prime position", "From the seconde position: back-edge beat, chest or belly cut"],
    ],
    defender: [
      [3, "From the seconde position, tries to hit with an evading thrust", "From the seconde bind: tries to parry and to riposte"],
    ],
  },
  48: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the tierce invitation into the quarte bind", "Sabre in the middle line: step forward and evading cut at the outer face or the head; later evading outer-face feint, getting round the master's tierce parry: outer-face cut or chest cut"],
      [2, "From the tierce position, back-edge beat, outer-face cut", "Tierce position: circular tierce parry and riposte"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with an evading thrust", "From the quarte bind: tries to parry and to riposte"],
    ],
  },
  49: {
    minutes: 15,
    pupil: [
      [1, "Goes over from the seconde invitation into the quinte bind", "Sabre in the middle line: step forward and evading cut at the chest or the side; later evading side feint, getting round the master's seconde parry: outer-face cut or head cut"],
      [2, "From the tierce position, back-edge beat, head cut", "Quinte position: circular quinte parry and riposte"],
    ],
    defender: [
      [3, "From the seconde position, tries to hit with an evading thrust", "From the prime bind: tries to parry and to riposte"],
    ],
  },
  50: {
    minutes: 15,
    free: 10,
    pupil: [
      [1, "Goes over from the quinte invitation into the seconde bind", "Sabre in the low line: step forward and evading cut at the outer face or the head; later evading head feint, getting round the master's quinte parry: side cut or chest cut"],
      [2, "From the seconde invitation, back-edge beat, side cut", "Sabre in the low line: circular seconde parry and riposte"],
    ],
    defender: [
      [3, "Goes over from the tierce invitation into the quarte bind and tries to hit with a cut", "Sabre in the middle line: does not evade the bind, but parries and ripostes"],
    ],
  },
  51: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Goes over from the prime invitation into the seconde bind", "Sabre in the low line: step forward and evading cut at the outer face or the head; later outer-face feint, getting round the master's tierce parry: chest cut or side cut"],
      [2, "From the tierce invitation, back-edge beat, head cut", "Sabre in the low line: quinte parry and riposte"],
    ],
    defender: [
      [3, "Tierce invitation. Tries to hit with a seconde bind and a cut", "Sabre in the low line: does not evade the bind, but parries and ripostes"],
    ],
  },
  52: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "From the tierce invitation: quarte beat, head feint, getting round the master's quinte parry: side cut, chest cut or thrust below"],
      [2, "From the tierce position: side cut", "From the quinte invitation: seconde parry and feint riposte"],
    ],
    defender: [
      [3, "Quarte invitation. Goes over into the tierce bind and tries to hit with a cut", "Sabre in the middle line: does not evade the bind, but parries and ripostes"],
    ],
  },
  53: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde beat, outer-face feint, getting round the master's tierce parry: side cut or chest cut"],
      [2, "From the tierce position: head cut", "From the seconde invitation: quinte parry and feint riposte"],
    ],
    defender: [
      [3, "Seconde invitation. Goes over into the prime bind and tries to hit with a cut", "Sabre in the low line: does not evade the bind, but parries and ripostes"],
    ],
  },
  54: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "From the quarte invitation: tierce beat, side feint, getting round the master's seconde parry: outer-face cut, head cut or thrust above"],
      [2, "From the tierce position: chest cut", "From the tierce invitation: quarte parry and feint riposte"],
    ],
    defender: [
      [3, "Seconde invitation. Goes over into the quinte bind and tries to hit with a cut", "Sabre in the high line: does not evade the bind, but parries and ripostes"],
    ],
  },
  55: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the low line", "From the seconde invitation: prime beat, head feint, getting round the master's quinte parry: side cut, chest cut or thrust below"],
      [2, "From the tierce position: outer-face cut", "From the quarte invitation: tierce parry and feint riposte"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a simple cut or a feint attack", "From the quinte invitation: after recognising the real cut, parries and ripostes"],
    ],
  },
  56: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the high line", "From the seconde invitation: quinte beat, chest feint, getting round the master's quarte parry: outer-face cut or head cut"],
      [2, "From the tierce position: belly cut", "From the seconde invitation: prime parry and feint riposte"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a simple cut or a feint attack", "From the seconde invitation: after recognising the real cut, parries and ripostes"],
    ],
  },
  57: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Takes the sabre from seconde into the middle line", "From the quarte invitation: tierce beat and side cut; later tierce beat, side feint, getting round the master's seconde parry: outer-face cut or head cut"],
      [2, "From the tierce position: head feint–side cut", "From the seconde invitation: quinte–seconde parry and riposte"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a simple cut or a feint attack", "From the quarte invitation: after recognising the real cut, parries and ripostes"],
    ],
  },
  58: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "From the tierce position, attacks with a head feint, side cut", "From the seconde invitation: stop thrust below"],
      [2, "From the tierce position, attacks with a side feint, head cut", "From the quinte invitation: stop thrust above"],
      [3, "From the tierce position, attacks with an outer-face feint, chest cut", "From the quarte invitation: stop thrust inside"],
    ],
  },
  59: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Takes the sabre from quarte into the middle line", "From the tierce invitation: quarte beat and outer-face cut; later quarte beat, head feint, getting round the master's quinte parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [2, "An attack with the second intention against ripostes that have become a habit. In this case we parry in the lunge and riposte"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a simple cut or feint attack", "From the tierce invitation: after recognising the real cut, parries and ripostes"],
    ],
  },
  60: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Takes the sabre from quarte into the low line", "From the seconde invitation: circular seconde beat and outer-face cut; then circular seconde beat, head feint and, getting round the master's quinte parry: side or chest cut, or thrust below"],
    ],
    together: [
      [2, "Attacks with the second intention against ripostes that have become a habit"],
    ],
    defender: [
      [3, "From the tierce position, tries to hit with a simple cut or feint attack", "From the prime invitation: after recognising the real cut, parries and ripostes"],
    ],
  },
  61: {
    minutes: 10,
    free: 15,
    pupil: [
      [1, "From the tierce position, attacks with a seconde beat and face cut", "Sabre in the low line: evades the beat and thrusts above, shutting out the blade"],
      [2, "From the tierce position, attacks with a quarte beat and head cut", "Sabre in the middle line: evades the beat and thrusts outside, shutting out the blade"],
      [3, "From the seconde position, attacks with a quinte beat and side cut", "Sabre in the high line: evades the beat and thrusts below, shutting out the blade"],
    ],
  },
  62: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Takes the sabre from seconde into the middle line", "From the quarte invitation: circular quarte beat and head cut; then circular quarte beat and head feint, getting round the master's half-circular quinte parry: side cut or chest cut"],
    ],
    together: [
      [2, "Attacks into the tempo: evading cut at the hand, if our opponent attacks with a seconde beat; evading cut at the hand, if our opponent attacks with a quarte beat; evading cut at the hand, if our opponent attacks with a tierce beat; after it a jump back"],
    ],
    defender: [
      [3, "From any sabre position, attacking with a bind and cut, or a beat and cut, or a beat feint and cut, tries to hit the opponent", "Blade in the line: can parry the attack standing in place, and can riposte, or else tries to hit with an evading thrust"],
    ],
  },
  63: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Seconde invitation", "Tierce position: head feint, side feint, getting round the master's quinte–seconde parry: outer-face cut, head cut or thrust below"],
    ],
    together: [
      [2, "An attack with the second intention against evading cuts"],
    ],
    defender: [
      [3, "From any sabre position, tries to hit with a simple feint attack of any kind, or, if the defender's blade is in the line, with feint attacks after a beat or a bind", "(No longer beside the wall.) Takes up position in an invitation of any kind or with the blade held in the line. Can parry the attack standing in place and riposte; or tries to hit with a stop thrust or a fore-cut"],
    ],
  },
  64: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Quinte invitation", "Tierce position: side feint, outer-face feint, getting round the master's seconde–quinte parry: side cut, chest cut or thrust below"],
    ],
    together: [
      [2, "An attack with the second intention against evading cuts"],
    ],
    defender: [
      [3, "From any sabre position, tries to hit with simple feint attacks of any kind, or, if the defender's blade is in the line, with feint attacks after a beat or a bind", "(No longer beside the wall.) Takes up position in an invitation of any kind or with the blade held in the line"],
      [0, "", "Can parry the attack standing in place and riposte, or tries to hit with a stop thrust or a fore-cut"],
      [0, "On noticing this, can also come forward with the second intention", ""],
    ],
  },
  65: {
    minutes: 10,
    free: 15,
    pupil: [
      [1, "Seconde invitation", "From the tierce position: head feint, side cut, and stays in the lunge;"],
      [0, "after a quinte and seconde parry, head feint and side cut;", ""],
      [0, "", "stop thrust above"],
      [2, "Quinte invitation", "From the tierce position: side feint, head cut, and stays in the lunge;"],
      [0, "after a seconde and quinte parry, side feint and head cut;", ""],
      [0, "", "stop thrust above"],
    ],
  },
  66: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "From the tierce invitation: quarte beat and step forward and outer-face cut"],
      [2, "From the tierce invitation, feigned quarte beat", "Sabre in the middle line: evading thrust into the tempo, outside"],
      [3, "Sabre in the middle line, evading thrust into the tempo;", "From the tierce invitation: feigned quarte beat;"],
      [0, "", "parries the master's evading thrust with the tierce, as the second intention, and ripostes to the side"],
      [4, "From the tierce invitation, starts forward with the second intention, with a feigned quarte beat and a tierce parry;", ""],
      [0, "", "evading thrust feint above, getting round the master's tierce parry: thrust below"],
    ],
  },
  67: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "From the seconde invitation: tierce beat and step forward, side cut"],
      [2, "From the seconde invitation, feigned tierce beat", "Sabre in the middle line: evading thrust into the tempo, below"],
      [3, "Sabre in the middle line, evading thrust below;", "From seconde: feigned tierce beat;"],
      [0, "", "parries the master's evading thrust with the seconde, as the second intention, and ripostes to the outer face"],
      [4, "From the seconde invitation, starts forward with the second intention, with a feigned tierce beat and a seconde parry", ""],
      [0, "", "Evading thrust feint below, getting round the master's seconde parry, thrust above"],
    ],
  },
  68: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde beat and step forward, outer-face cut"],
      [2, "From the tierce invitation, feigned seconde beat", "Sabre in the low line: evading thrust into the tempo, above"],
      [3, "Sabre in the low line, evading thrust above;", "From the tierce invitation: feigns the seconde beat;"],
      [0, "", "parries the master's evading thrust with the tierce, as the second intention, and ripostes"],
      [4, "From the tierce invitation, starts forward with the second intention, with a feigned seconde beat and a tierce parry", ""],
      [0, "", "Evading thrust feint above, getting round the master's tierce parry, thrust below"],
    ],
  },
  69: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "Tierce invitation: quarte beat and step forward, outer-face cut"],
      [2, "From the tierce invitation, feigned quarte beat", "Sabre in the middle line: evading thrust into the tempo, outside, above"],
      [3, "Sabre in the middle line, evading thrust", "From the tierce invitation: feigned quarte beat, parries the master's evading thrust with the tierce, as the second intention, and ripostes"],
      [4, "From the tierce invitation, starts forward with the second intention, with a feigned quarte beat and a tierce parry", ""],
      [0, "", "Evading thrust feint above, getting round the master's tierce parry, cut at the hand from below, and jump back"],
    ],
  },
  70: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the middle line", "From the seconde invitation: tierce beat, step forward, side cut"],
      [2, "From the seconde invitation, feigned tierce beat", "Sabre in the middle line: evading thrust into the tempo, below"],
      [3, "Sabre in the middle line, evading thrust below", "From the seconde invitation: feigned tierce beat, parries the master's evading thrust with the seconde, as the second intention, and ripostes"],
      [4, "From the seconde invitation, starts forward with the second intention, with a feigned tierce beat and a seconde parry", ""],
      [0, "", "Evading thrust feint below, getting round the master's seconde parry, cut at the hand from above, and jump back"],
    ],
  },
  71: {
    minutes: 10,
    free: 10,
    pupil: [
      [1, "Sabre in the low line", "From the tierce invitation: seconde beat and step forward, outer-face cut"],
      [2, "From the tierce invitation, feigned seconde beat", "Sabre in the low line: evading thrust into the tempo, above"],
      [3, "Sabre in the low line, evading thrust above", "From the tierce invitation: feigns the seconde beat, parries the master's evading thrust, with the second intention, with the tierce, and ripostes"],
      [4, "From the tierce invitation, starts forward with the second intention, with a feigned seconde beat and a tierce parry", ""],
      [0, "", "Evading thrust feint above, getting round the master's tierce parry, cut at the hand from inside or from below, and jump back"],
    ],
  },
  72: {
    minutes: 10,
    free: true,
    pupil: [
      [1, "Head feint–side feint and head cut", "From the seconde invitation: stop thrust or fore-cut into the second movement"],
      [2, "Seconde invitation", "From the tierce invitation: attacks with a head feint–side cut;"],
      [0, "parries and does not riposte;", "strives to hit the opponent with a repeat cut"],
    ],
  },
  73: {
    minutes: 10,
    free: 15,
    pupil: [
      [1, "Sabre in the middle line", "Tierce invitation: steps forward a little with the right foot and feigns the quarte beat; when the opponent raises the sabre for the evading outer-face feint, the pupil can at that same moment give a fore-cut at the opponent's outer arm, with a jump back"],
      [2, "Sabre in the middle line", "Tierce invitation: feigns the quarte beat; at the opponent's evading feint – thrusts below, shutting out the blade"],
    ],
  },
  74: {
    minutes: 10,
    free: 15,
    pupil: [
      [1, "Sabre in the seconde invitation", "From the tierce position: steps forward a little with the right foot, feints at the head; when the opponent feints a low thrust into the tempo, at that moment the pupil can give a fore-cut at the opponent's upper arm, with a jump back"],
      [2, "Sabre in the quarte invitation", "From the seconde position: steps forward with the right foot and feints at the outer face; at the opponent's side feint, thrusts above"],
    ],
  },
  75: {
    minutes: 10,
    free: true,
    pupil: [
      [1, "Side feint–head feint and side cut", "From the quinte invitation: stop thrust or fore-cut into the second movement"],
      [2, "From the quarte invitation, starts into the quinte invitation;", "From the tierce position: step forward, thrust feint and side cut;"],
      [0, "with a step back, quinte–seconde parry, but does not riposte, and stays in seconde;", ""],
      [0, "", "drawing up the left foot, takes up the fencing stance and, with another lunge, cuts at the head"],
    ],
    together: [
      [2, "A repeated attack with a double lunge, in the case that our opponent parries our attack, steps back and does not riposte"],
    ],
  },
  76: {
    minutes: 10,
    free: true,
    pupil: [
      [1, "Chest feint, outer-face feint and chest cut", "From the tierce invitation: stop thrust or fore-cut into the second movement"],
      [2, "From the quinte invitation, starts into the seconde invitation;", "From the tierce position: step forward, thrust feint and chest cut;"],
      [0, "quinte–prime parry, jump back, and does not riposte, but stays in prime;", ""],
      [0, "", "drawing up the left foot, takes up the fencing stance and, with another step-lunge, cuts at the side"],
    ],
    together: [
      [2, "A real repeated attack, in the case that our opponent parries our attack, jumps back and does not riposte"],
    ],
  },
};
