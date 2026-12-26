import { HOLLYWOOD } from './hollywood'
import { SCRIPTS } from './scripts'
import type { Genre, Lang, Script } from './types'

export type Axis = 'lines' | 'clarity' | 'ease' | 'truth'
export interface Exercise { name: string; how: string; axis: Axis }
export interface Week { title: string; aim: string; genre: Genre; ex: Exercise[] }

const x = (axis: Axis, name: string, how: string): Exercise => ({ axis, name, how })

export const WEEKS: Week[] = [
  { title: 'Be seen', aim: 'Make the camera boring. Nothing you record this week has to be good.', genre: 'drama', ex: [
    x('ease', 'Sixty seconds of nothing', 'Look into the lens for one minute. Do not perform. Notice every urge to smile, fix your hair or look away, and let each one pass.'),
    x('truth', 'Name what is there', 'Aloud, name ten things you can really see in the room. Say each one only after you have truly looked at it. That honest tone is your acting voice.'),
    x('lines', 'Say it in your own words', 'Read the scene twice, put it down, and retell the whole thing in your own words. If you know what happens, the lines have somewhere to sit.'),
    x('clarity', 'Half speed', 'Say each of your lines at half speed, finishing the last sound of every word. Most tongue slips are simply rushing. Then go back to normal speed.'),
    x('ease', 'Shake, drop, speak', 'Shake out your hands, shoulders and jaw for thirty seconds. Drop your shoulders, breathe out fully, and start your first line on the next breath.'),
    x('truth', 'Talk to one person', 'Choose a real person you know. Put a mark beside the lens and tell that person your lines. Not an audience, just them.'),
  ]},
  { title: 'Listen first', aim: 'Your line is an answer. Stop waiting for your turn and let the other person cause it.', genre: 'comedy', ex: [
    x('truth', 'Mirror repetition', 'From Meisner. Say one true thing you see in the mirror: “You look tired.” Repeat it, letting the tone change only when something in you changes.'),
    x('truth', 'What changed?', 'Read each of their lines aloud, then stop and say what it does to you: “that stings”, “that’s a relief”. Only then answer.'),
    x('lines', 'Cue words', 'Find the word in each of their lines that makes you need to speak. Learn that trigger, not just the end of their sentence.'),
    x('truth', 'Answer in silence', 'Play the scene without your words. Only think your replies while the partner speaks. The camera should still understand you.'),
    x('clarity', 'Catch the last word', 'Carry energy right through your final word. Record three lines and check that you do not fade at the end of any of them.'),
    x('ease', 'Do it badly on purpose', 'Give the worst, hammiest version you can. Then do it simply. Once you have survived the worst take, the fear has less to hold.'),
  ]},
  { title: 'Want something', aim: 'Flat acting is usually acting without a goal. Give every line a job to do.', genre: 'romance', ex: [
    x('truth', 'One clear want', 'Finish this sentence for the scene: “I want them to ___.” Make it something you would be able to see happen. Play only that.'),
    x('truth', 'Verbs, not moods', 'Never play “sad”. Write a verb over each line: to beg, to tease, to warn. Do the verb to the other person.'),
    x('lines', 'Learn by verb', 'Cover your lines and look only at the verbs. Let each verb pull its line back to you. Meaning is a stronger hook than word order.'),
    x('truth', 'Raise the stakes', 'Play the scene as if you will never see this person again. Then play it as if you see them daily. Notice what changed.'),
    x('truth', 'Three tactics', 'Pick one line. Say it to charm, to threaten, and to beg. Keep the one that surprised you.'),
    x('ease', 'Eyes off yourself', 'Before you record, ask what the other person’s face is doing. Nerves live in self-watching, so give your attention away.'),
  ]},
  { title: 'Under the words', aim: 'People rarely say what they mean. Find the thought beneath the line.', genre: 'thriller', ex: [
    x('truth', 'Speak the subtext', 'Before each line, whisper what you really mean. Then say only the written line, still thinking the whisper.'),
    x('truth', 'The secret', 'Give yourself one secret the other person must not learn. Never show it. Just work to hide it.'),
    x('clarity', 'Quiet and clear', 'Say the scene at library volume. Keep every consonant sharp. Quiet should never mean mumbled.'),
    x('truth', 'Earn the pause', 'A pause is a decision, not a gap. Choose one place to stop, and know exactly which thought fills it.'),
    x('lines', 'Start anywhere', 'Get your phone to pick a number, and start the scene from that line. If you can only start at the top, you have learned a song, not a scene.'),
    x('ease', 'Tension scan', 'Record once. Watch only your forehead, jaw and hands. Release the tightest one and record again.'),
  ]},
  { title: 'Take the room', aim: 'Power is stillness. The less you need, the more they watch.', genre: 'power', ex: [
    x('ease', 'Plant your feet', 'Play the scene without shifting your weight once. If you move, it must be because you chose to.'),
    x('truth', 'High and low status', 'Say a line as the most important person in the room, then as the least. Watch what your head, eyes and pace do by themselves.'),
    x('clarity', 'Low and forward', 'Hum on a comfortable low note, feel the buzz in your lips, and slide into the line. Power comes from resonance, not from pushing your throat.'),
    x('truth', 'Blink less', 'Hold your eyeline through an entire line and blink only between thoughts. Compare it with your normal take.'),
    x('lines', 'Walk it in', 'Give each line a move: a step, a turn, sitting down. Actors in studies recalled lines better when the lines were tied to movement.'),
    x('truth', 'Threat with a smile', 'Play the most dangerous line as the kindest. Contrast is more frightening than volume.'),
  ]},
  { title: 'Feel without forcing', aim: 'Do not squeeze for tears. Do the task, and let the feeling follow.', genre: 'grief', ex: [
    x('truth', 'Nine rasas, one line', 'Say one line nine ways: love, laughter, sorrow, anger, courage, fear, disgust, wonder, peace. This is the navarasa, our own map of emotion.'),
    x('truth', 'Breath leads', 'Try the breath of each feeling before the feeling: short and high for fear, long and low for peace. Let the breath start the change.'),
    x('truth', 'Fight the tears', 'People in pain try not to cry. Play the effort to hold it together and leave the crying alone.'),
    x('truth', 'What if?', 'Ask “what if this happened to me?” and answer in detail. Use imagination. You never need to reopen a real wound to act well.'),
    x('lines', 'Images, not words', 'Give each line one picture: the cup, the shirt, the kitchen. See the picture and the words will come.'),
    x('ease', 'Step out', 'After the take, say your own name, today’s date and what you will eat next. Leaving a role is a skill too.'),
  ]},
  { title: 'Your instrument', aim: 'Back to the first scenes, from memory. Now give them music.', genre: 'drama', ex: [
    x('clarity', 'Vowels only', 'Say your lines using only their vowels, then only their consonants, then together. Vowels carry feeling and consonants carry meaning.'),
    x('clarity', 'One stressed word', 'Choose the single most important word in each line. Say the line three times, moving the stress. Notice how the meaning moves.'),
    x('clarity', 'Three speeds', 'Run the scene slow, very fast, then natural. Any line that trips at speed needs ten slow repetitions.'),
    x('lines', 'Lines while busy', 'Run your lines while folding clothes or washing up. If they survive a distraction, they will survive a set.'),
    x('clarity', 'Pencil test', 'Exaggerate your mouth shapes silently, then speak. It has the same effect as the old pencil-in-the-teeth drill without clenching your jaw.'),
    x('truth', 'Change the music', 'Record your line and hum its tune. If every line has the same tune, change where one of them ends.'),
  ]},
  { title: 'Land the joke', aim: 'Comedy is truth played seriously, with precise timing.', genre: 'comedy', ex: [
    x('truth', 'Dead serious', 'Play the comic scene as if it were a tragedy for your character. The more it matters to you, the funnier it is.'),
    x('truth', 'Hold for the turn', 'Take one beat before the surprising word. Try half a second, one second and two. Keep the best.'),
    x('clarity', 'Clean set-up', 'Say the set-up line plainly and clearly. If they miss a word of it, the joke has nothing to stand on.'),
    x('truth', 'The reaction shot', 'Record only your face while the partner talks. Half of comedy is watching somebody realise.'),
    x('ease', 'Recover out loud', 'Make a mistake on purpose mid-scene and continue without stopping, apologising or making a face. Do it three times.'),
    x('lines', 'Quick pickup', 'Run the scene with no gap between lines. Speed shows you which lines you only half know.'),
  ]},
  { title: 'Close-up', aim: 'In a close-up, thinking is enough. Do less and mean more.', genre: 'romance', ex: [
    x('ease', 'Three frames', 'Record the same line in wide shot, mid shot and close-up. Shrink the gestures each time and keep the thought the same size.'),
    x('truth', 'Eyeline', 'Put a mark right beside the lens. That is your partner’s eyes. Leave them only when a thought takes you away, and then come back.'),
    x('truth', 'Think it first', 'Let us see the thought arrive before the words. Record a line with half a second of thinking in front of it.'),
    x('truth', 'Don’t say I love you', 'Pick an ordinary line. Mean “I love you” and never show it. Watch for what leaks out.'),
    x('lines', 'Match the take', 'Do two takes with exactly the same words and moves. On set, you will need to repeat yourself for every angle.'),
    x('ease', 'Stay after the line', 'Finish your last line and stay in the scene for five more seconds. Editors love those seconds.'),
  ]},
  { title: 'Hold the tension', aim: 'Suspense is what you do not release.', genre: 'thriller', ex: [
    x('truth', 'Listen to the house', 'Sit still and find the quietest sound you can hear. That is exactly how a frightened person listens. Play the scene from there.'),
    x('truth', 'Two thoughts at once', 'Speak calmly to the partner while silently counting the exits. The camera will catch the split.'),
    x('clarity', 'Breath under fear', 'Jog on the spot for thirty seconds, then deliver your lines clearly. Control the words while the body is racing.'),
    x('truth', 'Discover it', 'Play each piece of news as if you have never heard it. Ask what you expected to hear instead.'),
    x('lines', 'Three-minute learn', 'Take a scene you have not done and give yourself three minutes to learn half of it. Work by meaning first, then recall.'),
    x('ease', 'One take only', 'You are allowed one take today. Breathe, commit and keep it, whatever happens.'),
  ]},
  { title: 'Become someone', aim: 'Build a person who is not you, from facts and habits.', genre: 'power', ex: [
    x('truth', 'Ten facts', 'Write ten facts about the character that are not in the script: what they eat, who they owe, what they hide. Use only one.'),
    x('truth', 'Lead with a body part', 'Walk leading with your chest, then chin, then hips. Find the walk that belongs to this person.'),
    x('clarity', 'A voice of their own', 'Change only one thing: pace, pitch or volume. Keep it honest enough that your family would believe it.'),
    x('truth', 'Borrow from the street', 'Watch a stranger for two minutes, politely. Borrow one gesture and give it to your character.'),
    x('truth', 'Defend them', 'Speak for one minute as your character, explaining why they are right. Nobody is a villain to themselves.'),
    x('lines', 'Switch language', 'Say the meaning of your lines in another of your three languages, then return to the original. You will hear the meaning again.'),
  ]},
  { title: 'The audition', aim: 'Turn practice into a self-tape that somebody could cast.', genre: 'grief', ex: [
    x('ease', 'Set the frame', 'Landscape, camera at eye level, chest to just above the head. Plain wall, soft light on your face. Always follow the casting call if it asks for something else.'),
    x('ease', 'The slate', 'Practise your introduction into the lens: name, height, city, languages. Say it like meeting a colleague, not like a school roll call.'),
    x('truth', 'Strong choice, then opposite', 'Record your best idea. Then record the opposite idea just as committed. Directors want to see that you can move.'),
    x('truth', 'Take a direction', 'Pick a note at random: “faster”, “she already knows”, “you are enjoying this”. Apply it at once, without discussion.'),
    x('lines', 'Cold read', 'Open any scene you do not remember. Look down for a phrase, look up to say it. Never speak to the page.'),
    x('ease', 'Tape it and let go', 'Record three takes, choose one and stop. Finishing is a skill, and so is not re-watching it forty times.'),
  ]},
]

