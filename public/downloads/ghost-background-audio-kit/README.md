# Ghost Background Audio Kit

게임용 공포 배경음 적용 설명서입니다. 다른 AI에게 이 문서 주소를 전달하면 음원 구성, 재생 규칙, 적용 예시를 한 번에 확인할 수 있습니다.

## 파일

- `ghost_ambient_loop.mp3`: 48초 배경 루프
- `eleven_raven_caws.mp3`: 까마귀 계열
- `eleven_ghost_scream.mp3`: 비명 계열
- `eleven_ghost_sobbing.mp3`: 흐느낌 계열
- `eleven_ghost_laugh.mp3`: 귀신 웃음 계열
- `manifest.json`: 음량, 재생 간격, 중복 규칙
- `integration.js`: 브라우저 게임용 Web Audio 구현 예시

## 공개 원본 주소

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_ambient_loop.mp3
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/eleven_raven_caws.mp3
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/eleven_ghost_scream.mp3
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/eleven_ghost_sobbing.mp3
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/eleven_ghost_laugh.mp3
```

설정 자료:

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/downloads/ghost-background-audio-kit/manifest.json
https://mugunghwa-ghost-playground.every.chatgpt.site/downloads/ghost-background-audio-kit/integration.js
```

## 핵심 재생 규칙

1. 배경 루프는 게임 시작부터 종료까지 반복합니다.
2. 네 효과음 계열은 각각 독립적인 무작위 타이머로 재생합니다.
3. 서로 다른 계열은 동시에 재생할 수 있습니다.
4. 같은 계열의 변형은 동시에 재생하지 않습니다. 현재 소리가 끝난 뒤 다음 타이머를 예약합니다.
5. 모바일 자동재생 제한을 피하려면 `start()`를 반드시 시작 버튼의 `click` 또는 `touch` 이벤트 안에서 호출합니다.

## 빠른 사용법

```html
<script type="module">
  import { createGhostBackgroundAudio } from './audio-kit/integration.js';

  const hauntedAudio = createGhostBackgroundAudio('/assets/audio/');

  document.querySelector('#start-game').addEventListener('click', async () => {
    await hauntedAudio.start();
    startGame();
  });

  function endGame() {
    hauntedAudio.stop();
  }
</script>
```

효과음 변형을 추가할 때는 같은 계열의 `files` 배열에 파일명만 추가하세요. 구현이 같은 계열의 동시 재생을 자동으로 막습니다.
