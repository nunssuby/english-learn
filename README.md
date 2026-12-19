# 영어로 여는 그림 가게

유니콘 또는 드래곤과 함께 영어 주문을 듣고 그림을 그리는 초등 영어 웹 앱입니다.
열 회차의 수업과 주별 징검다리, 다시 하기, 부모 미리 보기를 제공합니다.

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

## 도움 요청과 성장 기록

로그인한 아이가 ‘도와줘’를 누르면 시각과 장면을 기억하고, ‘알리기’를 눌러 접수합니다. 말로 설명하면 가족 서버의 Whisper에서 한국어로 받아씁니다. 신고 원음은 파일로 보관하지 않습니다. 일반 수업의 말하기 녹음은 기존 방식으로 저장됩니다.
부모 화면에서 신고와 처리 상태를 관리하고, 첫 반응과 도움 뒤 반응을 비교하거나 집에서 본 모습을 적을 수 있습니다. 음성 인식 결과로 발음을 평가하지 않습니다.

별도 음성 서버를 쓰면 WHISPER_URL에 내부 서버의 /inference 주소를 지정합니다. 운영 환경에서 SHOP_REQUIRE_EXISTING=1을 설정하면 가족 기록 폴더가 비어 있을 때 시작하지 않습니다.
Slack 알림은 기본으로 꺼져 있습니다. 필요하면 서버만 읽을 수 있고 저장소 밖에 있는 웹훅 주소 파일을 SHOP_SLACK_WEBHOOK_FILE로 지정합니다. 알림에는 접수 번호만 담습니다.

### 음성 인식 장애 알림

선택 사항인 `node server/voice-watch.mjs`는 음성 인식 기기와 분리된 서버에서 실행합니다. WHISPER_URL과 SHOP_SLACK_WEBHOOK_FILE 외에 WATCH_WAV에는 영어 one을 말하는 짧은 시험용 WAV 경로를, WATCH_STATE에는 쓰기 가능한 전용 JSON 파일 경로를 지정합니다. 한 번에 감시 프로세스 하나만 실행합니다.

1분마다 시험 단어를 인식시키고 실패하면 15초 뒤 다시 확인합니다. 두 번 연속 실패할 때와 복구할 때 Slack에 알립니다. 수업 녹음이나 아이 기록은 사용하지 않습니다. 감시 서버 자체가 꺼지면 알림도 멈춥니다.

## 시험

```sh
node --test test/logic.test.mjs test/family.test.mjs test/week2.test.mjs test/voice-watch.test.mjs
# 대본에 맞는 모든 MP3를 준비한 뒤
npm test
```

화면 시험 도구는 macOS의 Swift와 WebKit, Python 3을 사용합니다.
실제 수업 기록과 분리된 임시 폴더에서 실행합니다.

## 사용 허가

저장소의 소스와 대본에 [MIT 라이선스](LICENSE)를 적용합니다. 외부 영상과 별도 음성은 포함하지 않습니다.
