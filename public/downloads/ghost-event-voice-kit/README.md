# Ghost Death and Victory Voice Integration Guide

게임의 사망·승리 순간에 사용하는 귀신 음성 적용 설명서입니다. 음원은 모두 MP3이며 브라우저 게임, Unity WebGL, 일반 Unity 및 다른 게임 엔진에 내려받아 사용할 수 있습니다.

## 공개 음원 주소

### 사망용 귀신 웃음

- 용도: 귀신이 카메라 앞으로 튀어나오는 점프스케어 시작 순간
- 길이: 약 3.0초
- 권장 음량: `0.95–1.0`
- 파일:

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_death_laugh.mp3
```

### 승리용 귀신 감사 음성 4종

승리할 때 아래 네 파일 중 하나를 무작위로 선택합니다. 권장 음량은 `0.88–0.95`입니다.

1. 큐티 — “고마워! 덕분에 이제 편히 쉴 수 있어!” — 약 3.71초

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_win_cute.mp3
```

2. 섹시 — “고마워… 덕분에, 이제 편히 쉴 수 있겠어.” — 약 6.35초

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_win_sexy.mp3
```

3. 청순 — “정말 고마워요. 이제 마음 편히 떠날 수 있어요.” — 약 3.97초

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_win_pure.mp3
```

4. 온화 — “고맙습니다. 덕분에 이제 편안히 쉴 수 있겠어요.” — 약 4.60초

```text
https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/ghost_win_gentle.mp3
```

## 적용 규칙

### 사망

1. 플레이어가 죽는 판정이 난 즉시 사망 웃음을 재생합니다.
2. 같은 프레임에 귀신의 돌진·확대 점프스케어를 시작합니다.
3. 기존 배경음과 랜덤 환경 효과음은 빠르게 줄이거나 정지해 웃음이 크게 들리게 합니다.
4. 약 650ms 뒤 사망 결과 화면을 표시해도 웃음 음원은 중간에 끊지 않습니다.
5. 사망 함수가 중복 호출되어 웃음이 두 번 겹치지 않도록 `gameEnded` 또는 `deathTriggered` 플래그를 사용합니다.

### 승리

1. 승리 판정이 나면 배경 루프와 랜덤 환경 효과음을 정지합니다.
2. 네 승리 음성 중 하나를 균등 확률로 무작위 선택합니다.
3. 결과 화면을 보여주면서 선택한 음성을 한 번만 재생합니다.
4. 재시작 전에는 승리 함수를 다시 호출하지 않습니다.

## 브라우저 게임용 Web Audio 예시

```js
const AUDIO_ROOT = "https://mugunghwa-ghost-playground.every.chatgpt.site/assets/audio/";

const EVENT_AUDIO = {
  death: "ghost_death_laugh.mp3",
  win: [
    "ghost_win_cute.mp3",
    "ghost_win_sexy.mp3",
    "ghost_win_pure.mp3",
    "ghost_win_gentle.mp3",
  ],
};

let audioContext;
let eventBuffers = {};
let gameEnded = false;

async function prepareEventAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioContext ||= new AudioContextClass();
  await audioContext.resume();

  const files = [EVENT_AUDIO.death, ...EVENT_AUDIO.win];
  await Promise.all(files.map(async (file) => {
    const response = await fetch(AUDIO_ROOT + file);
    if (!response.ok) throw new Error(`Failed to load ${file}`);
    eventBuffers[file] = await audioContext.decodeAudioData(await response.arrayBuffer());
  }));
}

function playEventVoice(file, volume = 1) {
  const buffer = eventBuffers[file];
  if (!buffer) return;

  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(audioContext.destination);
  source.start();
  return source;
}

function onPlayerDeath() {
  if (gameEnded) return;
  gameEnded = true;

  fadeOrStopBackgroundAudio();
  startGhostJumpscare();
  playEventVoice(EVENT_AUDIO.death, 0.98);

  setTimeout(() => showDeathScreen(), 650);
}

function onPlayerWin() {
  if (gameEnded) return;
  gameEnded = true;

  stopBackgroundAudio();
  const voices = EVENT_AUDIO.win;
  const selected = voices[Math.floor(Math.random() * voices.length)];
  playEventVoice(selected, 0.92);
  showVictoryScreen();
}
```

## 모바일 주의사항

모바일 브라우저는 사용자 동작 없이 오디오를 시작하지 못할 수 있습니다. 게임 시작 버튼의 `click` 또는 `touch` 처리 안에서 `prepareEventAudio()`를 호출해 오디오 컨텍스트를 활성화하고 음원을 미리 불러오세요.

사망·승리 음원은 배경음 관리 객체의 `stop()`에 포함하지 않는 별도의 원샷 소스로 재생해야 합니다. 그래야 결과 화면 전환 중에도 대사와 웃음이 끝까지 들립니다.
