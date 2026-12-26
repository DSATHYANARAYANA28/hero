# Nadi: 90 days of acting practice

Fifteen, thirty or fifty-five minutes a day in Tamil, Telugu and English, with a scene partner who speaks, listens and answers.

## Run it
`npm install`, then `npm run dev`, then open http://localhost:3000

## Turn on account sync (once)
1. In Supabase, open SQL Editor, paste all of `supabase/schema.sql`, and run it.
2. In the site, choose Sign in, then Create an account, and open the link in the email.

Without this, progress is saved in the browser only.

## When you deploy
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` on the host.
- In Supabase, Authentication, URL Configuration, set the Site URL to the live address.
- The camera needs HTTPS (localhost is exempt).

## Where things live
- `src/content/scripts.ts`: scenes, in native script, English letters and English meaning
- `src/content/course.ts`: the 90-day course, warm-ups and sources
- `src/content/hollywood.ts`: longer original English scenes in big-screen styles, plus two classics
- `src/content/academy.ts`: guided drills from twelve acting traditions
- `src/lib/partner.ts`: how the scene partner times lines and hears you finish (tested)
- `src/content/delivery.ts`: how each of your lines could sound, and the word to lean on
- `src/lib/voice.ts`: measures pace, pauses, endings and pitch range for each line (tested)
- `src/ui/Booth.tsx`: records a real person as your scene partner; recordings stay on the device
- `src/lib/logic.ts`: day, streak and recall rules (tested)
- Videos: this browser's IndexedDB, never uploaded
