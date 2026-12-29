# Shaadi Cup (0.45): state on 29 Dec 2026, 13:30 IST

Built and tested on top of 0.44.0, but WITHOUT voices. Ankur has to say yes to the story first. Nothing is recorded.

- `game.patch` and `tests.patch`: apply on the 0.44.0 source (`patch -p1`). Files changed: tale.js, cup.js, venues.js, living.js, world.js, index.html.
- `script.py`: all seven films (Hindi and English) with pauses and directions. About 4,430 ElevenLabs credits.
- `WCUES` in tale.js holds GUESSED times made from the length of the lines. After recording, replace them with the real times (key, start, end), as was done for `CUES` of the Mohalla films.
- Sound files go to `tales/shd-*-hi.mp3` and `tales/shd-*-en.mp3`. The test `every_film_of_the_league_is_heard` fails until all fourteen exist. That is on purpose.
- Voices still to choose with him: Bittu, Pihu, Fufaji, the photographer, Rinki. The storyteller is the same as before.
- To do on release: version number, release note, taking the league off the "coming" list in the plan.
