# munu. kø

An office queue: colleagues sign up on the kiosk by the door (an Elo screen) to talk to
PSQ, Front of House or Team Guest, and the TVs show who is waiting and who is in a chat.
Plain static files on GitHub Pages; no server of our own.

- **Kiosk:** https://s3lq.github.io/munu-kart/ko/kiosk.html (runs inside the kiosk app, see below)
- **TV:** https://s3lq.github.io/munu-kart/ko/tv.html, and the Kø page on the office wall
  (`wall/` in RetailSolutionAS/teddy)

The text on the screens is Norwegian, for the people using them; everything else is English.

## How the screens talk

Every action (someone joins, a chat starts, a chat ends, an undo) is one small JSON
message on an [ntfy.sh](https://ntfy.sh) topic. Every screen keeps a connection open to
`https://ntfy.sh/<topic>/sse?since=all`, replays the day's messages and builds the same
queue. ntfy.sh keeps messages for 12 hours; the queue starts over every night.

- The topic (`topic` in `config.js`) works as a password. Anyone who knows it can read and
  write the queue, so change it if it leaks, and keep customer details out of the notes.
- ntfy.sh refuses publishes from web pages on other sites (403, no CORS). The kiosk page
  therefore publishes through the kiosk app (`window.MunuKoNative`), and the wall through
  its own server (`POST /api/ko` in teddy's `app.py`). Reading works from any page.
- A message is at most 4096 bytes, so the photo is a small JPEG (up to 144 × 144).
- Add `?rom=<another-topic>` to the links to test without touching the real queue.

## What a sign-up contains

`{ t: "add", id, no, team, area, type, dur, from, note, photo, ts }`: `no` is the day's
queue number (starts at 1), `photo` an optional `data:image/jpeg;base64,…`. Status changes
are `{ t: "status", id, status: "active" | "done" | "cancelled" | "waiting", ts }`.

## Settings

Everything is in `config.js`: the topic, the teams, the areas (step 1, each with the team it
recommends), the kinds of chat, the durations, and `theme` for the Christmas decorations
(`'auto'` = 1 December to 6 January, `'jul'` = always, `'off'` = never). Publish the file and
the screens pick it up on their next reload (the kiosk reloads itself at 04:00).

## The kiosk app

`app/munu-ko.apk` (source and signing key kept outside this repo) is a thin Android
wrapper for the Elo kiosk. It shows the kiosk page full screen, keeps the screen on, grants
the camera to this page only, publishes the messages, starts on boot, and brings itself back
to the front a few seconds after anything else (such as EloView) covers it. A hidden menu
opens after seven quick taps in the top left corner (reload, Android settings, pause for 10
minutes).

It is installed over the office network with ADB, not through EloView:

```
adb connect <kiosk-ip>:5555
adb install -r munu-ko.apk
adb shell appops set no.munu.ko SYSTEM_ALERT_WINDOW allow   # lets it return to the front
adb shell pm grant no.munu.ko android.permission.CAMERA
adb shell am start -n no.munu.ko/.MainActivity
```

The first `adb connect` has to be approved once on the kiosk's screen.

## Files

| file | what it is |
|---|---|
| `kiosk.html` | the kiosk: one page, sign-up form, camera, done screen, manage view |
| `tv.html` | a stand-alone TV view (the office wall uses its own Kø page) |
| `sync.js` | the ntfy.sh replay and publish logic shared by both |
| `config.js` | settings |
| `jul.js` | Christmas lights and snow |
| `base.css`, `fonts/`, `img/` | Munu brand colours, Fira Sans and Inter, the wordmark |
