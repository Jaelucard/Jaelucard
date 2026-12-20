# Pit wall

The [refresh workflow](../.github/workflows/pit-wall.yml) rebuilds the two self-contained SVGs daily at 01:17 Singapore time, on changes to the generator and on manual runs from Actions. Only changes to the two cards are committed. The README uses the mobile layout at 700 px and below.

## Scoring

Each sector covers 14 completed calendar days, oldest first. The total counts distinct commit SHAs returned by GitHub commit search for `author:Jaelucard is:public`. Commit author dates are grouped in Singapore time. The fastest lap is the busiest day in the 42-day window. Ties go to the most recent day. GitHub searches indexed default branches, so totals can differ from the contribution graph. Incomplete searches fail the job and leave the last published cards intact.

## Editing

Run `node --test` and `node src/update.mjs` from the repository root with Node 24. No extra packages or personal token are required. The update needs network access to the public GitHub API.

- Edit the stack and layouts in [render.mjs](render.mjs).
- [radio.json](radio.json) contains selected radio excerpts and sources from [my portfolio](https://github.com/Jaelucard/jaelucard.github.io/blob/main/src/features/radio-quotes/quotes.ts). Add three at a time for a complete lap. The display changes with each sector. Reduced motion keeps the first quote on screen.
- [portrait.svg](portrait.svg) contains the ASCII duck and skyline. The [Marina Bay route](track.json) comes from my portfolio and uses [Tomislav Bacinger’s circuit data](LICENSE-track.txt).
- The terminal layout was inspired by [Yiqing Du’s profile](https://github.com/sujiiiiin/sujiiiiin).
