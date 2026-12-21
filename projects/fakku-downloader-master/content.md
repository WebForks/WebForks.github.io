# fakku-downloader-master: headless browser archive script (fork)

**fakku-downloader-master** is a fork of [Witness-senpai/fakku-downloader](https://github.com/Witness-senpai/fakku-downloader) that archives manga from fakku.net. The reader decrypts and paints pages client-side on an HTML canvas while blocking direct canvas extraction, so the script drives a headless browser and captures each rendered page as a PNG screenshot.

## Setup

1. Clone the repository and download a ChromeDriver matching your Chrome version; rename it to `chromedriver.exe` in the repository root.
2. Create `urls.txt` with one reader URL per line.
3. Install dependencies: `pip install -r requirements.txt` and `pip install urllib3==1.26.16`.
4. Run `python main.py -w=20`.

## Options

- `-w` — wait time between page loads; raise it if captured pages are blank or low quality.
- `-t` — timeout for loading the first page.
- `-l` / `-p` — fakku.net login and password.

Run `python main.py --help` for every available flag.

Source code: [github.com/WebForks/fakku-downloader-master](https://github.com/WebForks/fakku-downloader-master).
