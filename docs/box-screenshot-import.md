# How a Character Box screenshot becomes a list of characters

**1amndjnudtr.** Settings → Import Inventory → **Import from screenshots**. Read from
`box-screenshot.utils.ts` and `box-screenshot-recognition.service.ts`.

## Why portraits and not text

The import used text recognition (`tesseract.js`) until 1amndjnudtr. It could not work, for three
reasons, and the third one decided:

1. The production bundle of the library exposed no `recognize` function, so the call failed.
2. The page's Content Security Policy refuses the library's files, which come from another site.
3. The game's Character Box screen **prints no names**. With the first two bypassed in a test browser,
   a real screenshot of 25 characters gave 3, all wrong. One was character 230, most likely read
   from the stamina counter "230/230".

## The steps

1. **Find the grid.** The screen always shows five portraits per row, and their frames line up. The
   start and the distance that put all six frame lines on the strongest vertical edges win; the rows
   are found the same way. Nothing depends on the phone's resolution or on how far the box is scrolled.
2. **Compare.** The inner part of each portrait (`BOX_FEATURE_REGION`, without badge, star, level and
   lock) is reduced to 24×24 colour samples and correlated with the same part of every thumbnail the
   app ships.
3. **Decide.** A character is named only at a score of `0.70` or more **and** `0.10` ahead of every
   character with other art. Characters within `0.05` of each other share the same art: the player
   picks. Anything else is shown as not recognised.
4. **Review.** Every portrait is listed beside its name. Nothing is saved before the player confirms.

This is not the Crew Forge matcher ([crew-forge-matching.md](crew-forge-matching.md)), which compares
whole portraits in grey with a threshold of `0.92`. On the same 25 portraits that measure was right too, but
scored `0.85` to `0.91`, so its own threshold would have turned all of them down.

## What was measured (2026-12-11)

Two real 1080×2160 screenshots from 2020, the second scrolled halfway through a row, plus copies of
them at 45 %, 67 % and 133 % and one crop.

| Portrait | Best score |
| --- | --- |
| Fully visible, full size | 0.84 to 0.97 |
| Partly under the box counter | 0.73 and 0.89 |
| Full rows, reduced to 486 px wide | 0.64 to 0.96 |
| Dark backdrop above the box | up to 0.76, with the next one at most 0.05 behind |

Through the real page, in a production build with the security policy on:

| Screenshot | Named | Left to the player |
| --- | --- | --- |
| 25 dual characters | 25 | 0 |
| 25 single characters, scrolled, 2 partly covered | 24 | 1, two characters with the same art |
| A third one, not used while the numbers above were chosen; 2 half covered | 22 | 3 not recognised |

No wrong name in any of the three, checked by eye.

## Known limits

- **Not measured:** a screenshot of the game as it looks today, an iPhone, and a tablet. A tablet that
  shows the box in the middle of a wide screen falls outside the width range of the search, and the
  player is told that no portraits were found.
- **First use on the website downloads the thumbnails**, about 45 MB, and the progress line says so.
  The Android app already holds them.
- A character with no thumbnail in the app cannot be recognised.
- The app's thumbnail must hold the same art as the game. Character 218 is drawn upside down in one of
  the two, so it is the one fully visible portrait of the 75 that was left unrecognised.
- Ships are not read from a screenshot. The OPTCbx file still carries them.
