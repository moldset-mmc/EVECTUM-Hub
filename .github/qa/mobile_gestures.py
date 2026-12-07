"""Run against the checkout by default. Use --live after Pages publishes it."""
import asyncio
import hashlib
import mimetypes
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.async_api import async_playwright


BASE = "https://moldset-mmc.github.io/EVECTUM-Hub/"
DOCS = Path("docs")
LIVE = "--live" in sys.argv
CASES = [
    ("ru/", 360, 800, False),
    ("ru/", 390, 844, False),
    ("ru/", 430, 932, False),
    ("", 390, 844, False),
    ("ru/tools/", 390, 844, False),
    ("ru/products/e-voice/", 390, 844, False),
    ("ru/", 390, 844, True),
]


async def serve_checkout(route):
    url = urlsplit(route.request.url)
    if url.netloc != "moldset-mmc.github.io" or not url.path.startswith("/EVECTUM-Hub/"):
        return await route.abort()
    rel = url.path.removeprefix("/EVECTUM-Hub/")
    file = DOCS / (rel + "index.html" if not rel or rel.endswith("/") else rel)
    if not file.is_file():
        return await route.fulfill(status=404, body="")
    await route.fulfill(path=file, content_type=mimetypes.guess_type(file)[0] or "application/octet-stream")


async def swipe(cdp, x, y, dx, dy):
    for i in range(13):
        await cdp.send("Input.dispatchTouchEvent", {
            "type": "touchStart" if i == 0 else "touchMove",
            "touchPoints": [{"x": x + dx * i / 12, "y": y + dy * i / 12, "radiusX": 4, "radiusY": 4}],
        })
        await asyncio.sleep(.016)
    await cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})


async def run_case(browser, route, width, height, reduced):
    context = await browser.new_context(viewport={"width": width, "height": height},
                                        is_mobile=True, has_touch=True, device_scale_factor=2,
                                        reduced_motion="reduce" if reduced else "no-preference")
    if not LIVE:
        await context.route("**/*", serve_checkout)
    errors = []
    async def open_page():
        page = await context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        cdp = await context.new_cdp_session(page)
        await page.add_init_script("""window.lastNativeTouch=false;
            document.addEventListener('pointerdown', e=>{
              window.lastNativeTouch=e.isTrusted && e.pointerType==='touch'
            },true)""")
        await page.goto(BASE + route, wait_until="domcontentloaded")
        return page, cdp

    try:
        page, cdp = await open_page()
        assert await page.evaluate("document.scrollingElement.scrollTop===0"), "fresh page did not open at the top"
        await swipe(cdp, width*.48, height*.74, 0, -height*.34)
        await page.wait_for_function("window.lastNativeTouch && window.scrollY>60")
        dy = round(await page.evaluate("scrollY"))
        print(f"PASS first native vertical gesture: /{route} {width}x{height} 0 -> {dy}px", flush=True)
        if "products/e-voice" in route:
            assert not errors, errors
            return
        await page.close()
        page, cdp = await open_page()
        selector = "#directory-orbit" if "tools" in route else "#collection-orbit"
        orbit = page.locator(selector)
        await orbit.locator("[data-orbit-card][data-orbit-active=true]").wait_for(state="attached")
        viewport = orbit.locator("[data-orbit-viewport]")
        get_id = lambda: orbit.get_attribute("data-orbit-active")
        toggle = orbit.locator("[data-orbit-toggle]")
        before = await get_id()
        await viewport.evaluate("v=>v.scrollIntoView({block:'center',behavior:'instant'})")
        if reduced:
            await page.wait_for_timeout(4800)
            assert await toggle.get_attribute("aria-pressed") == "false" and await get_id() == before
        elif width == 390:
            await page.wait_for_function("s=>document.querySelector(s+' [data-orbit-toggle]').getAttribute('aria-pressed')==='true'",arg=selector)
            await page.wait_for_function("([s,id])=>document.querySelector(s).dataset.orbitActive!==id",arg=[selector,before],timeout=8500)
            print(f"PASS visible autoplay without input: {before} -> {await get_id()}",flush=True)
        await viewport.evaluate("v=>v.scrollIntoView({block:'center',behavior:'instant'})")
        for direction, part in [(-1,"img"),(1,".group-name,h2,h3")]:
            card = orbit.locator("[data-orbit-card][data-orbit-active=true]")
            source = await get_id()
            ids = await orbit.locator("[data-orbit-card]:not([hidden])").evaluate_all("cards=>cards.map(c=>c.dataset.orbitId)")
            expected = ids[(ids.index(source)-direction)%len(ids)]
            x,y = await card.locator(part).first.evaluate("""el=>{
                const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
                if(document.elementFromPoint(x,y)?.closest('[data-orbit-card]')!==el.closest('[data-orbit-card]'))throw Error('Card blocked at touch point');
                return [x,y]
            }""")
            y0 = await page.evaluate("scrollY")
            await swipe(cdp,x,y,direction*width*.31,1)
            await page.wait_for_function("([s,id])=>document.querySelector(s).dataset.orbitActive===id",arg=[selector,expected],timeout=2200)
            assert abs(await page.evaluate("scrollY")-y0)<10
            assert await page.evaluate("window.lastNativeTouch")
            assert await toggle.get_attribute("aria-pressed")=="false"
            print(f"PASS native horizontal gesture over {part}: {source} -> {expected}",flush=True)
        # Start a fresh automatic carousel and scroll vertically across the active card.
        await page.close()
        page, cdp = await open_page()
        orbit = page.locator(selector)
        view = orbit.locator("[data-orbit-viewport]")
        await view.evaluate("v=>v.scrollIntoView({block:'center',behavior:'instant'})")
        start_id = await orbit.get_attribute("data-orbit-active")
        x,y = await orbit.locator("[data-orbit-card][data-orbit-active=true]").evaluate("c=>{const r=c.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
        y0 = await page.evaluate("scrollY")
        await swipe(cdp,x,y,1,-height*.16)
        await page.wait_for_function("n=>scrollY>n+50",arg=y0)
        assert await orbit.get_attribute("data-orbit-active")==start_id
        assert await page.evaluate("window.lastNativeTouch")
        if not reduced:
            await view.evaluate("v=>v.scrollIntoView({block:'center',behavior:'instant'})")
            await page.wait_for_function("s=>document.querySelector(s+' [data-orbit-toggle]').getAttribute('aria-pressed')==='true'",arg=selector,timeout=2500)
        assert not errors, errors
        print(f"PASS vertical pan over a card; page scrolls and carousel preference survives",flush=True)
    finally:
        await context.close()


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        print("Chromium",browser.version,"live" if LIVE else "checkout",flush=True)
        if LIVE:
            api = await p.request.new_context()
            for name in ["catalog-orbit.js", "catalog-directory.js"]:
                file = "assets/platinum/" + name
                digest = hashlib.sha256((DOCS / file).read_bytes()).hexdigest()
                response = await api.get(BASE + file + "?v=touch-" + digest[:10])
                assert response.ok and hashlib.sha256(await response.body()).hexdigest() == digest, "Pages is serving another script"
            await api.dispose()
        for case in CASES:
            await run_case(browser,*case)
        await browser.close()


if __name__=="__main__":
    asyncio.run(main())