export const FINALE: Exercise[] = [
  x('ease', 'Tamil audition', 'Choose your strongest Tamil scene. Slate, then record it as a real audition.'),
  x('ease', 'Telugu audition', 'Choose your strongest Telugu scene. Slate, then record it as a real audition.'),
  x('ease', 'English audition', 'Choose your strongest English scene. Slate, then record it as a real audition.'),
  x('truth', 'The one that scares you', 'Pick the genre you have been avoiding. Record that one.'),
  x('truth', 'Show someone', 'Show one take to one person you trust. Ask a single question: “Where did you believe me?”'),
  x('truth', 'Day 1, again', 'Perform your very first scene. Then watch Day 1 and today side by side.'),
]

export const TOTAL_DAYS = 90
export const LANGS: Record<Lang, { name: string; native: string; act: string; bcp: string }> = {
  ta: { name: 'Tamil', native: 'தமிழ்', act: 'நடி', bcp: 'ta-IN' },
  te: { name: 'Telugu', native: 'తెలుగు', act: 'నటించు', bcp: 'te-IN' },
  en: { name: 'English', native: 'English', act: 'Act', bcp: 'en-IN' },
}
export const GENRES: Record<Genre, string> = {
  drama: 'Drama', comedy: 'Comedy', romance: 'Romance', thriller: 'Thriller', power: 'Power', grief: 'Grief', classic: 'Classic',
}
export const AXES: Record<Axis, { name: string; ask: string }> = {
  lines: { name: 'Lines', ask: 'Did the words come without hunting?' },
  clarity: { name: 'Clarity', ask: 'Could a stranger catch every word?' },
  ease: { name: 'Ease', ask: 'Were you free of nerves in the body?' },
  truth: { name: 'Truth', ask: 'Did you believe yourself?' },
}

