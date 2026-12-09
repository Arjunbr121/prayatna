# Prayatna (प्रयत्न)

**One quest a day. Become strong.** A personal growth app for body and mind, inspired by the
"System" of growth-RPG stories and rooted in Sanatan practice: jaap, dhyan and the Bhagavad
Gita. Offline, no account, nothing leaves the phone. From Jugaad Labs.

## Run it

```bash
npm install
npx expo install --fix      # aligns native module versions with your Expo SDK
npx expo start -c           # then open in Expo Go or a dev build (Android)
```

Step counting uses `expo-sensors` (Pedometer); reminders use `expo-notifications`. Both load
lazily, so the app still opens if a module is missing. Remote push is not used.

## Checks

```bash
npm test        # engine tests (node --test)
npm run typecheck
```

## What is in this build (milestone 1: the core loop)

- First launch: studio intro, System awakening, name, who you want to become, health check +
  quick test, the rules, the vow (hold 2 s).
- Daily Quest home: body (push-ups, squats, walk/run) + mind (jaap, dhyan, Gita verse), countdown,
  penalty quest after a missed day, one rest day a week, rewards, level-ups.
- Tasks: push-ups/squats (Done, "I did fewer", full/easier, form guide), walk/run (clock timer,
  steps, run ×2), jaap (realistic mala or "Done with my own mala"), Mantra guide (7 mantras),
  dhyan (settle → anchor → returns → bowl, diya flame), Gita path (starter set of 19 verses).
- Bottom bar: Status · Challenges · Quest · Rewards · Me. Status shows Dhairya and you vs Day 1;
  Challenges and Rewards show what is coming; Me has profile, Level road, practice, reminders,
  data backup, helplines and About.

Next: nightly reflection + Trials, stats and stat points, reward boxes and treats, challenges,
My progress share card; then on-device AI. See the PRD.

## Content still to produce

Mantra audio recordings, dhyan voice cues, the full 700-verse Gita path, and a reviewer for all
Sanskrit and meanings.

Made with love by the Jugaad Labs team.
