import asyncio
import base64
import pathlib
import subprocess
import sys

sys.path.insert(0, r'C:\Users\rohit\contact-free-surface-study\devlibs')
sys.path.insert(0, r'C:\Users\rohit\contact-free-surface-study\media')
import imageio_ffmpeg
from playwright.async_api import async_playwright


async def main():
    frames = []
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(channel='msedge', headless=True, args=['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
        page = await browser.new_page(viewport={'width': 1280, 'height': 720})
        await page.goto('http://127.0.0.1:3010/', wait_until='domcontentloaded')
        for _ in range(80):
            top = await page.locator('#contact').evaluate('e => e.getBoundingClientRect().top')
            if -40 < top < 40:
                break
            await page.mouse.wheel(0, 1000)
            await page.wait_for_timeout(70)
        start = asyncio.get_event_loop().time()
        await page.screenshot(type='jpeg', quality=84)
        await page.wait_for_timeout(900)
        box = await page.locator('#contact').bounding_box()
        await page.mouse.move(box['x'] + 100, box['y'] + box['height'] * .7)
        await page.mouse.down()
        await page.mouse.move(box['x'] + box['width'] * .85, box['y'] + box['height'] * .3, steps=24)
        await page.mouse.up()
        while asyncio.get_event_loop().time() - start < 6.1:
            shot = await page.screenshot(type='jpeg', quality=84)
            frames.append((asyncio.get_event_loop().time(), shot))
            await page.wait_for_timeout(100)
        await browser.close()

    if not frames:
        raise RuntimeError('No integrated frames were captured.')
    output = pathlib.Path(r'C:\Users\rohit\portfolio\docs\contact-integrated-motion.mp4')
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    process = subprocess.Popen([ffmpeg, '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', str(output)], stdin=subprocess.PIPE)
    index = 0
    for _, frame in frames:
        process.stdin.write(frame)
    process.stdin.close()
    process.wait()
    print(output, len(frames))


asyncio.run(main())