export type StageId = 'warm' | 'academy' | 'craft' | 'lines' | 'take' | 'big' | 'review'
/** `core` stages finish a day. The others make it a full academy session. */
export const STAGES: { id: StageId; name: string; min: number; core: boolean }[] = [
  { id: 'warm', name: 'Warm up', min: 6, core: true },
  { id: 'academy', name: 'Academy', min: 5, core: false },
  { id: 'craft', name: 'Craft', min: 7, core: true },
  { id: 'lines', name: 'Learn lines', min: 8, core: true },
  { id: 'take', name: 'Take', min: 6, core: true },
  { id: 'review', name: 'Watch back', min: 3, core: true },
  { id: 'big', name: 'Big scene', min: 20, core: false },
]
export type Session = 'quick' | 'core' | 'full'
export const SESSIONS: Record<Session, { name: string; stages: StageId[] }> = {
  quick: { name: 'Short', stages: ['warm', 'take', 'review'] },
  core: { name: 'Standard', stages: STAGES.filter((s) => s.core).map((s) => s.id) },
  full: { name: 'Full academy', stages: STAGES.map((s) => s.id) },
}
export const sessionMinutes = (id: Session) => STAGES.filter((s) => SESSIONS[id].stages.includes(s.id)).reduce((t, s) => t + s.min, 0)
/** Two days on each big scene: learn it, then play it. */
export const bigSceneFor = (day: number) => HOLLYWOOD[Math.floor((day - 1) / 2) % HOLLYWOOD.length]

