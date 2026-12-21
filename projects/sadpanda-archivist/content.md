# sadpanda_archivist: automated archive mirror & ComicInfo.xml builder

**sadpanda_archivist** is a Dockerized Python 3.12 service that mirrors English-language archives from `panda.chaika.moe` into a local comic library. It tracks every seen archive in SQLite, skips repeats, renames downloads to `.cbz`/`.cbr`, and writes a matching `ComicInfo.xml` so comic readers pick up titles, tags, page counts, and publication dates automatically.

## How it works

1. **Sync.** Fetches paginated JSON results from the site's search endpoint and upserts archive metadata into SQLite.
2. **Deduplicate.** Skips entries already marked downloaded or already present on disk.
3. **Package.** Stores each archive as `<DATA_DIR>/<group?>/<id>/<title>.cbz` (or `.cbr`) next to a generated `ComicInfo.xml`.
4. **Schedule.** Runs once on container start, then daily at the configured time in the `America/Los_Angeles` timezone.

## ComicInfo.xml mapping

- `Title` ← archive title; `LocalizedSeries` / `AlternateSeries` ← Japanese title.
- `Tags` ← comma-joined tag list; `Web` ← source URL; `PageCount` ← file count.
- `Year` / `Month` / `Day` ← publication date; front cover linked from `thumbnail`.
- Defaults: `LanguageISO="en"`, `Format="Digital"`, `Manga="YesAndRightToLeft"`, `AgeRating="Adults Only 18+"`.

## Run it

```bash
docker compose up -d
docker compose logs -f sadpanda_archivist
```

Configure `DATA_DIR`, `DB_PATH`, `SCHEDULE_TIME`, `SCHEDULE_TZ`, `LOG_LEVEL`, and optional `LIBRARY_SPLIT` to group archives into numbered subfolders in download order.

Source code: [github.com/WebForks/sadpanda_archivist](https://github.com/WebForks/sadpanda_archivist).
