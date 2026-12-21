# Irodori-Comics-ripper: PDF image extraction & optimization script

**Irodori-Comics-ripper** is a small Bash workflow for turning purchased Irodori Comics PDFs into clean image archives. It runs `pdfimages` from poppler-utils to pull the embedded page images, optimizes them with `pingo`, and zips the results.

## Requirements

- Linux or WSL (poppler-utils is not available natively on Windows).
- `poppler-utils` and `zip` installed, plus the `pingo` binary placed beside the script.

```bash
sudo apt-get install poppler-utils zip
bash rip.sh
```

## Restoring modTime

To keep original upload timestamps, copy the `Last-Modified` response header for the PDF and apply it to the file before running the script:

```bash
touch -a -m -d "Wed, 03 May 2023 00:00:00 +0000" target_file
```

Source code: [github.com/WebForks/Irodori-Comics-ripper](https://github.com/WebForks/Irodori-Comics-ripper).
