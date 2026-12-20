import asyncio, sys
from playwright.async_api import async_playwright
SEL = ".h-\\\\[1000vh\\\\]"
STOPS = [("aisle",0.066),("shelf-0",0.12),("shelf-1",0.24),("shelf-2",0.36),("shelf-3",0.48),("shelf-4",0.60),("hall",0.70),("desk",0.97)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width":800,"height":1500})
        await pg.goto("http://localhost:8765/?quality=high", wait_until="networkidle"); await pg.wait_for_timeout(30000)
        await pg.add_style_tag(content="html{scroll-behavior:auto!important} body *{visibility:hidden!important} canvas{visibility:visible!important}")
        for name, t in STOPS:
            await pg.evaluate(f"""()=>{{const t=document.querySelector('{SEL}');const d=t.offsetHeight-innerHeight;scrollTo(0,t.offsetTop+d*{t});}}""")
            await pg.wait_for_timeout(11000)
            await pg.screenshot(path=f"/tmp/still-{name}.png", animations="allow")
            print("shot", name, flush=True)
        await b.close()
asyncio.run(main())
