import type { Script } from './types'

/** How each of your lines could sound. A starting point to try, never a tune to copy. */
export interface Sound { stress: string; stressRoman?: string; note: string }
const i = (stress: string, stressRoman: string, note: string): Sound => ({ stress, stressRoman, note })
const e = (stress: string, note: string): Sound => ({ stress, note })

/** One entry per line you speak, in order. */
export const DELIVERY: Record<string, Sound[]> = {
  'ta-drama': [
    i('வேற', 'Vera', 'Quick and light, almost bored. You are hiding something, so don’t sound guilty.'),
    i('என்ன', 'Enna', 'Quieter and slower. Breathe in first, because you already know the answer.'),
    i('வார்த்தை', 'vaarthai', 'Start fast, like an excuse. Slow down after “Aana”, as if the words are sticking.'),
    i('நம்புனீங்க', 'nambuneenga', 'Soft and simple. Don’t try to cry. Try not to.')],
  'ta-comedy': [
    i('ரொம்ப', 'Romba', 'Bright and too fast. Praise the bike as if that answers the question.'),
    i('பக்கத்துல', 'pakkathula', 'Slow down and choose each word with care, like a lawyer.'),
    i('உள்பக்கத்துல', 'ulpakkathula', 'Hold the pause for one full second, then say the last word small and quick.'),
    i('ஹெல்மெட்', 'Helmet', 'Genuinely proud. This is good news as far as you’re concerned.')],
  'ta-romance': [
    i('இப்போ', 'ippo', 'Casual and slightly too loud. You’re only making noise to cover the silence.'),
    i('என்', 'En', 'Easy and playful, with a smile in the voice. Toss “theriyumaa” away at the end.'),
    i('நீ', 'Nee', 'Drop the joke. Low, plain and not rushed.'),
    i('பயம்', 'bayam', 'Almost under your breath. Let the last word come out as if it surprised you.')],
  'ta-thriller': [
    i('யாரு', 'Yaaru', 'Sleepy and a little annoyed. Nothing is wrong yet.'),
    i('எப்படி', 'eppadi', 'Firm on the first question, then tighter and faster on the second.'),
    i('இல்ல', 'illa', 'Wait before you speak. Flat and certain, because it’s a lie.'),
    i('நீ', 'Nee', 'Very quiet and very steady. Each word separate. You’re in charge now.')],
  'ta-power': [
    i('நல்லது', 'Nalladhu', 'Warm, as if you’re truly pleased. No hurry at all.'),
    i('உக்காருங்க', 'Ukkaarunga', 'Three short, gentle orders. Leave a small gap after each one.'),
    i('முடிவு', 'mudivu', 'Relaxed until “irundhaa”. Pause, then set the ending down softly. Don’t growl.')],
  'ta-grief': [
    i('நான்தான்', 'naan thaan', 'Ordinary, like any other call home.'),
    i('உப்பு', 'Uppu', 'Chatty. You’re telling her something silly you did.'),
    i('திட்டியிருப்ப', 'thittiyiruppa', 'A small laugh sits underneath it.'),
    i('அமைதி', 'amaidhi', 'Slower. Complain about it the way you would about the weather.'),
    i('பணம்', 'panam', 'Practical and quick. You’ve sorted it out, so she needn’t worry.'),
    i('குரல்', 'kural', 'This is where it nearly slips. Barely any voice, and don’t push.'),
    i('நாளைக்கு', 'Naalaikku', 'Pick yourself up. Light again, like a promise you make every day.')],
  'te-drama': [
    i('పాతది', 'Paatadi', 'Vague, then casual. You’ve “only just remembered” it.'),
    i('నన్ను', 'nannu', 'Faster and sharper. You’ve had this argument in your head many times.'),
    i('నా', 'naa', 'Quiet and even. Use their own words back at them.'),
    i('నువ్వు', 'Nuvvu', 'Gentle, with no hurry. Smile a little on the last sentence so that they’ll go.')],
  'te-comedy': [
    i('పొద్దున్నుంచి', 'Poddunnunchi', 'Loud and exhausted, like a hero back from battle.'),
    i('స్ఫూర్తి', 'sphoorti', 'Hunt for the word. When you find it, be delighted with yourself.'),
    i('జీఎస్టీ', 'GST', 'Fast and offended, as if everybody knows this.'),
    i('పెరుగు', 'Perugu', 'Proud on the raita. Then deflate, one word at a time.')],
  'te-romance': [
    i('ఇంకా', 'inkaa', 'Quick denial, then an innocent “look”. You both know it isn’t true.'),
    i('నా', 'naa', 'Lightly pleased with yourself. Keep it small.'),
    i('జీవితం', 'jeevitam', 'Easy on “five minutes”. Let the pause cost you something. Then very simply.'),
    i('వాన', 'Vaana', 'Quiet and happy, almost to yourself.')],
  'te-thriller': [
    i('ఎక్కడ', 'ekkada', 'Bored and polite. You ask everyone this.'),
    i('కరెంటు', 'Current', 'Even more casual, as if you’re just filling in a form.'),
    i('ఊరంతా', 'Oorantaa', 'No triumph. State it like the time of day, then stay silent.'),
    i('ఇంట్లో', 'intlo', 'Each sentence a little lower and slower than the one before. Finish almost kindly.')],
  'te-power': [
    i('ఊరు', 'ooru', 'Calm, like correcting a child’s sums.'),
    i('పడితే', 'padite', 'Simple and slow. It’s a fact, not a boast.'),
    i('చెప్తున్నాను', 'cheptunnaanu', 'Get quieter with each sentence. Close the last word like a door.')],
  'te-grief': [
    i('నీదే', 'neede', 'As if he’s in the next room and has just asked whose it is.'),
    i('వాసన', 'vaasana', 'Breathe in before it. Then a little defensive on the second half.'),
    i('బిజీగా', 'busy-gaa', 'Level and careful. You’ve practised saying this without breaking.'),
    i('ఏం', 'Em', 'A dry, puzzled half-laugh at yourself.'),
    i('ఏ', 'e', 'Open and light, offering him the whole day.'),
    i('ఒక్కసారి', 'Okkasaari', 'Small, like a child asking. Don’t decorate it.')],
  'en-drama': [
    e('Stamps', 'Dry and quick. A little joke to test the air.'),
    e('accurate', 'Light on “not counting”. Then a touch too precise, which gives you away.'),
    e('yours', 'It comes out faster than you meant. Slow down on “and I see yours”.'),
    e('minute', 'Agree at once, then stall. The second “minute” is smaller than the first.')],
  'en-comedy': [
    e('doors', 'Thoughtful, as if it’s a considered professional opinion.'),
    e('commitment', 'Get grander as you go. You’re starting to believe it.'),
    e('Immediately', 'One beat of panic, then perfectly smooth.'),
    e('Heights', 'One honest word. Plain, with no wink.')],
  'en-romance': [
    e('angry', 'Careful and hopeful. Go up a little on the question.'),
    e('guilty', 'Even and sincere. The comedy is in how fair you’re trying to be.'),
    e('yellow', 'Relaxed, then slow down on the last few words. You’ve thought about this person a lot.'),
    e('coffee', 'Say it before you lose your nerve. Toss “It might rain” away with a smile.')],
  'en-thriller': [
    e('call', 'Pleasant on the first sentence. Colder on the question.'),
    e('wall', 'Slow and helpful, as if you’re pointing out a small mistake.'),
    e('else', 'Friendly. Invite them to keep talking.'),
    e('texted', 'Bright and conversational. The threat is in how relaxed you are.')],
  'en-power': [
    e('door', 'Mild, as if you hadn’t noticed the insult.'),
    e('read', 'Agreeable, then genuinely curious. Look round the whole table.'),
    e('company', 'Quiet pride. No anger anywhere.'),
    e('rent', 'Throw away “Nothing”. Be almost apologetic on the last word.')],
  'en-grief': [
    e('two', 'A flat little fact, as you notice it.'),
    e('hands', 'Gentle. You’re forgiving yourself.'),
    e('laughed', 'Warm and quick, until the last word reminds you.'),
    e('asked', 'Irritated and dry. Let it be funny.'),
    e('always', 'Affectionate scolding, as you’ve done a thousand times.'),
    e('one', 'Very simple. Say it to the cup, not to us.')],
  'ta-classic': [
    i('நாகாக்க', 'naa kaakka', 'Clear and unhurried. Every “kaa” is open and separate. Lift a little at the end, because the thought isn’t finished.'),
    i('சொல்லிழுக்குப்', 'sol izhukku', 'Bring it down to rest. Take care over the “zh” in “izhukku”.')],
  'te-classic': [
    i('నొక్క', 'nokka', 'Conversational. Hold up two pinches of something white.'),
    i('రుచుల', 'ruchula', 'Lean in and slow down on “chooda chooda”.'),
    i('పుణ్య', 'punya', 'Warmer. Now you’re talking about people.'),
    i('వినుర', 'vinura', 'Let it settle, like a hand on someone’s shoulder. No recitation tune.')],
  'en-classic': [
    e('trippingly', 'Light and quick. Do what the line says: let it dance on the tongue.'),
    e('town-crier', 'Overdo “mouth it” for one moment, then return to normal for the joke.'),
    e('gently', 'Friendly, like a note between colleagues.'),
    e('action', 'Slow and balanced. This is the part you want them to remember.')],
  'hw-court': [
    e('nine', 'Soft and helpful. You’re only checking a detail.'),
    e('you', 'Still polite, but the smile has gone.'),
    e('eleven', 'Casual, as though it had only just occurred to you.'),
    e('eleven minutes', 'Generous and slow. Give them all the time in the world.'),
    e('Before', 'Build it in three steps. Keep the volume the same and tighten the pace.'),
    e('how', 'Quiet and direct. Let the question hang.'),
    e('Nothing', 'Light and final. You’re already turning away.')],
  'hw-space': [
    e('terrible', 'Tired but amused. Be the calm one.'),
    e('write', 'Easy on the view. Then slower and clearer, so they get a pen.'),
    e('anyway', 'Kind, but with no room to argue.'),
    e('Hard', 'Practical and precise, like reading out a recipe.'),
    e('late', 'Lightly. Both of you know what “late” means.'),
    e('valve', 'Steady. If your voice wants to shake, hold it still.')],
  'hw-noir': [
    e('wet', 'Low, dry and unhurried. Take off an invisible hat.'),
    e('car', 'Two flat facts. Then turn the third into bait.'),
    e('tall', 'Slowly, watching their face more than you listen to yourself.'),
    e('short', 'Quiet. Let the word do the accusing.'),
    e('You', 'Two words with a smile. Don’t touch the glass.'),
    e('cheaper', 'Rueful. There’s real hurt just under the joke.')],
  'hw-coach': [
    e('them', 'Low and close. Make the captain lean in to hear you.'),
    e('tired', 'Short sentences, warming up as you go.'),
    e('scared', 'Admit the first part honestly. Drop your voice on “scared”.'),
    e('standing', 'Let it grow, but save the shout. Heat, not volume.'),
    e('you', 'Very quiet. This is the most important line in the scene.'),
    e('There', 'A grin and a breath out. The storm has passed.')],
  'hw-breakup': [
    e('You', 'Mild. It’s only about plates, isn’t it?'),
    e('home', 'It’s out before you can stop it. Gentle.'),
    e('plates', 'Too quick, and a little bright.'),
    e('asked', 'Slow and level. It’s true, and it’s been waiting for years.'),
    e('Now', 'Tired. Use the box as your excuse.'),
    e('again', 'One long thought with no drama. Fade in feeling, but not in volume.')],
  'hw-heist': [
    e('mostly', 'Patient and professional, like a teacher.'),
    e('dance', 'Delighted by the wedding. Make the question a real invitation.'),
    e('Extremely', 'Smooth and soothing, and slightly slower with every lie.'),
    e('cake', 'Dignified until the last sentence. Then say it fast and very small.'),
    e('two-tier', 'Technical and calm, like a weather report.'),
    e('Go', 'Thrilled. Build speed all the way to the last word.')],
  'hw-hero': [
    e('yet', 'Two quiet words. Out of breath, but not beaten.'),
    e('here', 'Plain. You settled this long ago.'),
    e('was', 'Almost cheerful. Stress “was” so that the hope lands.'),
    e('talking', 'Friendly, as if you had all day. You’re buying time.'),
    e('last', 'Drop to a whisper on “Listen”. Then let relief in.'),
    e('everyone', 'Simple and clear. No hero voice.')],
  'hw-west': [
    e('now', 'Barely move your mouth. Long silence after it.'),
    e('surprises', 'Dry. You’re not impressed.'),
    e('proud', 'Slow and conversational, with the sting saved for the end.'),
    e('him', 'Quieter still. This is about the boy, not about you two.'),
    e('forget', 'Like giving directions. Three steady steps.'),
    e('both', 'Low, tired and completely certain.')],
  'hw-romcom': [
    e('Cardio', 'One breathless word, as if it explains everything.'),
    e('Cleveland', 'Get faster and faster, then hear yourself say the last word.'),
    e('Nobody', 'Full panic. This is as loud as the scene gets.'),
    e('couldn’t', 'The running stops here. Slow, honest and a little embarrassed.'),
    e('now', 'Tiny. You wish the floor would open.'),
    e('Stay', 'Say it, then leave a real silence. Rush the rest to cover it.')],
  'hw-horror': [
    e('Who', 'A soft, playful whisper. You’re humouring him.'),
    e('Remind', 'Still light, but listening hard.'),
    e('down', 'A small gap first. Warm voice, tight throat.'),
    e('me', 'Three short, calm instructions. Don’t look at the door yourself.'),
    e('cold', 'Lie gently. Hold out your hand on the last sentence.'),
    e('Walk', 'Almost no voice. Put a full stop after every word.')],
  'hw-war': [
    e('door', 'Easy and ordinary, as if you had all night.'),
    e('starving', 'Read it back warmly. Hear her kitchen in it.'),
    e('laughing', 'Encouraging, with a small smile.'),
    e('awake', 'Sure of yourself. You know this about mothers.'),
    e('Higher', 'One gentle word. Look up as you say it.'),
    e('she', 'Slow and quiet. Leave space before “Sign your name”.')],
  'hw-boss': [
    e('elsewhere', 'Far too cheerful. Slow down as you hear where the sentence is going.'),
    e('transition', 'Reassuring, as if it were a spa treatment.'),
    e('outside', 'Said before you can stop it. Then freeze.'),
    e('salary', 'Inspirational, like the end of a seminar.'),
    e('have worked', 'Tender and proud. You think this is a compliment.'),
    e('blink', 'Drop the act. A desperate whisper.')],
  'hw-macbeth': [
    e('hereafter', 'Numb. Almost no feeling, and that’s what is frightening.'),
    e('tomorrow', 'Heavy and even, like footsteps. Make each “tomorrow” further away.'),
    e('brief', 'Let some bitterness in. Short and sharp on “Out, out”.'),
    e('shadow', 'Quicker and mocking, then let “heard no more” fall into silence.'),
    e('nothing', 'Allow the anger on “sound and fury”. Then stop, and empty the last word.')],
  'hw-wilde': [
    e('living', 'Brisk, pencil ready. It’s only an item on a form.'),
    e('carelessness', 'Measured and icy. Take a tiny pause before the last word.'),
    e('Found', 'One word of real horror. Start low and rise.'),
    e('hand-bag', 'It needn’t be a shout. Quiet disbelief is fresher.')],
}
export function soundFor(s: Script, line: number): Sound | undefined {
  if (!s.lines[line]?.you) return
  return DELIVERY[s.id]?.[s.lines.slice(0, line).filter((l) => l.you).length]
}
/** Splits a line around its stressed word, so that the word can be marked. */
export function splitStress(text: string, word: string | undefined): [string, string, string] {
  if (!word) return [text, '', '']
  const edge = /[\p{L}\p{M}\p{N}]/u
  let at = text.indexOf(word)
  // Prefer a whole word: “you” should not match inside “your”.
  for (let j = at; j >= 0; j = text.indexOf(word, j + 1)) if (!edge.test(text[j - 1] ?? ' ') && !edge.test(text[j + word.length] ?? ' ')) { at = j; break }
  return at < 0 ? [text, '', ''] : [text.slice(0, at), word, text.slice(at + word.length)]
}
