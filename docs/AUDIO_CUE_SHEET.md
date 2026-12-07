# Field Notes interface audio

Baseline `7e21da4` used nine cues selected from a 40-file DAEDAL pack at build time, with remote SFXMint URLs if the build download failed. Its generic capture-phase listener guessed cue types before the app applied state changes. The baseline’s mapping and decoded durations are in the analysis file. No listening room or human listener was available for the baseline or candidate. [Measurements](verification-artifacts/audio-performance/audio-and-image-analysis.json)

## Source evaluation

| Candidate | Material evaluated | Outcome |
| --- | --- | --- |
| xkeril, Switch Collection | All 10 creator-published high-quality previews. Measured distinct pressure and release events in push button, kettle, rotary and wooden latch recordings. | Three natural push-button takes, separate engage and release, selector, detent and aperture transients. [Pack](https://freesound.org/people/xkeril/packs/33760/) |
| Anthousai, Rustling | All three previews. Compared folding with two crumpling recordings and marked individual clusters for trims. | Paper for the apertures, forward cloud and route cover. [Pack](https://freesound.org/people/Anthousai/packs/22452/) |
| Sheyvan, Paper | All 12 previews. Compared page turns, paper movement and paper or carton impacts. | About page turn, reverse cloud and the soft failed-result impact. [Pack](https://freesound.org/people/Sheyvan/packs/27901/) |
| DAEDAL, the baseline | All 40 WAVs available from the baseline build. Decoded the nine deployed mappings and measured their durations. | Retired the baseline palette and its build-time download. [Creator collection](https://daedal.art/resources/ui-sounds/) |
| Kenney and Sonniss | Checked the creator’s pack listing and the current GDC bundle license. | Kenney was previously tried. Sonniss restricts redistributing stand-alone effects, including edited variants. [Kenney](https://opengameart.org/content/interface-sounds), [Sonniss](https://sonniss.com/gdc-bundle-license/) |

The evaluated files were the creator-published high-quality previews. Freesound requires an account for full-resolution originals. Each selected recording’s own page showed CC0. The manifest includes the creator, original page, exact downloaded file, SHA-256, retrieval date and edit details. The original downloaded previews are retained locally in the raw evidence directory. The WAVs in source control are the edited delivery copies. [Machine-readable manifest](../src/audio/manifest.json), [CC0 legal code](https://creativecommons.org/publicdomain/zero/1.0/legalcode)

Apple’s interaction sound session illustrates why a frequent action needs closely related variation and why larger cues need to follow the visual event. The Field Notes palette uses three natural takes at a common pitch and level. Navigation, paper apertures and the cloud crossing use shorter or softer edits from the same families. [Apple sound design session](https://developer.apple.com/videos/play/wwdc2023/10271/)

## Cue sheet

| Cue | Actual playback trigger | Length | Cue gain |
| --- | --- | ---: | ---: |
| `activate` | Existing external and email links, valid draft handoff, companion send and reset, intro replay or skip | 85–91 ms, three takes | 0.38 |
| `toggleOn`, `toggleOff` | Resulting theme, pause, companion focus, roaming, tips, fullscreen and sound preference state | 121 / 87 ms | 0.36 / 0.34 |
| `navigate` | Accepted instant route or deliberate section jump, including reduced-motion routes | 104 ms | 0.34 |
| `route`, `worldRoute` | Accepted animated route. Starts at native transition readiness or on creation of the fallback cover. Each mix begins with a physical detent followed by paper. | 377 / 408 ms | 0.45 / 0.48 |
| `detent` | Changed hanger stop, project deck or world station, archive filter or view, gallery index, About tab or type experiment | 78 ms | 0.29 |
| `open`, `close` | Gallery, command palette, folder, companion, and closing the About portrait | 244 / 234 ms | 0.39 / 0.36 |
| `paper` | About portrait turns to the reverse | 310 ms | 0.30 |
| `cloudForward`, `cloudReverse` | Crossing the cloud handoff between −0.17 and +0.16 viewport heights after matching wheel, touch or keyboard input | 370 / 255 ms | 0.27 / 0.25 |
| `success`, `error` | Completed clipboard or form outcome, or the single visible companion response for the accepted request | 149 / 165 ms | 0.38 / 0.37 |

The master gain is 0.74. WAVs are mono PCM at 32 kHz. Peak normalization is approximately −5.04 dBFS before runtime gain. FFmpeg measured nominal single-voice true peaks from −19.36 to −13.35 dBTP. The three frequent clicks reach 10% of their peak in 4.4–7.9 ms after sample start. Listening approval remains open. [Audio analysis](verification-artifacts/audio-performance/audio-and-image-analysis.json)

The existing sound control persists `field-notes-sound` and defaults to enabled. A trusted activation unlocks playback, with critical sample bytes prepared at low priority after load. Infrequent samples load on deliberate intent. Decoded buffers are bounded by the 16-file palette, with two active voices and a short release on interruption. Expired or superseded cues are discarded after 85 ms. A ready release sample can acknowledge the mute action as active voices stop. Hidden pages cancel outstanding feedback. On browsers without Web Audio, preloaded local HTML audio handles activation. Route restoration, resize, programmatic movement, typing, hover and unchanged selections are silent. [Chrome autoplay documentation](https://developer.chrome.com/blog/autoplay/), [Web Audio specification](https://webaudio.github.io/web-audio-api/)

The review page plays individual takes at their portfolio levels. The reel follows the cue table in manifest order, with 350 ms of silence between takes. [Standalone sound review](https://field-notes-independent-preview.onrender.com/src/audio/review.html), [Audition reel](verification-artifacts/audio-performance/audition-reel.wav)
