"""Run from the checkout root with python3 scripts/hub-redesign/check-flows.py.

Requires Playwright for Python and Chromium (or set QA_CHROME). No server,
external requests, installed profile, real clipboard, or persistent downloads.
"""
import hashlib
import json
import mimetypes
import os
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

DOCS = Path("docs").resolve()
PROFILE_FILE = Path("scripts/hub-redesign/stack-profiles.json")
BASE = "https://test.invalid/EVECTUM-Hub/"
TASKS = dict(en="Redesign a website for iPhone", ru="Редизайн сайта для iPhone",
             ro="Redesign site pentru iPhone")
WIDTHS = (320, 390, 430, 768, 1440)

# Both clipboard paths are replaced before any application script executes.
GUARD = """
(() => {
  const sink = {deny:false, attempts:0, value:null};
  const clipboard = Object.freeze({writeText: async text => {
    sink.attempts++;
    if (sink.deny) throw new DOMException("denied in test","NotAllowedError");
    sink.value = text;
  }});
  const legacy = () => false;
  Object.defineProperty(Navigator.prototype,"clipboard",{value:clipboard, configurable:false});
  Object.defineProperty(Document.prototype,"execCommand",{value:legacy, configurable:false});
  window.__testClip = sink;
  window.__isolated = () => navigator.clipboard === clipboard && document.execCommand === legacy;
})();
"""
LAYOUT = """
async () => {
  await document.fonts.ready;
  const errors = [];
  const width = document.documentElement.clientWidth;
  const overflow = () => document.documentElement.scrollWidth - width;
  if (overflow() > 1) errors.push("overflow " + overflow());
  const controls = [...document.querySelectorAll("button,input,select,textarea,a,summary")];
  for (const e of controls) {
    const r = e.getBoundingClientRect();
    if (!e.getClientRects().length || e.matches(".skip:not(:focus)")) continue;
    if (r.width < 43.99 || r.height < 43.99)
      errors.push([e.tagName, e.id, e.className, r.width, r.height].join(" "));
  }
  // Double computed text, including fixed px sizes. This is not browser zoom.
  const text = [...document.body.querySelectorAll("*")].filter(e=>
    e instanceof HTMLElement && e.getClientRects().length &&
    (e.matches("input,textarea,button,select") ||
      [...e.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())));
  const saved = text.map(e=>[e,parseFloat(getComputedStyle(e).fontSize),e.getAttribute("style")]);
  try {
    for (const [e,size] of saved) e.style.setProperty("font-size", (size*2)+"px","important");
    if (overflow() > 1) errors.push("double text overflow " + overflow());
  } finally {
    for (const [e,,value] of saved) value===null ? e.removeAttribute("style") : e.setAttribute("style",value);
  }
  if (document.getAnimations().some(a=>a.playState==="running" &&
      a.effect?.getComputedTiming().duration > 10)) errors.push("motion with reduce enabled");
  return errors;
}
"""


def require(ok, message):
    if not ok:
        raise AssertionError(message)


def page_url(lang):
    return BASE + ("" if lang == "en" else lang + "/")


def serve(route, request, issues):
    url = urlsplit(request.url)
    prefix = urlsplit(BASE).path
    if request.method == "GET" and request.url.startswith(BASE) and url.path.startswith(prefix):
        file = (DOCS / unquote(url.path[len(prefix):])).resolve()
        if file.is_dir():
            file = (file / "index.html").resolve()
        if file.is_relative_to(DOCS) and file.is_file():
            mime = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            return route.fulfill(path=file, content_type=mime)
    issues.append(f"Blocked or missing: {request.method} {url.netloc}{url.path[:150]}")
    return route.abort()


def check_layout(page, stage):
    errors = page.evaluate(LAYOUT)
    require(not errors, f"{stage}: {errors[:6]}")


def export(page, card, lang):
    with page.expect_download() as event:
        page.locator('#guide [data-act=download]').click()
    file = event.value
    try:
        expected = f"{card['catalogId']}-{card['id']}-{lang}.txt"
        require(file.suggested_filename == expected, f"Unexpected TXT filename, expected {expected}")
        text = file.path().read_text(encoding="utf-8-sig")
        first = card["firstUse"][lang]
        for field in [card["catalogId"], card["name"], card["description"][lang],
                      card["source"]["url"], card["pages"][lang], card["advice"][lang],
                      first["needs"], first["start"], *first["steps"], first["input"],
                      first["expected"], first["ready"], first["help"]]:
            require(field and field in text, "Incomplete localized TXT export")
    finally:
        file.delete()


def check_copy(page, output, prompt):
    require(page.evaluate("window.__isolated?.() === true"), "Clipboard isolation failed")
    copy = page.locator(".stackpage [data-act=copy]")
    copy.click()
    require(page.evaluate("p=>__testClip.attempts===1 && __testClip.value===p", prompt),
            "Wrong clipboard content")
    page.evaluate("()=>{ __testClip.deny=true; __testClip.value=null }")
    copy.click()
    require(page.evaluate("__testClip.attempts===2 && __testClip.value===null"),
            "Clipboard denial not exercised")
    require(output.is_visible() and output.input_value() == prompt and output.evaluate(
            "e=>e.selectionStart===0 && e.selectionEnd===e.value.length"),
            "No selected fallback after clipboard denial")


