# ASL Hub (rebuild)

ASL Hub is an offline web app for Deaf and hard of hearing students: each student builds a sign dictionary with their own videos, practices, and grown-ups track spontaneous sign use. Everything is saved on the device. Nothing is sent anywhere.

This repo is the rebuild. It is worked on in phases; see the plan doc "ASL Hub rebuild plan".

## Phase 1 (this version): foundation

- The app is now built with Vite, so it is split into files and can be tested.
- **Works offline for real:** a service worker caches the whole app, and the fonts (Atkinson Hyperlegible, Fredoka) are bundled. The app makes no outside requests.
- **Keeps today's data:** it opens the same database (`sign-dictionary`) and upgrades it from version 2 to 3 without changing any record or video. Settings → Offline & storage shows what was carried over.
- Screens look and work the same as before. The redesign (Student mode, Grown-up area) is Phase 2.

Important: browsers keep data per web address. The upgrade reads existing data only when the new version is published at the **same address** as the old app. On a different address (like a test copy), move data with Settings → Back up on the old app, then Restore on the new one.

## Run it

```
npm ci
npm run dev        # local dev server
npm run build      # builds to dist/
npm test           # unit tests + browser tests
```

Browser tests run in Chromium here, and in Chromium and WebKit (iPad Safari's engine) on GitHub Actions.

## Publishing

Netlify builds from this repo (`netlify.toml`). Deploy previews and branch deploys are free and are the test copy. Only publish to the classroom address when the teacher says go.

## Privacy

Never commit student names, videos, backups or other student information. Test data in `tests/` is made up.

## Phase 3 (Dec 2026, test copy)
- **This week words:** a grown-up stars up to 5 words per student (word page, Grown-up tools). My Dictionary gets a "This week" chip.
- **Words / Phrases switch** on My Dictionary.
- **Built-in pictures:** "Pick a picture" offers about 200 simple pictures by category. They are drawn on the device and saved as the word's picture. There is no outside picture search.
- **Ready-made setups** in Manage: Pre-reader, Beginning reader and Older student. Record sound stays off. Students keep their own settings ("Custom") until a setup is picked.
- **Quick log:** Tracking opens on a quick logger (tap the word, then Save; the other answers stay picked). Reports has **Print IEP summary**.
- The Dev Kit has suites for each feature: focus, dictswitch, presets and quicklog.

## v3.10 (Dec 2026, test copy): the teacher's edits
- **Teacher Portal:** the padlock is now a Teacher Portal button (a teacher at a board), and the grown-up area is called Teacher Portal.
- **Home button** is always in the top bar for students.
- **Realistic hand** for the logo and the iPad home-screen icon.
- **Student pictures:** a student taps their circle on Home to take or choose their own picture. It stays on the iPad and is in backups. Grown-ups can change or remove it in Manage.
- **Dictionary cards show the flash card picture first.** On the word page (and when making a word) a student picks "Picture" or "My sign" for the card.
- **Own pictures first:** Choose a picture, Paste and Take a photo come before Built-in pictures.
- **Manage is the first tab** in the Teacher Portal.
- **Signer wording:** setups are Emerging signer, Developing signer and Older student. "Signing hand" is now "Dominant hand".

## v3.11 (Dec 2026, test copy)
- **Opens on "Who is signing?"** every time, so each student taps their own picture. The student button in the top bar goes back to it.
- **New look:** soft jewel tones (sapphire, dusty teal, plum, amber) on a pale pearl background, softer borders and more space. One very readable font everywhere (Atkinson Hyperlegible Next). Each Home tile has its own colour.
- Messages tile icon fixed (it was blank).

## v3.12 (Dec 2026, test copy)
- **Launch screen:** the app opens on the My ASL Hub logo with two big buttons, **Students** and **Teacher**.
  Students goes to "Who is signing?" (with a Back button to the launch screen). Teacher asks for the PIN, then opens the Teacher Portal on Manage.
- **Home buttons:** a student's Home goes to their own main page. In the Teacher Portal, Home goes to Manage.
  "Leave Teacher Portal" goes back to the launch screen when no student is open.
- **New logo** in the top bar and as the iPad home-screen icon. Pictures are in `public/img/` (the teacher's own Canva art): Students and Teacher buttons, a row of signers on the launch screen, and two kids chatting on "Who is signing?".

## v3.13 (Dec 2026, test copy)
- **Students menu** in the Teacher Portal (in place of "Back to …"): tap it to pick any student, or go to the opening screen.
- **No Home button.** Student pages have a Back button to the main page instead.
- **Setups use the ECC levels:** Early, Emerging, Intermediate and Advanced signer, each matched to a CASLLS stage
  (Pre-Verbal, Pre-Sentence, Simple Sentence, Complex Sentence) and the ECC ASL Development subskills. Saved setups keep working.
- **One teacher picture everywhere** (Teacher button, Teacher Portal logo and button, Grown-up tools).
- **Soft banner** of the five signers (background removed) across the top of the Teacher Portal. Removed from the opening screen.
- **Message board** on the student's main page, with a twinkling star for new messages, instead of a Messages tile.

## v3.14 (Dec 2026, test copy): the teacher's edits
- **Message videos show on the board.** A short video message used to have no still picture, so the board showed an empty box. The camera now takes the still picture after about 1 second, and the app makes one from the video if it is still missing (when sending, when a grown-up approves, and for older messages already on the board).
- **Replies:** each message on the board has a Reply button. Replies show under the message, like a thread. A grown-up checks replies before others see them, the same as messages.
- **Make a new word** button on the word page, so a student can go straight to the next word after saving.
- **My Phrases** has its own button on the main page (four buttons now, a little smaller). The Words / Phrases switch is gone from My Dictionary.

## v3.15 (Dec 2026, test copy): Memory match
- **Memory match** on Practice: flip two cards to find a sign and its picture. With the written word on, a word without a picture pairs with its written word. 2, 3, 4 or 6 pairs. No timer and no score.
- Each pair found counts as a practice try on Practice ("This week").
- The Dev Kit has a `memory` check.

## v3.16 (Dec 2026, test copy): Print for family
- **For families** panel in Manage: **Print for family** next to each student prints one page of their This week words (or their newest words if none are starred): the picture, the word, a small still of the student's own sign, an optional note to the family, and space for the family to write back.
- Nothing is sent anywhere. The page is only printed, like the IEP summary.
- The Dev Kit has a `homecard` check.
