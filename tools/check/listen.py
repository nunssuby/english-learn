"""영어 목소리 파일을 아이 대신 들려주고 알아듣는지 본다. 보통 높이와 아이처럼 높은 소리로 두 번 한다.

사용: python3 tools/check/listen.py 파일=낱말 …      (파일=not:낱말 은 알아들으면 안 되는 것)
예:   python3 tools/check/listen.py day4/e_mat=mat day4/e_sat=sat day4/e_mat=not:sat
낱말은 web/engine/match.js 의 WORDS 에 있는 이름이다.
"""
from common import *
import http.cookiejar, urllib.request

B = server()
web = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


def post(u, b, raw=False):
    r = urllib.request.Request(B + '/api/' + u, b if raw else json.dumps(b).encode(), {'x-shop': '1', 'Content-Type': 'audio/wav' if raw else 'application/json'})
    return json.loads(web.open(r, timeout=60).read())


post('setup', {'pin': PIN})
bad = 0
for label, fx in {'보통': 'anull', '아이처럼 높게': 'asetrate=24000*1.25,aresample=24000'}.items():
    for job in sys.argv[1:]:
        f, word = job.split('=')
        no = word.startswith('not:')
        word = word.removeprefix('not:')
        wav = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(ROOT / f'web/audio/{f}.mp3'), '-af', fx + ',apad=pad_dur=0.5', '-ar', '16000', '-ac', '1', '-f', 'wav', '-'], capture_output=True, check=True).stdout
        r = post('try?word=' + word, wav, True)
        ok = (r['verdict'] == 'yes') != no
        bad += not ok
        print('통과' if ok else '실패', label, job, r)
print('실패', bad)
sys.exit(bool(bad))