def run(page, width, lang, query, lead, cards, profile):
    loc = page.locator
    page.goto(page_url(lang))
    q = loc("form#search input#q")
    q.wait_for()
    require(loc("html").get_attribute("lang") == lang and loc("#lang").input_value() == lang,
            "Wrong landing locale")
    require(str(len(cards)) in loc("#hint").inner_text().split(), "Stale catalog size")
    require(page.evaluate("matchMedia('(prefers-reduced-motion:reduce)').matches"), "Motion setting")
    check_layout(page, "home")

    # The select must update both the visible language and the shareable URL.
    other = "ru" if lang == "en" else "en"
    for language in (other, lang):
        loc("#lang").select_option(language)
        require(loc("html").get_attribute("lang") == language and page.url == page_url(language),
                f"Language selector did not route to {language}")
    # Shortcuts intentionally ignore form fields such as the language selector.
    loc("#main").focus()
    page.keyboard.press("/")
    require(q.evaluate("e=>document.activeElement===e"), "Search shortcut focus")
    q.fill(query)
    q.press("Enter")
    links = loc(".stackitem a[data-guide]")
    ids = links.evaluate_all("els=>els.map(e=>e.dataset.guide)")
    require(2 <= len(ids) <= 5 and len(set(ids)) == len(ids) and ids[0] == lead,
            f"Wrong stack for {lead}: {ids}")
    output = loc(".stackpage #output")
    text = output.input_value()
    require(output.evaluate("e=>e.readOnly") and query in text and "{{ЗАДАЧА}}" not in text,
            "Missing task in agent prompt")
    for ident in ids:
        card = cards[ident]
        for value in [card["catalogId"], card["name"], card["pages"][lang], card["source"]["url"]]:
            require(value in text, f"Missing localized prompt reference for {ident}")
    if profile:
        require(profile["role"][lang] in text and profile["why"][lang] in text,
                f"Missing localized role or explanation for {lead}")
    require(links.evaluate_all("async els=>{await Promise.all(els.map(e=>e.querySelector('img').decode()));return true}"),
            "Stack artwork is unavailable")
    check_layout(page, "stack")
    check_copy(page, output, text)
    check_layout(page, "expanded prompt")

    first = links.first
    first.press("Enter")
    step = loc('#guide [data-step="1"]')
    save = loc("#guide [data-save]")
    require(save.get_attribute("data-save") == lead and
            loc("#guide h2").first.inner_text() == cards[lead]["name"], "Wrong guide")
    require(loc("#guide [data-step]").count() == 3, "Missing guide steps")
    step.press("Enter")
    require(step.get_attribute("aria-pressed") == "true", "Step not selected")
    if width <= 430:
        save.tap()
    else:
        save.click()
    require(save.get_attribute("aria-pressed") == "true", "Guide not saved")
    check_layout(page, "guide")
    export(page, cards[lead], lang)
    loc("#guide .back").click()
    first.wait_for()
    require(output.input_value() == text and output.is_visible() and
            links.evaluate_all("els=>els.map(e=>e.dataset.guide)") == ids,
            "Return lost prompt or stack")
    require(first.evaluate("e=>document.activeElement===e"), "Return lost guide focus")

    loc("[data-route=saved]:visible").first.click()
    entries = loc("#matches a[data-guide]")
    entries.first.wait_for()
    require(entries.count() == 1 and entries.first.get_attribute("data-guide") == lead, "Wrong bookmark")
    check_layout(page, "saved")
    page.reload()
    entries.first.wait_for()
    require(entries.count() == 1 and entries.first.get_attribute("data-guide") == lead,
            "Bookmark not persisted")
    entries.first.click()
    require(step.get_attribute("aria-pressed") == "true" and save.get_attribute("aria-pressed") == "true",
            "Saved step lost on reload")
    page.keyboard.press("Escape")
    entries.first.wait_for()
    require(entries.first.evaluate("e=>document.activeElement===e"), "Escape lost bookmark focus")
    loc("#matches [data-save]").first.click()
    require(loc("#matches .empty").is_visible(), "Last bookmark removal did not show empty state")


def cases(profiles):
    for width in WIDTHS:
        for lang, task in TASKS.items():
            yield width, lang, task, "impeccable", None
    for key, profile in profiles.items():
        for lang in TASKS:
            yield 390, lang, profile["queries"][lang][0], key, profile


def main():
    records = json.loads((DOCS / "catalog-index.json").read_text(encoding="utf-8"))["tools"]
    cards = {card["id"]: card for card in records}
    profiles = json.loads(PROFILE_FILE.read_text(encoding="utf-8"))
    failures = total = 0
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv("QA_CHROME") or None,
            args=["--disable-background-networking", "--disable-sync", "--disable-component-update",
                  "--host-resolver-rules=MAP * ~NOTFOUND", "--disable-gpu"])
        print("Chromium", browser.version, "tools", len(cards), "profiles", len(profiles),
              "index SHA-256", hashlib.sha256((DOCS / "catalog-index.json").read_bytes()).hexdigest(),
              flush=True)
        for width, lang, query, lead, profile in cases(profiles):
            total += 1
            issues = []
            ctx = browser.new_context(viewport={"width": width, "height": 844},
                is_mobile=width <= 430, has_touch=width <= 430, reduced_motion="reduce",
                service_workers="block", accept_downloads=True)
            try:
                ctx.set_offline(True)
                ctx.route("**/*", lambda route, request: serve(route, request, issues))
                ctx.add_init_script(script=GUARD)
                page = ctx.new_page()
                page.set_default_timeout(10000)
                page.set_default_navigation_timeout(30000)
                page.on("pageerror", lambda exc: issues.append(str(exc)[:240]))
                run(page, width, lang, query, lead, cards, profile)
            except Exception as exc:
                issues.append(str(exc)[:450])
            finally:
                ctx.close()
            print("FAIL" if issues else "PASS", width, lang, lead, *issues, flush=True)
            failures += int(bool(issues))
        browser.close()
    print(f"{total} scenarios, {failures} failures")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
