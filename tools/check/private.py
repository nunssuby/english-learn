"""외부 회원가입과 게스트를 열지 않는 가족 전용 첫 화면."""
from common import *
os.environ['SHOP_ORIGIN']='https://family.example.org'
base=server()
def screen(path, text):
    check='await new Promise(r=>setTimeout(r,600));return document.body.innerText.includes("'+text+'")?"PASS":"FAIL"'
    out=page(OUT/'private.png',base+path,check,limit=10)
    print(out[-200:])
    assert 'PASS' in out
screen('/parent','패스키 등록')
screen('/','기기 연결')
screen('/guest','체험을 쉬고 있어요')
