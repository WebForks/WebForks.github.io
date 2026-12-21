# ksk-ripping-guide: naming conventions & archival notes

**ksk-ripping-guide** is a living set of notes on ripping, renaming, and organizing purchased doujinshi so archives and page files sort consistently in comic readers. It covers naming conventions, image padding rules, and tool-by-tool workflows for FAKKU, Irodori Comics, and older downloaders.

## Archive naming

- `[Artist] Title (xHeight) [Publisher]` — base convention.
- `[Artist 1 & Artist 2] Title (xHeight) [Publisher] {Self-Tag}` — multiple artists.
- `[Circle (Artist 1 & Artist 2)] Title (xHeight) [Publisher] {Self-Tag}` — circle releases.
- Use `Various` in place of artist names when there are more than two artists.

## Page naming

- Pad page numbers to three digits: `001.png`, `002.png`, and so on.
- When prefixing with the archive name: `[Artist] Title (x123) [Publisher] - 001.png`.
- Never add self-tags to individual page filenames.

## Workflow notes

- **FAKKU:** download the highest-quality ZIP directly rather than extracting the PDF, and leave the archive untouched—avoid repackaging, renaming, or re-optimizing files.
- **Irodori Comics:** extract images from purchased PDFs with `pdfimages` and optimize with `pingo`; see [Irodori-Comics-ripper](../irodori-comics-ripper/).
- **Unlimited / older downloaders:** notes cover running [jewcob-downloader](../jewcob-downloader/) in the background and restoring `modTime` metadata.

Full guide: [github.com/WebForks/ksk-ripping-guide](https://github.com/WebForks/ksk-ripping-guide).
