"""한 단계의 화면을 사진으로 찍는다. 기록은 남지 않는다.

사용: python3 tools/check/shot.py 회차 친구 단계id [기다릴ms] [누를 것을 적은 자바스크립트]
예:   python3 tools/check/shot.py 4 dragon house 3000 '$$(".card")[0].click(); await z(900)'
사진은 build/check/ 에 생긴다.
"""
from common import *

day, kid, step = sys.argv[1:4]
wait = sys.argv[4] if len(sys.argv) > 4 else '3000'
extra = sys.argv[5] if len(sys.argv) > 5 else ''
# 실제 조립된 수업을 조회해야 회차마다 다른 단계도 찾을 수 있다.
ids = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    'import lessons from "./web/lessons/index.js"; console.log(JSON.stringify(lessons[Number(process.argv[1])].steps.map(s=>s.id)))',
    str(int(day))], cwd=ROOT))
B, png = server(), OUT / f'{day}-{kid}-{step}.png'
js = ('const z=ms=>new Promise(r=>setTimeout(r,ms)), $$=s=>[...document.querySelectorAll(s)]; await z(1500); document.querySelector("[data-go]").click(); '
      f'await z({wait}); {extra}; '
      'return window.__step+" | "+(document.querySelector(".tray")?.innerText||"").split("\\n").join(" / ")')
out = page(png, B + '/parent', LOGIN + 'return r.status', f'{B}/?preview={kid}&day={day}&step={ids.index(step) + 1}', js, limit=120)
print(out.split('js: ')[-1].strip())
print(png)
