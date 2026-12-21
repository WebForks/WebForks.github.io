# jewcob-downloader: legacy downloader fork (archived)

**jewcob-downloader** is an older fork of the fakku-downloader lineage for saving manga from fakku.net, kept for reference. It focuses on unattended batch execution: the README reports a test run of 7,595 URLs and a 24/7 loop on a Debian VPS running without bans or throttling on default timeouts.

## How it works

The fakku.net reader sends scrambled JPEG/PNG images and unscrambles them in JavaScript onto a canvas while overriding browser methods that would otherwise allow saving the pixels. The downloader uses browser automation to capture the rendered canvas—via element screenshots or `canvas.toDataURL`, both of which produce RGBA32 PNG output. When a scrambled JPEG's dimensions are multiples of 8, `jpegtran` can produce a lossless unscrambled image; otherwise the PNG remains larger than the original JPEG.

## Unattended runs

```bash
while :; do python3 main.py --nozip --basic_metadata --DEBUG; sleep 100; done
```

Superseded by [fakku-downloader-master](../fakku-downloader-master/) per the [ksk-ripping-guide](../ksk-ripping-guide/) notes.

Source code: [github.com/WebForks/jewcob-downloader](https://github.com/WebForks/jewcob-downloader).
