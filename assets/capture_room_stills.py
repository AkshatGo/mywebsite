import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width":800,"height":1500})
        await pg.goto("http://localhost:8765/?quality=high", wait_until="networkidle"); await pg.wait_for_timeout(30000)
        await pg.add_style_tag(content="html{scroll-behavior:auto!important} body *{visibility:hidden!important} canvas{visibility:visible!important}")
        for name, t in [("room",0.0),("desk",1.0)]:
            await pg.evaluate(f"""()=>{{const d=document.querySelector('main > div').offsetHeight-innerHeight; scrollTo(0, d*{t});}}""")
            await pg.wait_for_timeout(9000)
            await pg.screenshot(path=f"/tmp/rs-{name}.png", animations="allow")
            print("shot", name, flush=True)
        await b.close()
asyncio.run(main())
