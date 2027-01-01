# Trident Remote

An unofficial browser-based controller for the **NUX Trident (NME-5)** multi-effects pedal, made mainly for iPhone and iPad.

**Open it here:** https://petodobsinsky-wq.github.io/trident-remote/

**NEW LIGHT manual:** [English](https://petodobsinsky-wq.github.io/trident-remote/manual.html) · [Slovensky](https://petodobsinsky-wq.github.io/trident-remote/prirucka.html)

## How to use it on iPhone / iPad

1. Connect the Trident with a Lightning to USB adapter (or a USB-C cable).
2. Open the page in the **MIDIWeb Browser** app from the App Store. Safari does not support Web MIDI.
3. Tap **Connect**.

It also works in Chrome or Edge on a PC or Mac.

## Features

- All blocks (NG, BST, FX, S/R, AMP, CAB, EQ, MOD, DLY, RVB): on/off, model selection, and every parameter on a slider with the exact value plus −/+ buttons.
- **Amp and drive descriptions:** each amp and drive pedal has a short description of its character, what it is good for (clean / crunch / drive / lead / high gain) and a usage tip for the drives.
- **Preset switching** (◀ ▶ or a list with the names of all presets). Presets are numbered like on the pedal: bank + letter, 01A–32C (e.g. 04B = preset 11).
- **Saving presets** (Save button at the top): rename (max. 16 characters), save to the current slot or to another slot (messages 0B 01 and 07 01, like the original editor), with a double confirmation and verification.
- **Signal chain overview** at the top: blocks in the pedal's order (LED = on); tap one to open it, double-tap to switch it on or off. Only one block is open at a time, with arrows to move to the next one.
- **Effect order:** with ✎ Order on, drag a block to its new place in the chain, in the list or in the chips of the header (with a finger, hold it for a moment first; near the edge the chain scrolls on), or use the arrows (message 0D from the original editor). With NEW LIGHT version 25 AMP and CAB can stand apart, with other blocks between them: a LINKED / SEPARATE switch above them chooses whether they move as one; with older firmware the page warns about it.
- **Delay note value (SUB D)** for all delays: 1/32, 1/8 T, 1/16, 1/4 T, 1/8, 1/8 D, 1/4.
- **EQ:** 7-BAND EQ (100 Hz–6.4 kHz and LEVEL, ±15 dB) and PARA EQ (Low, Mid, Mid 2, High: frequency, gain ±18 dB, Q), like the original editor. A response graph with points you can drag with your finger.
- **CAB:** Low Cut and High Cut shown in Hz, Level in dB (tables from the original editor); mic type and position with a mic stand that moves in front of the speaker.
- **Custom IR import** (CAB block): the WAV is converted to 48 kHz mono, 2048 samples are used, the level is set like the original editor does (from 400 Hz to 3 kHz), and it is uploaded to the current preset (messages 10 01 and 09 01) or to one of 32 IR library slots (6A 01 and 6C 01, name list 6C 00). Library IRs are selected as the cabs "IR library 01–32" (cab numbers 30–61, like the original editor).
- **IR Send To:** copy the current preset's IR to other presets (message 08 01, like the original editor).
- **.tridentpatch files** (files of the original NUX editor): load single presets and AllPatch files, including the older firmware 1.x format (converted like the original editor does). If a preset contains a custom IR, it is uploaded with it. The current preset can be saved as .tridentpatch, including its custom IR if it was uploaded through this page (a copy is kept on the device, just like the original editor keeps one on the computer).
- **Harmony:** KEY (C to B, row 25), MAJOR / MINOR (row 28) and the harmony interval (-8TH … 8TH, as shown on the pedal).
- **S/R block:** SERIAL / PARAL. / BRANCH mode (row 35, like the original editor).
- **Expression pedal** per preset: Module, Para, Taper, Min, Max, with a curve and the live pedal position.
- **Patch Level**: a bar right above the chain. **Delay / Reverb** routing (parallel or in series): when DLY and RVB are next to each other, a SERIAL / PARALLEL switch appears above them; in parallel they are drawn one above the other and move together in the chain. If a preset has them in parallel but apart, the page warns about it.
- **Pedal settings** (cream card): USB Recording Level, Playback Level and Routing Mode (message 14, like the original editor), plus a view of all 25 bytes of the global block for mapping more settings.
- **Custom firmware switch** (on the start screen before connecting, and in Pedal settings; off by default): for pedals running the unofficial custom firmware NEW LIGHT (IZ 43, 19). The page then changes its look to NEW LIGHT with the sunrise from the pedal's start screen. It adds the models BIG FUZZ (BST), POLY OCT (MOD), SHIMMER+ and DUAL SHIMMER (RVB, firmware version 2), PING PONG (DLY, firmware version 3), REVERSE (DLY, firmware version 4), AUTO SWELL and AUTO WAH (FX, firmware version 5), POLY SYNTH (MOD, firmware version 5) and CLOUD (RVB, firmware version 7), a LOOPER card for the looper and its drum machine (firmware version 8), KLON CENTAUR and RAT (BST, firmware version 9), OCTA FUZZ (FX, firmware version 9), MONO SYNTH (FX, firmware version 10), PIANO SYNTH (MOD, firmware version 16), JERICHO (BST, high-gain distortion, firmware version 20) and a button that stores the global settings in the pedal. With the original NUX firmware leave it off. The firmware itself is not part of this repository.
- **NAM amps** (NEW LIGHT version 18): nine slots at the end of the amp list for [NAM](https://www.neuralampmodeler.com/) A2 captures (the Lite part of the file is used). Browse [TONE3000](https://www.tone3000.com) or open a `.nam` file and the capture goes over USB straight into the pedal. The input level is matched when the capture states it, the output level is evened out. Creator and license stay with the capture. The TONE3000 publishable key and redirect address are in `src/nam.js`; the engine in the pedal is [TONE3000 embedded](https://github.com/tone-3000/embedded) (MIT). Logos in `src/logos` belong to TONE3000.
- **Footswitch layout**: Pedal settings → FOOTSWITCHES. *5 presets* (NEW LIGHT version 25): A B C play the bank, BANK DOWN plays A and BANK UP plays B of the next bank, holding BANK changes the bank. *6 presets* (version 27): REVERB, DELAY and MOD play A B C of the next bank, and BOOST and FX switch any blocks you choose, even several at once. The picture shows what is on which switch.
- **Knobs on the display** (NEW LIGHT version 27): turning a knob on the pedal opens its page for 5 seconds, a small square marks the saved value. It can be switched off.
- **Links and latency** (NEW LIGHT version 28): above the chain NAM drive + AMP and AMP + CAB can each be LINKED or SEPARATE. A separate block needs one more trip between the two processors; the pedal measures it and the page shows the total (without the analog converters).
- **NAM drives** (NEW LIGHT version 20): six more slots at the end of the BST list for A2 captures of pedals. They work together with a NAM amp. From version 25 the sound processor computes them right in front of AMP and the page shows BST joined to AMP; before that they ran in the effects processor. From version 28 SEPARATE lets the drive play where BST stands. The output is set so that LEVEL 50 is a little louder than the bypassed guitar. If a preset leaves no processor time for the drive, the pedal passes the clean guitar instead and the page says so.
- **Loudness of presets** (LEVELS card): one board with a dB ruler. Every preset has a point for its loudness and a second one for what the boost adds; drag them, or set the goals above: all equal, presets with a star +1 dB or more, BST adds +2 dB or more, effects may add at most 1 dB. The page measures over USB audio (K-weighted) while you strum, or plays one recorded chord through every preset (experimental), and then sets AMP LEVEL or PATCH LEVEL, the LEVEL of BST and, if wanted, the LEVEL or MIX of FX, MOD, DLY and RVB. Effects are only ever turned down. Nothing is stored before you tap Save, and all presets are backed up first.
- **6 + 4 switches and preset tails** (NEW LIGHT version 30): Pedal settings → FOOTSWITCHES has a layout with six presets and four switches for effects of your choice (BOOST, FX, BANK ▲, BANK ▼; hold BANK to change the bank). The picture shows the lights that tell the preset. PRESET TAILS lets the old delay and reverb ring out after a preset switch.
- **OPEN switches and split outputs** (NEW LIGHT version 33): the layout OPEN gives every footswitch its own function for a press, an optional one for a hold, and its own lights. Tap a switch in the picture to set it, start from a ready layout, save the layout to a file or load one.
- **NEW LIGHT version 36:** *OUTPUTS* has three choices: ORIGINAL, L / R SPLIT (XLR L with the IR for the PA, OUT 2 without it for an amp on stage) and SEND without the IR, with a level for the sound without the IR. *OPEN* starts empty: ten footswitches, anything on a press and on a hold, with ready layouts such as 10 or 20 presets. The load view also counts the blocks the processor missed. Every setting has a picture of what it does.
- **Names of user IRs** come straight from the pedal, for the IR of a preset and for the 32 library slots.
- **Alternate effect** (NEW LIGHT version 39): BST, FX, MOD, DLY and RVB can each hold a second effect in the same preset. Holding the switch swaps them, the next hold brings the main one back. The card of the block shows both, *Pedal settings* chooses which blocks may have it and whether the light blinks. Backups, shared links, *Save as* and copies carry the second effects too. The separate NAM block of versions 35 to 38 is gone, a stored one turns into the second effect of BST. From version 41 the light of DELAY never blinks for the second effect (it shows only the tempo), the switch pairs BOOST + C and MOD + FX work in OPEN too, and changes made on the pedal in GLOBAL are stored only after SELECT; changes made in the editor are stored right away.
- **Level of the added effects** (version 41): MONO SYNTH, AUTO SWELL, AUTO WAH, POLY OCT and POLY SYNTH have no level knob, the editor adds one (±12 dB). The pedal keeps it next to the preset; backups, links and copies carry it.
- **Lights in OPEN** (version 41): each switch chooses lights for the press and for the hold, and how they shine: lit, slow or fast blink, in tempo, or lit when the job is off.
- **Wait for the second switch** (version 41, off by default): with 20, 30 or 40 ms the first switch of BOOST + C or MOD + FX does nothing on its own when the second one follows in time; only the switches of the chosen pairs react that much later.
- **Tabs above the chain**: Looper, Levels, Exp pedal, Settings, Load file and Backup open right under the header, one at a time. The settings of the pedal are sorted into groups that show their current value.
- **Expression pedal calibration no longer depends on the preset**: the pedal sends its position after the MIN, MAX and TAPER of the preset, so a preset with a low MAX gave a wrong range. The page now measures the real position and gives the preset its values back.
- **Library IRs play at once** (version 46): the original firmware checks the slot next to the chosen one, so a library IR with an empty neighbour sounded wrong until the preset was saved. Fixed in NEW LIGHT 46; with older firmware the page says so on the CAB card.
- **Two loops, a bass player and a sequence** (version 45): the looper card has tabs (Loop, Drums & bass, Switches, Memory). Choose one loop, two loops one after the other, or two loops of the same length at once; stereo or mono; standard or long time. For two loops in a row you build the order by tapping 1 and 2, with four memories and the playing step lit. The bass follows the drum style, in any key, as a full line, root notes or at half speed. Seven more jobs for the looper switches, among them mute drums and bass while held. Shows how many seconds and bars are left while recording.
- **More for the looper switches** (version 44): BANK UP and BANK DOWN get a second job on hold (drums start, style, drum, sync, count-in or bank), sync and count-in can be assigned to any of the switches, and the pedal shows each change in a large window.
- **Factory presets off** (version 43): SELECT on the main screen no longer switches to the factory presets, so they cannot be edited and saved over your own by mistake.
- **Switches in the looper** (version 42, off by default): BANK UP, BANK DOWN, A, B, C and BOOST can start the drums now or with the recording, step through the styles or turn the drum on and off while the looper is open.
- **Faster loop saving** (version 42): the pedal clears the memory in advance and writes to the other of two places, so saving mostly only writes, and the old loop stays valid until the new one is complete.
- **Loop memory** (NEW LIGHT version 39): the looper card saves one loop of up to 30 s in the pedal together with the drum settings and loads it back after power-off. On the pedal it opens from the looper by holding PARAM (version 40) or from GLOBAL. *TUNER AND LOOPER SWITCH* can move the tuner to BOOST + C and the looper to MOD + FX.
- **NAM as a block of its own** (NEW LIGHT versions 35 to 38): an eleventh block plays a NAM drive next to an ordinary drive in BST and moves anywhere in the chain. It is stored with the preset, and backups, A/B, undo and shared links include it. *NAM SWITCH* gives it a footswitch in the layouts ORIGINAL and 5 PRESETS (together with the effect of the switch, instead of it, swapped, in a cycle, or on a hold), *TUNER SWITCH* moves the tuner to a hold of MOD or to BOOST + C, and in the other layouts NAM can be added to the effects of any switch.
- **Tempo:** the delay card shows the tempo of the preset in BPM (tapped on the pedal or here) and sets it exactly. With NEW LIGHT version 19 also: one global tempo for all presets, SYNC TO TEMPO for the modulation (1/16 to 2 bars), tap tempo in the looper and the load of both processors with its maximum. NEW LIGHT version 21 adds a switch for what the tempo controls (only the delay, or the modulation too) and an AUTO note that follows the RATE knob.
- **Undo and A/B compare** (saved sound vs. your edits).
- **Backup and restore** of all presets to a file on your iPhone.
- Graphics: every amp, pedal and cab has its own look and painted scene, WAH and PITCH BENDER as rocker pedals, animations when an effect is on.
- After every change the page reads the preset back and shows whether the pedal accepted it (✓ / ✗).

Changes go to the current preset. Tap **Save** to store them in the pedal permanently.

## How it works

Changes are sent as MIDI CC using the CC table that the page reads from the pedal. The current preset is read via SysEx (`F0 43 58 70 0C 00 F7`).
Model lists, controls, ranges and parameter positions were worked out from the official NUX Trident editor 2.0.1. Some features have so far only been tested against a simulated pedal.
The page contains no code or graphics from NUX.

## Editing

The source is in `src/`. After a change run `python3 src/build.py`, which builds `index.html`.

This project is not affiliated with NUX / Cherub Technology. Use it at your own risk.
