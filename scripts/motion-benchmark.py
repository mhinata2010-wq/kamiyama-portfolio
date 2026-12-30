"""Run against a local build with Playwright Python and Chromium installed.

python scripts/motion-benchmark.py --runs 3 > motion.json
Use --uncapped for renderer throughput, never as a display refresh measurement.
"""
import argparse
import json
import shutil
from playwright.sync_api import sync_playwright

# Record at most one canvas submission per animation frame, including both
# the software navigation path and the normal Three.js instanced path.
PROBE = """
let frame;
function mark(t) { frame=t;requestAnimationFrame(mark) }
requestAnimationFrame(mark);
window.framesDrawn=[];
function observe(proto,method){
 const original=proto[method];
 proto[method]=function(...args){
  const result=original.apply(this,args);
  if(frame===undefined||framesDrawn.at(-1)?.time===frame)return result;
  const stage=this.canvas.closest('[data-architecture-stage]');
  if(!stage||this.canvas.style.visibility==='hidden')return result;
  if(!['Constructing','Focusing','Entering','Exiting'].includes(stage.dataset.state))return result;
  framesDrawn.push({time:frame,stage:stage.dataset.state,method,width:this.canvas.width,height:this.canvas.height});
  return result;
 };
}
observe(CanvasRenderingContext2D.prototype,'putImageData');
observe(WebGL2RenderingContext.prototype,'drawElementsInstanced');
"""


def measure(page, state):
    page.wait_for_selector(f'[data-state="{state}"]', state="attached", timeout=90000)
    frames = page.evaluate('framesDrawn.splice(0)')
    assert len(frames) > 1, (state, frames)
    gaps = [b['time'] - a['time'] for a, b in zip(frames, frames[1:])]
    return dict(state=state, fps=1000*len(gaps)/sum(gaps), max_gap=max(gaps),
                p95_gap=sorted(gaps)[int(.95*len(gaps))], frames=frames)


def benchmark(browser, width, height, options):
    touch = width < 720
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(PROBE)
    page.goto(options.url, wait_until="domcontentloaded")
    construction = measure(page, "Idle")
    runs = []
    for _ in range(options.runs):
        page.wait_for_timeout(1000)
        if touch:
            page.touchscreen.tap(78, 610)
        else:
            page.locator('[data-building-link="b-bamboo-bookmark"]').first.evaluate("a=>a.click()")
        enter = measure(page, "Room")
        room = page.locator('[data-room]:not([hidden])').first.get_attribute('data-room')
        assert room == ('b-fieldnote' if touch else 'b-bamboo-bookmark'), room
        page.wait_for_timeout(1200)
        page.locator('.room-close').first.click()
        leave = measure(page, "Idle")
        runs.append(dict(room=room, enter=enter, leave=leave))
    assert not errors, errors
    page.close()
    return dict(width=width, height=height, touch=touch, construction=construction, runs=runs)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:8000")
    parser.add_argument("--runs", type=int, default=3)
    parser.add_argument("--uncapped", action="store_true")
    args = parser.parse_args()
    flags = ["--enable-unsafe-swiftshader"]
    if args.uncapped:
        flags.extend(["--disable-frame-rate-limit", "--disable-gpu-vsync"])
    with sync_playwright() as driver:
        chromium = driver.chromium.launch(executable_path=shutil.which("chromium"), args=flags)
        results = [benchmark(chromium, w, h, args) for w, h in [(1100, 720), (390, 844)]]
        print(json.dumps(dict(chromium=chromium.version, flags=flags, results=results), indent=2))
        chromium.close()
