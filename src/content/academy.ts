import type { Axis } from './course'

export interface Step { do: string; sec: number }
export interface Drill { id: string; name: string; why: string; steps: Step[] }
export interface School { id: string; teacher: string; place: string; idea: string; best: Axis; note?: string; drills: Drill[] }

const S = (sec: number, d: string): Step => ({ sec, do: d })

/** Our own short solo adaptations of widely taught approaches. Not official course material from any school. */
export const SCHOOLS: School[] = [
  { id: 'stanislavski', teacher: 'Konstantin Stanislavski', place: 'Moscow Art Theatre', best: 'truth',
    idea: 'Ask what you would do if you were truly in these circumstances. Then do it, instead of showing a feeling.', drills: [
      { id: 'magic-if', name: 'The magic if', why: 'Turns “I am pretending” into “what would I do?”', steps: [
        S(45, 'Read today’s setup once. Close your eyes and say “If this were happening to me…”'), S(60, 'Answer aloud with actions only. “I would check the window. I would lower my voice.” No feelings.'), S(75, 'Do the first three of those actions in your room, for real.'), S(60, 'Say your first two lines while doing them.')] },
      { id: 'circumstances', name: 'Five facts', why: 'Specific facts make specific acting.', steps: [
        S(40, 'Where are you, exactly? Touch something in that place.'), S(40, 'What time is it, and how does your body know?'), S(40, 'What happened one minute before the scene begins? Act that minute out.'), S(40, 'Who are they to you? Say one memory of them aloud.'), S(60, 'Now play your first line straight out of that minute before.')] },
      { id: 'physical-actions', name: 'Physical score', why: 'When nerves hit, a list of actions is easier to hold than a mood.', steps: [
        S(60, 'Write one small physical action for each of your lines: lock, sit, fold, look away.'), S(90, 'Play the scene in silence, with only the actions.'), S(90, 'Add the words on top. Keep every action.')] },
    ] },
  { id: 'meisner', teacher: 'Sanford Meisner', place: 'Neighborhood Playhouse, New York', best: 'truth',
    idea: 'Live truthfully under imaginary circumstances. Put your attention on the other person and let them change you.', drills: [
      { id: 'repetition', name: 'Repetition with a mirror', why: 'Stops you planning how a line will sound.', steps: [
        S(30, 'Look in a mirror or your camera. Find one plain fact: “You’re leaning left.”'), S(75, 'Repeat it back and forth. Don’t change it. Wait until something changes it for you.'), S(75, 'Now name what you see in the behaviour: “You’re holding back.” Repeat that.'), S(60, 'Without a break, slide into your first line. Keep the same attention.')] },
      { id: 'independent', name: 'The hard task', why: 'A real task gives you a real life for the scene to interrupt.', steps: [
        S(30, 'Choose something difficult with your hands: stack coins, thread a needle, copy a drawing.'), S(90, 'Do it as if someone you love needs it finished in three minutes.'), S(90, 'Keep doing it properly while you say your lines. Let the lines annoy you.')] },
      { id: 'pinch-ouch', name: 'Pinch and ouch', why: 'No reaction without a cause.', steps: [
        S(60, 'Read their first line. Where does it land in your body? Touch that spot.'), S(75, 'Go through each of their lines the same way: read, touch, breathe.'), S(75, 'Play the scene. Your line may only start once their line has landed.')] },
    ] },
  { id: 'adler', teacher: 'Stella Adler', place: 'Stella Adler Studio, New York', best: 'truth',
    idea: 'Imagination is bigger than your own memories. Build the world in detail and give the character a size.', drills: [
      { id: 'see-it', name: 'See it, then say it', why: 'An image you can really see makes a line sound new.', steps: [
        S(60, 'Pick one noun from your scene. Close your eyes and see it: colour, weight, damage, smell.'), S(60, 'Describe it aloud as if I must be able to steal it from the room.'), S(60, 'Do the same with a second noun.'), S(60, 'Say the lines that hold those words. Let us see what you see.')] },
      { id: 'size', name: 'Give it size', why: 'Beginners shrink. This stretches you, so the camera has something to contain.', steps: [
        S(45, 'What is this scene about for all people, not only you? Say it in five words.'), S(75, 'Stand tall and play the scene to the back row of a thousand-seat theatre.'), S(75, 'Now play it to a lens thirty centimetres away. Keep the size inside.')] },
    ] },
  { id: 'hagen', teacher: 'Uta Hagen', place: 'HB Studio, New York', best: 'truth',
    idea: 'Know who you are, what you want and what is in your way. Rediscover ordinary behaviour.', drills: [
      { id: 'two-minutes', name: 'Two minutes of daily life', why: 'Being ordinary on camera is one of the hardest skills.', steps: [
        S(45, 'Choose something you do every day at home, such as making tea or finding your keys. Give it a reason and a deadline.'), S(120, 'Do it for two minutes as if nobody is watching. Record it if you can.'), S(75, 'Do it again. This time, something is missing. Really look for it.')] },
      { id: 'six-questions', name: 'Six quick answers', why: 'If you can answer these, you have a role and not just lines.', steps: [
        S(30, 'Who am I? Answer in the first person.'), S(30, 'What are the circumstances: where, when, what just happened?'), S(30, 'What is my relationship to them right now?'), S(30, 'What do I want?'), S(30, 'What is in my way?'), S(30, 'What do I do to get it?'), S(60, 'Play the scene with those answers still warm.')] },
      { id: 'phone', name: 'The other end of the line', why: 'Trains you to hear a partner who is not there, which is most self-tapes.', steps: [
        S(60, 'Call an imaginary friend with news. Really hear their answers. Leave true gaps.'), S(60, 'They say something you did not expect. Let it change your plan.'), S(60, 'Now play your scene as a phone call.')] },
    ] },
  { id: 'strasberg', teacher: 'Lee Strasberg', place: 'The Actors Studio, New York', best: 'ease', note: 'We use only everyday, neutral sensations here. Reliving painful memories alone is not needed, and other great teachers advised against it.',
    idea: 'Release tension first. Then train the senses, so that imaginary things feel real to you.', drills: [
      { id: 'chair', name: 'The chair', why: 'Tension blocks expression. Find it and let it go.', steps: [
        S(45, 'Sit and let the chair hold all of you. Let your head be heavy.'), S(75, 'Move slowly through each part: brow, eyes, jaw, neck, shoulders, hands. Move it, then release it.'), S(45, 'Let out a long easy “haaa” from the chest.'), S(60, 'Stay this loose and say your first three lines.')] },
      { id: 'cup', name: 'The hot drink', why: 'If you can feel a cup that is not there, you can believe a scene that is not real.', steps: [
        S(60, 'Hold a real warm drink. Notice its weight, heat, steam and smell.'), S(75, 'Put it down. Lift the same cup without the cup. Look for the weight first, then the heat.'), S(60, 'Drink from it. Then say a line from your scene over the rim.')] },
    ] },
  { id: 'chekhov', teacher: 'Michael Chekhov', place: 'Chekhov Theatre Studio, Dartington', best: 'truth',
    idea: 'Go through the body and imagination. A full gesture can wake up a want.', drills: [
      { id: 'gesture', name: 'Psychological gesture', why: 'Finds the character’s whole want in one move.', steps: [
        S(30, 'What does your character want: to push, pull, lift, smash, gather, or open?'), S(75, 'Do that as one huge, full-body gesture. Repeat it five times, stronger each time.'), S(45, 'Do it once more and speak your first line at its peak.'), S(75, 'Now stand still. Do the gesture only on the inside, and play the scene.')] },
      { id: 'centre', name: 'Imaginary centre', why: 'Changes your whole physicality without faking it.', steps: [
        S(50, 'Imagine a warm sun in your chest. Walk from there. Speak a line.'), S(50, 'Move it to the tip of your nose, small and sharp. Walk. Speak.'), S(50, 'Move it to your belly, heavy and slow. Walk. Speak.'), S(60, 'Choose the one that fits your character and play the scene.')] },
      { id: 'atmosphere', name: 'Fill the room', why: 'Lets the mood act on you, so you don’t have to pump up a feeling.', steps: [
        S(60, 'Imagine the air is full of a hospital at 3 a.m. Don’t act. Only breathe it.'), S(60, 'Change it to the morning of a festival. Let it move you.'), S(75, 'Choose the air of your scene. Step into it, then speak.')] },
    ] },
  { id: 'practical', teacher: 'Practical Aesthetics', place: 'Atlantic Acting School, New York', best: 'truth',
    idea: 'Four plain steps: what is literally happening, what I want, the essential action, and what it is like for me.', drills: [
      { id: 'four-steps', name: 'Four-step breakdown', why: 'Cuts through confusion in under five minutes.', steps: [
        S(45, 'Literal: say what is happening with no opinion. “I am telling my father I lost my job.”'), S(45, 'Want: what do you need them to say or do?'), S(60, 'Essential action: make it human and simple. “To get someone to give me a second chance.”'), S(60, 'As if: “It’s as if I…” Invent a situation from your own kind of life that would make you do this.'), S(75, 'Drop the script. Do the action to an imaginary person in your own words. Then go to the lines.')] },
    ] },
  { id: 'laban', teacher: 'Rudolf Laban', place: 'Taught in many drama schools', best: 'ease',
    idea: 'Every movement has weight, time and direction. Change those and you change the person.', drills: [
      { id: 'efforts', name: 'Eight efforts, one line', why: 'Gives you eight different readings of one line in four minutes.', steps: [
        S(28, 'Punch: direct, quick, heavy. Do it with your arm, then with the line.'), S(28, 'Dab: direct, quick, light.'), S(28, 'Press: direct, slow, heavy.'), S(28, 'Glide: direct, slow, light.'), S(28, 'Slash: indirect, quick, heavy.'), S(28, 'Flick: indirect, quick, light.'), S(28, 'Wring: indirect, slow, heavy.'), S(28, 'Float: indirect, slow, light.'), S(45, 'Pick the strangest one that worked. Play the scene with it hidden under stillness.')] },
    ] },
  { id: 'voice', teacher: 'Linklater and Berry', place: 'Kristin Linklater; Cicely Berry of the Royal Shakespeare Company', best: 'clarity',
    idea: 'A free voice comes from breath and release. Then the words themselves tell you how to say them.', drills: [
      { id: 'sigh', name: 'Sigh into sound', why: 'Connects breath to voice without pushing.', steps: [
        S(45, 'Let a breath drop in. Let it fall out as a silent sigh. Do not blow.'), S(60, 'On the next sighs add a small “huh”. Feel it in the chest.'), S(60, 'Hum and let the lips buzz. Move the hum up and down.'), S(60, 'Sigh out your first line on the same easy breath.')] },
      { id: 'walk-punctuation', name: 'Walk the thoughts', why: 'You can feel where each thought turns, so you stop rushing.', steps: [
        S(60, 'Walk while reading your lines aloud. At every comma or full stop, change direction.'), S(60, 'Again, faster. Notice which lines are restless and which are calm.'), S(75, 'Stand still and say them. Keep the turns in your mind.')] },
      { id: 'last-words', name: 'Last word up', why: 'Fixes the most common diction problem: fading out.', steps: [
        S(45, 'Say only the last word of each of your lines, clearly.'), S(75, 'Say the full lines and toss an imaginary ball to a partner on each last word.'), S(60, 'Say them quietly. The last word still has to arrive.')] },
    ] },
  { id: 'lecoq', teacher: 'Jacques Lecoq', place: 'École Jacques Lecoq, Paris', best: 'ease', note: 'The tension scale is a common studio exercise that is often linked with Lecoq. Versions differ.',
    idea: 'Start from neutral. The body tells the story before the voice arrives.', drills: [
      { id: 'neutral', name: 'Find neutral', why: 'You can’t build a character on top of your own habits.', steps: [
        S(50, 'Stand with your weight even and your arms loose. What are you adding? Remove it.'), S(60, 'Walk across the room with no story in it.'), S(60, 'Look at the horizon as if for the first time. Only look.'), S(50, 'From neutral, say your first line. Notice the first habit that comes back.')] },
      { id: 'tension', name: 'Seven levels of tension', why: 'Gives you a dial instead of an on-off switch.', steps: [
        S(28, 'One: exhausted, nearly liquid. Say a line.'), S(28, 'Two: relaxed, like a holiday.'), S(28, 'Three: neutral and efficient.'), S(28, 'Four: alert. Something is about to happen.'), S(28, 'Five: suspense. There’s someone at the door.'), S(28, 'Six: passionate. It is happening.'), S(28, 'Seven: rigid. You cannot move.'), S(50, 'Which number is your scene? Begin one lower than you think.')] },
    ] },
  { id: 'status', teacher: 'Keith Johnstone', place: 'Impro, Royal Court and Loose Moose', best: 'ease',
    idea: 'In every exchange, someone goes up and someone goes down. Status is something you do.', drills: [
      { id: 'see-saw', name: 'The see-saw', why: 'Makes any dialogue instantly more alive.', steps: [
        S(50, 'High: keep your head still, hold eye contact, take your time. Say a line.'), S(50, 'Low: touch your face, glance away and back, use short breaths. Same line.'), S(75, 'Play the scene starting high and ending low.'), S(75, 'Now play it starting low and ending high. Which is the real story?')] },
      { id: 'yes-and', name: 'Yes, and', why: 'Kills the fear of going blank. Whatever happens is usable.', steps: [
        S(60, 'Speak for a minute. Every sentence must begin with “Yes, and…”. Do not stop to be clever.'), S(60, 'Start from your scene’s first line and carry on in your own words, as the character.'), S(60, 'Forget a line on purpose, stay in character, and find your way back.')] },
    ] },
  { id: 'camera', teacher: 'Acting for camera', place: 'Taught in screen acting courses', best: 'ease',
    idea: 'The lens reads thought. Keep the need big and the face simple.', drills: [
      { id: 'think-loud', name: 'Think it loud', why: 'If you’re really thinking, you don’t need to pull faces.', steps: [
        S(45, 'Look at your mark beside the lens. Silently think: “I know what you did.”'), S(45, 'Think: “Please don’t go.” Change nothing on your face deliberately.'), S(45, 'Think: “I’m about to laugh.” Hold it in.'), S(75, 'Play your lines and think a different sentence under each one.')] },
      { id: 'entrances', name: 'Before and after', why: 'Scenes begin before the first word and end after the last.', steps: [
        S(45, 'Take ten seconds of life before your first line. What were you doing?'), S(75, 'Play the scene. After the last line, stay for ten seconds.'), S(75, 'Do it again with a different moment before. See how the first line changes.')] },
      { id: 'blink', name: 'Eyes with a reason', why: 'Wandering eyes look like forgotten lines.', steps: [
        S(45, 'Hold your eyeline for a whole thought. Blink when the thought ends.'), S(60, 'Choose one place to look away. Know what you’re looking for there.'), S(75, 'Play the scene with exactly two looks away. No more.')] },
    ] },
]

