"""Local checks and release preparation for Jayden Arcade."""
import argparse
import functools
import os
import re
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[3]
HOME = ROOT / "index.html"
SITE = "https://ruanmeifang2016.github.io/jayden/"
VERSION = r"v\d+\.\d+\.\d+"
CARD = re.compile(r'<a href="([a-z0-9-]+)/(?:index.html)?">.*?</a>', re.S)


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def catalog():
    html = HOME.read_text()
    games = {}
    for match in CARD.finditer(html):
        slug, card = match[1], match[0]
        require(slug not in games, f"重复入口 {slug}")
        folder = ROOT / slug
        cover = folder / "cover.png"
        require(f'src="{slug}/cover.png"' in card and cover.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'), f"封面异常 {slug}")
        page = (folder / "index.html").read_text()
        if slug == "english-castle":
            version = "5.8"
        else:
            log = (folder / "CHANGELOG.md").read_text()
            heading = re.search(r"^## (" + VERSION + r")\s*$", log, re.M)
            require(heading, f"缺少版本标题 {slug}")
            version = heading[1]
            require(re.findall(VERSION, card) == [version] and set(re.findall(VERSION, page)) == {version}, f"版本不一致 {slug}")
        require(version in card and version in page, f"版本缺失 {slug}")
        games[slug] = (version, match)
        print(slug, version)
    require(set(games) == {p.parent.name for p in ROOT.glob("*/index.html")}, "游戏目录与首页入口不一致")
    return games


def bump(args, games):
    require(args.game in games and args.game != "english-castle", "请指定采用三段版本号的已有游戏")
    old, match = games[args.game]
    parts = list(map(int, old[1:].split(".")))
    i = ["major", "minor", "patch"].index(args.kind)
    parts[i] += 1
    parts[i+1:] = [0] * (2-i)
    new = "v" + ".".join(map(str, parts))
    directory = ROOT / args.game
    page, log = directory / "index.html", directory / "CHANGELOG.md"
    body = log.read_text()
    note = args.note.strip()
    require(note and "\n" not in note, "请提供单行版本说明")
    edits = {
        HOME: match.string[:match.start()] + match[0].replace(old, new) + match.string[match.end():],
        page: page.read_text().replace(old, new),
        log: body.replace("## "+old, f"## {new}\n\n{note}\n\n## {old}", 1)
    }
    print("写入" if args.write else "仅预览", args.game, old, "→", new, note)
    if args.write:
        for path, text in edits.items():
            path.write_text(text)
        catalog()


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def browser(games):
    from playwright.sync_api import sync_playwright
    handler = functools.partial(Quiet, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        chrome = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
        try:
            for width, height in [(390,844), (768,1024), (1366,768)]:
                p = chrome.new_page(viewport=dict(width=width,height=height), has_touch=width<1000)
                errors = []
                p.on("pageerror", lambda err: errors.append(str(err)))
                p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
                p.set_default_timeout(5000)
                for slug in games:
                    p.goto(url)
                    p.locator(f'a[href^="{slug}/"]').click()
                    p.wait_for_url(url + slug + "/**")
                    p.wait_for_function("document.readyState === 'complete'")
                    require(p.evaluate("document.body.scrollWidth <= innerWidth+1"), f"{slug} {width} 页面溢出")
                    if slug == "amber-pass":
                        p.click('[data-i="28"]')
                        p.click('[data-i="29"]')
                        p.wait_for_function("at(29)?.s===0")
                    elif slug == "little-lands":
                        p.click("#pause")
                        p.click("#guide")
                        p.click("#blank")
                        p.click("#undo")
                        p.wait_for_function("folk.length>0")
                    elif slug == "english-castle":
                        p.locator(".level").first.click()
                        p.wait_for_function("level===0")
                    elif slug == "cat-paw-flight":
                        p.click("#go")
                    require(not errors, f"{slug} {width} {errors}")
                    print("通过", width, slug, flush=True)
                p.close()
        finally:
            chrome.close()
            server.shutdown()


def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="command", required=True)
    check = sub.add_parser("check")
    check.add_argument("--browser", action="store_true")
    check.add_argument("--live", action="store_true")
    change = sub.add_parser("bump")
    change.add_argument("game")
    change.add_argument("kind", choices=["major","minor","patch"])
    change.add_argument("note")
    change.add_argument("--write", action="store_true")
    args = parser.parse_args()
    games = catalog()
    if args.command == "bump":
        return bump(args, games)
    if args.browser:
        browser(games)
    if args.live:
        for path in ["index.html"] + [f"{slug}/{name}" for slug in games for name in ["index.html","cover.png"]]:
            with urlopen(SITE+path, timeout=20) as response:
                require(response.read()==(ROOT/path).read_bytes(), f"线上内容不同 {path}")
                print("线上一致", path)


if __name__ == "__main__":
    main()
