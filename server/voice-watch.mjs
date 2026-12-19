import { sendSlack } from './issues.mjs'

// 실제 수업 요청에서만 호출한다. 전송할 내용에 녹음, 인식 결과, 계정 정보는 넣지 않는다.
export function onVoiceFailure(notify = sendSlack, now = Date.now) {
  let next = 0, sending = false
  return async () => {
    if (sending || now() < next) return
    sending = true
    try {
      await notify('그림 가게 · 수업 중 음성 인식에 연결하지 못했어요. Mac 전원과 로그인을 확인해 주세요. 손으로는 계속 수업할 수 있어요.')
      next = now() + 10 * 60_000
    } catch {
      // 알림 장애로 수업을 멈추지 않는다. 다음 실제 장애에서 다시 시도한다.
    } finally {
      sending = false
    }
  }
}
