"""시험 도구가 같이 쓰는 것. 진짜 기록(data/)은 건드리지 않고, 매번 빈 임시 폴더로 서버를 따로 연다."""
from pathlib import Path
import atexit, json, os, socket, subprocess, sys, tempfile, time

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'build/check'
OUT.mkdir(parents=True, exist_ok=True)
PIN, KIDPIN = '482615', '1357'  # 임시 서버에서만 쓰는 시험용 번호


def wk():
    """아이패드 Safari와 같은 WebKit 창(가짜 카메라). 처음 한 번 만든다."""
    app, src = OUT / 'wk', HERE / 'wk.swift'
    if not app.exists() or app.stat().st_mtime < src.stat().st_mtime:
        d = OUT / 'src'
        d.mkdir(exist_ok=True)
        (d / 'main.swift').write_text(src.read_text())
        subprocess.run(['swiftc', '-O', str(d / 'main.swift'), '-o', str(app)], check=True)
    return str(app)


def server():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    env = {**os.environ, 'PORT': str(port), 'DATA_DIR': tempfile.mkdtemp(prefix='shop-check-')}
    for key in ['SHOP_SLACK_WEBHOOK','SHOP_SLACK_WEBHOOK_FILE','SHOP_HOST','SHOP_REQUIRE_EXISTING','WHISPER_URL']:
        env.pop(key, None)
    p = subprocess.Popen(['node', 'server/server.mjs'], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    atexit.register(p.terminate)
    time.sleep(2.5)
    return f'http://127.0.0.1:{port}'


def page(png, *steps, limit=600):
    """steps: 주소, 자바스크립트, 주소, 자바스크립트 …  마지막 화면을 png로 남긴다."""
    r = subprocess.run([wk(), str(png), *steps], capture_output=True, text=True, env={**os.environ, 'LIMIT': str(limit)})
    return r.stdout


POST = 'const p=(u,b)=>fetch("/api/"+u,{method:"POST",headers:{"x-shop":"1"},body:JSON.stringify(b)}); '
LOGIN = POST + f'let r=await p("setup",{{pin:"{PIN}"}}); if(!r.ok) r=await p("login",{{pin:"{PIN}"}}); '