export interface Plan {
  day: number; week: number; weekTitle: string; aim: string; genre: Genre
  lang: Lang; script: Script; craft: Exercise; show: boolean; round: 1 | 2
}

const LANG_ORDER: Lang[] = ['ta', 'ta', 'te', 'te', 'en', 'en']
const pick = (lang: Lang, genre: Genre) => SCRIPTS.find((s) => s.lang === lang && s.genre === genre)!

/** The whole programme is a pure function of the day number. */
export function planFor(input: number): Plan {
  const day = Math.min(Math.max(1, Math.floor(input)), TOTAL_DAYS)
  if (day > 84) {
    const i = day - 85
    const lang = (['ta', 'te', 'en', 'te', 'en', 'ta'] as Lang[])[i]
    const genre: Genre = i === 5 ? 'drama' : 'classic'
    return { day, week: 13, weekTitle: 'Your showreel', aim: 'Six auditions. Then compare them with Day 1.', genre, lang, script: pick(lang, genre), craft: FINALE[i], show: true, round: 2 }
  }
  const w = Math.floor((day - 1) / 7)
  const d = (day - 1) % 7
  const week = WEEKS[w]
  const show = d === 6
  // Show day rotates languages, so each one gets its own performance day.
  const lang = show ? (['ta', 'te', 'en'] as Lang[])[w % 3] : LANG_ORDER[d]
  const craft = show
    ? x('ease', 'Show day', 'Perform this week’s scene start to finish, twice. No stopping, no restarting, whatever happens. The second take is yours to keep.')
    : week.ex[d]
  return { day, week: w + 1, weekTitle: week.title, aim: week.aim, genre: week.genre, lang, script: pick(lang, week.genre), craft, show, round: w >= 6 ? 2 : 1 }
}

