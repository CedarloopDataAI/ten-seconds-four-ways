# Ten seconds, four ways

[Open the archive](https://ten-seconds-four-ways.beacon.host/) · [Inspect the second flight](https://ten-seconds-four-ways.beacon.host/#honey/150) · [Follow the missing pearl](https://ten-seconds-four-ways.beacon.host/#plume/30)

On 29 December 2026, Cedarloop Data AI released four portrait games for [Slapjam AI #4](https://itch.io/jam/slapjam-ai-4). All four used the same theme, “10 Seconds”. The following day we put their clocks side by side. Pause anywhere and compare what you can learn in the same second.

![At five seconds the bees are still approaching, five photos have developed, eight stitches are in place and Lulu is on the middle floor.](media/s05.webp)

## Try it

Open `index.html` in a recent browser or serve this directory as static files. No build, account, microphone, API key or package installation is needed. Choose **УКР** to switch to Ukrainian. The game footage keeps its original English labels.

* Play starts the untouched reel at zero. Drag the ruler or use the arrow keys to move a second at a time. Shift and an arrow step through individual frames with video support.
* Open a recording, try a guess and use its clue to jump back to the relevant evidence. A correct answer earns one green mark. Reset answers to start over.
* The chain icon bookmarks a view and frame. Try `#plume/30` for Hotel Plume at one second. In a local file the address bar updates without copying your file path. Answers stay in memory.
* A browser without H.264 playback can use eleven stills. All four questions are solvable at whole seconds.

## Four public checks

Our records show when we first verified each public page on 29 December in UTC. These checks only establish that a page was reachable by then. The calendar day can differ in another time zone.

| UTC | Recording | What the player controls |
| --- | --- | --- |
| 15:50 | [Honey Rewind](https://cedarloopdataai.itch.io/honey-rewind) | A second flight beside the first flight's replay |
| 16:46 | [Tuck for Ten](https://cedarloopdataai.itch.io/tuck-for-ten) | The pose caught by each of ten shutters |
| 19:41 | [Silkmates](https://cedarloopdataai.itch.io/silkmates) | Two ends of a single thread, here in solo mode |
| 23:54 | [Ten Seconds at Hotel Plume](https://cedarloopdataai.itch.io/ten-seconds-at-hotel-plume) | Which witness statement to revisit before accusing a bird |

## How the reel works

The game builds predate this archive. On 30 December we added a controlled clock and read-only state probes to local copies and supplied scripted input. We fixed Silkmates and Hotel Plume to seed 20261229. The original scoring and decision rules ran in a browser. The game links above lead to the playable releases. This repository contains the archive and its captures.

We sampled four 432 × 768 canvases at 30 Hz. Frames 0 and 300 include the beginning and the exact ten-second boundary. That last sample matters for one of the questions. FFmpeg scales each lane to 324 × 576, joins the four horizontally and writes a silent H.264 stream. A single media clock drives every view. Whole seconds use separate WebP stills at the original resolution per lane.

`observations.js` holds changes in state. Hotel Plume labels the most recent whole-second snapshot. `timeline.js` maps frames to observations and validates bookmarks. `copy.js` holds the languages, transcripts and individual replies. `reel.js` handles the shared decoder, the fallback, the ruler and the four questions.

## Check the evidence

With recent Node.js, run `node checks/verify.mjs`. The script works offline. It checks all 25 site files against SHA-256 digests, compares the event list with the saved observations at every frame, exercises all 1,505 view / time pairs and derives the four answers. This verifies internal consistency. The inputs are scripted demonstrations and say nothing about how often human players succeed.

Each row in `checks/frames.json` contains the frame index, number of open flowers, blue pair flag, photos, diving score, turns, held input flag, completed stitches and weaving score. At a whole second it also contains six names, left then right on floors three, two and one.

We tested a hypothetical “close” hint against 200 short campaigns of ten Hotel Plume cases each. Each case had a unique culprit. We checked each of the five wrong accusations against all clues. In `checks/alternatives.json`, the key is the number of clues and the conflicts array counts wrong accusations with zero, one, two or three contradictions. Calling one or two contradictions “close” would label all five innocent birds the same way in 805 cases. The released game gives a specific alibi. This archive points back to a particular frame.

## Credits

Cedarloop Data AI used OpenAI Codex to build the games and archive, script the captures, write and translate the text and check results. The games include AI-generated artwork. The reel contains no audio. No personal activity export was used.

DM Sans, Fraunces and Space Mono are distributed under the SIL Open Font License. Their copyright notices and licenses are in [type](type/). The credits refer to the fonts. This repository does not grant a separate license for the game artwork.

