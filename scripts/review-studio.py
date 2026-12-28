"""Play the three Remotion Studio compositions from frame zero and capture layout evidence."""
import asyncio
import json
from pathlib import Path
import sys
from playwright.async_api import async_playwright

BASE = Path(__file__).resolve().parents[1]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
VARIANT = sys.argv[1]
URL = sys.argv[2]
OUT = BASE.parent / "制作记录" / f"Studio-{VARIANT}"
OUT.mkdir(parents=True, exist_ok=True)
plans = [p for p in json.loads((BASE / "public/data/episodes.json").read_text())
         if len(sys.argv) < 4 or p["id"] in sys.argv[3:]]
sample_frames = {"first": 690, "sales": 676, "claims": 1125}

async def review(browser, plan):
    name = plan["id"]
    identifier = name + {"V1": "-v1", "V4": "-recut", "V5": "-continuity"}.get(VARIANT, "")
    end_frame = sample_frames[name] if VARIANT == "V1" else plan["frames"]
    tab = await browser.new_page(viewport={"width": 1450, "height": 1040})
    errors = []
    tab.on("pageerror", lambda error: errors.append(str(error)))
    await tab.goto(URL + "/" + identifier)
    root_selector = ".r-cut" if VARIANT in ("V4", "V5") else ".talk"
    root = tab.locator(root_selector)
    await root.wait_for()
    await tab.wait_for_load_state("domcontentloaded")
    before = int(await root.get_attribute("data-frame"))
    if before:
        await tab.get_by_role("button", name="Jump to beginning", exact=True).click()
    assert int(await root.get_attribute("data-frame")) == 0
    await tab.evaluate("""() => {
      window.review = [];
      window.reviewTimer = window.setInterval(() => {
        const scene = document.querySelector('.r-cut, .talk');
        const cap = scene?.querySelector('.r-caption span, .caption');
        const camera = scene?.querySelector('.r-video-shell, .camera');
        const board = scene?.querySelector('.board');
        const video = scene?.querySelector('video');
        const audio = scene?.querySelector('audio');
        const r = node => node?.getBoundingClientRect();
        if (!scene) return;
        window.review.push({f:Number(scene.dataset.frame), video:video?.currentTime,
          ready:video?.readyState, voice:audio?.currentTime, shot:scene?.dataset.shot, cap:!!cap, capOverflow:cap ? cap.scrollWidth > cap.clientWidth + 2 : false,
          boardCoversCamera:camera && board ? r(board).top < r(camera).bottom - 2 : false,
          boardCoversCaption:board && cap ? r(board).bottom > r(cap).top - 2 : false});
      }, 80)
    }""")
    await tab.get_by_role("button", name="Play", exact=True).click()
    capture_frames = [6, *[round(end_frame * f) for f in (.17, .35, .58, .76, .91)]]
    for i, mark in enumerate(capture_frames, 1):
        await tab.wait_for_function("(frame) => Number(document.querySelector('.r-cut, .talk')?.dataset.frame)  >= frame", arg=mark,
                                    timeout=(end_frame/30 + 30)*1000)
        try:
            await root.screenshot(path=OUT / f"{name}-{i}.png", timeout=6000, animations="disabled")
        except Exception as error:
            errors.append(str(error))
    await tab.wait_for_function(
        "(frame) => Number(document.querySelector('.r-cut, .talk')?.dataset.frame) >= frame - 2",
        arg=end_frame, timeout=(end_frame/30 + 30)*1000)
    samples = await tab.evaluate("""() => {
      clearInterval(window.reviewTimer); return window.review;
    }""")
    observed = [s for s in samples if s["f"] > 0]
    result = dict(composition=identifier, expected_frames=end_frame, max_frame=max(int(await root.get_attribute("data-frame")), max(s["f"] for s in observed)),
        samples=len(observed), video_max_time=max(s.get("video") or 0 for s in observed), from_frame=before,
        voice_max_time=max(s.get("voice") or 0 for s in observed),
        shots_seen=list(dict.fromkeys(s["shot"] for s in observed if "shot" in s)),
        caption_overflow=sum(s["capOverflow"] for s in observed),
        board_covers_camera=sum(s["boardCoversCamera"] for s in observed),
        board_covers_caption=sum(s["boardCoversCaption"] for s in observed),
        media_not_ready=sum(s.get("ready") is not None and s["ready"]<2 for s in observed), errors=errors)
    (OUT / f"{name}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2)+"\n")
    print(json.dumps(result, ensure_ascii=False),flush=True)
    await tab.close()

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, headless=True, args=[
            "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
            "--disable-renderer-backgrounding", "--autoplay-policy=no-user-gesture-required"])
        try:
            await asyncio.gather(*(review(browser, plan) for plan in plans))
        finally:
            await browser.close()

asyncio.run(main())