export const WARMUP: { name: string; how: string }[] = [
  { name: 'Unlock', how: 'Roll your shoulders, shake out your hands, massage your jaw with your fingertips and yawn on purpose.' },
  { name: 'Breathe', how: 'In through the nose for four, out on a quiet “sss” for eight. Five times. Let your belly move, not your shoulders.' },
  { name: 'Hum', how: 'Hum gently, or through a drinking straw, sliding low to high and back for one minute. It should feel easy. Stop if it hurts.' },
  { name: 'Articulate', how: 'Say today’s twister three times slowly, three times at normal speed, then once fast.' },
]
export const TWISTERS: Record<Lang, { n: string; r?: string }[]> = {
  ta: [
    { n: 'யாரு தச்ச சட்டை? தாத்தா தச்ச சட்டை.', r: 'Yaaru thacha sattai? Thaatha thacha sattai.' },
    { n: 'ஏழைக் கிழவன் வாழைப்பழத் தோல் வழுக்கி விழுந்தான்.', r: 'Ezhai kizhavan vaazhaippazha thol vazhukki vizhundhaan.' },
    { n: 'ஓடுற நரியில ஒரு நரி சின்ன நரி.', r: 'Odura nariyila oru nari chinna nari.' },
  ],
  te: [
    { n: 'ఎర్ర లారీ, తెల్ల లారీ.', r: 'Erra lorry, tella lorry.' },
    { n: 'కాకీక కాకికి కాక కేకికా?', r: 'Kaakeeka kaakiki kaaka kekikaa?' },
    { n: 'లక్ష భక్ష్యాలు భక్షించే లక్ష్మయ్యకు ఒక భక్ష్యం లక్ష్యమా?', r: 'Laksha bhakshyaalu bhakshinche Lakshmayyaku oka bhakshyam lakshyamaa?' },
  ],
  en: [
    { n: 'Red leather, yellow leather.' },
    { n: 'The lips, the teeth, the tip of the tongue.' },
    { n: 'Unique New York, you need New York.' },
  ],
}

export const TRADITIONS: { label: string; href: string }[] = [
  { label: 'Yale, first-year acting study', href: 'https://www.drama.yale.edu/training/acting/plan-of-study' },
  { label: 'RADA, BA (Hons) in Acting', href: 'https://www.rada.ac.uk/acting/ba-hons-acting/' },
  { label: 'HB Studio, the Uta approach', href: 'https://www.hbstudio.org/hagen-institute/the-uta-approach/' },
  { label: 'Practical Aesthetics, overview', href: 'https://en.wikipedia.org/wiki/Practical_aesthetics' },
  { label: 'Laban’s eight efforts', href: 'https://www.theatrefolk.com/blog/laban-movement-the-eight-efforts' },
  { label: 'Stanislavski’s successors', href: 'https://www.backstage.com/advice-for-actors/acting-teachers/acting-methods-part-2-stanislavskys-successors/' },
]

export const METHOD: { claim: string; body: string; label: string; href: string }[] = [
  { claim: 'Learn the meaning, not the words', body: 'Psychologists Helga and Tony Noice found that actors learn lines through what the character is trying to do. Movement tied to a line also helped recall. That is why every line here has a verb.', label: 'Association for Psychological Science', href: 'https://www.psychologicalscience.org/observer/to-be-or-or-um-line' },
  { claim: 'Test yourself, with gaps', body: 'Recalling something beats rereading it, and spacing the attempts helps it last. Most of that research uses study material, not scripts, so using it for lines is a sensible extension. The trainer hides your lines and brings scenes back on a widening schedule.', label: 'Karpicke, retrieval-based learning review', href: 'https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf' },
  { claim: 'Meet the camera in small doses', body: 'Exposure is a well-established way to work with fear. Saying “I’m excited” before you perform may change how you feel, although a 2025 replication found no visible improvement in performance. So the daily take matters more than the pep talk.', label: 'Brooks 2014, on reappraising nerves', href: 'https://pubmed.ncbi.nlm.nih.gov/24364682/' },
  { claim: 'Answer, don’t recite', body: 'Meisner’s repetition work trains you to react to the other person instead of performing at them. It is a long-standing studio practice rather than a lab-tested one.', label: 'Backstage, guide to the repetition exercise', href: 'https://www.backstage.com/magazine/article/meisner-technique-exercises-76063/' },
  { claim: 'Warm up gently', body: 'Humming and straw work partly close the mouth, which makes it easier for the voice to start. Singers and performers use them widely as a warm-up.', label: 'Research on straw phonation', href: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9450716/' },
  { claim: 'Tape like a professional', body: 'Follow the casting call exactly. When it says nothing, choose a plain background, clear sound, an evenly lit face and an eyeline just beside the lens.', label: 'SAG-AFTRA, self-tape tips', href: 'https://sagaftra.org/casting-directors-dish-self-tape-tips' },
]
