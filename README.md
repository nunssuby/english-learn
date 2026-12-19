# 영어로 여는 그림 가게

유니콘 또는 드래곤과 함께 영어 주문을 듣고 그림을 그리는 초등 영어 웹 앱입니다.
여섯 회차의 수업과 주별 징검다리, 다시 하기, 부모 미리 보기를 제공합니다.

## 로컬 실행

Node.js 20에서 외부 npm 패키지 없이 실행합니다.

```sh
npm start
```

[첫 화면](http://localhost:8787/)에서 새 부모 PIN을 설정합니다.
[부모 화면](http://localhost:8787/parent)에서 수업을 미리 볼 수 있습니다.
기록은 기본적으로 로컬 data 폴더에 저장합니다. DATA_DIR과 PORT로 저장 위치와 포트를 지정할 수 있습니다.

## 소리 준비

공개본에는 수업 대본과 프로그램만 있습니다. 녹음과 음성 제작 자료, 사용자 기록, 실제 서비스 설정은 포함하지 않습니다.
듣기 활동에는 직접 녹음하거나 사용 권한이 있는 MP3가 필요합니다.
예를 들어 web/lessons/day1.lines.json의 t_hello 대사는 web/audio/day1/t_hello.mp3로 준비합니다.
배열은 해당 대본의 새 녹음이고 문자열은 이전 회차의 같은 키를 가리킵니다.
드래곤 전용 대사는 web/audio/day1.dragon/처럼 분리합니다.
입 모양 영상은 [NC State Friday Institute](https://fi.ncsu.edu/resource-library/phoneme-videos/)의 원본 플레이어를 이용합니다.

말하기 인식은 로컬 whisper-server의 8791 포트를 이용합니다.
macOS에서 /opt/homebrew/bin/whisper-server가 설치되어 있으면 WHISPER_MODEL로 모델 파일을 지정할 수 있습니다.
마이크 없이 손으로도 참여할 수 있습니다.

## 시험

```sh
node --test test/logic.test.mjs
# 대본에 맞는 모든 MP3를 준비한 뒤
npm test
```

화면 시험 도구는 macOS의 Swift와 WebKit, Python 3을 사용합니다.
실제 수업 기록과 분리된 임시 폴더에서 실행합니다.

## 사용 허가

저장소의 소스와 대본에 [MIT 라이선스](LICENSE)를 적용합니다. 외부 영상과 별도 음성은 포함하지 않습니다.