export const DRILLS = SCHOOLS.flatMap((school) => school.drills.map((d) => ({ ...d, school })))
export const drillById = (id: string) => DRILLS.find((d) => d.id === id)
export const drillSeconds = (d: Drill) => d.steps.reduce((t, s) => t + s.sec, 0)
/** One drill per day, moving to a different school each time, until all have been met. */
const ROTATION = (() => {
  const out: string[] = []
  for (let i = 0; i < 3; i++) for (const s of SCHOOLS) if (s.drills[i]) out.push(s.drills[i].id)
  return out
})()
export const drillFor = (day: number) => drillById(ROTATION[(day - 1) % ROTATION.length])!

export const DICE = {
  verb: ['to seduce', 'to warn', 'to beg', 'to mock', 'to bless', 'to accuse', 'to comfort', 'to dismiss', 'to flatter', 'to threaten', 'to confess', 'to recruit'],
  effort: ['punch', 'dab', 'press', 'glide', 'slash', 'flick', 'wring', 'float'],
  secret: ['you are late for something', 'you love them', 'you are being filmed', 'you have already forgiven them', 'you are hiding a laugh', 'somebody is behind the door', 'you didn’t sleep', 'this is the last time you’ll meet', 'you need the bathroom', 'you know they are lying'],
}
