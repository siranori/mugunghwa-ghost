# 무궁화鬼 피었습니다

**한국어** · [English](README.en.md)

**OpenAI Game Builders Seoul 2026 Track 2 · Go Full Codex: 5 Hour Build 제출작**

카메라로 부적을 비추면 술래귀가 나타나는 브라우저 AR 공포 게임입니다. 술래귀가 등을 보일 때 다가가고, 몸이 떨리면 멈추세요. 들키지 않고 가까이 다가가 새 부적을 붙이면 승리합니다.

- [공개 게임](https://mugunghwa-ghost-playground.every.chatgpt.site/ar)
- [인식용 부적](https://mugunghwa-ghost-playground.every.chatgpt.site/marker)

## 플레이 화면

![부적 위에서 퇴마사가 다가가고 술래귀가 돌아보는 장면](docs/gameplay.gif)

테스트용 카메라 영상으로 부적을 인식시킨 플레이 장면입니다. 따라 하려면 [AR 부적](https://mugunghwa-ghost-playground.every.chatgpt.site/marker)을 다른 화면에 열거나 인쇄해 카메라로 비추세요.

## 제작 도구

- **ElevenLabs** — 귀신의 웃음·비명·흐느낌과 까마귀 울음 효과음을 제작했습니다.
- **Meshy** — 술래귀와 엔딩 캐릭터의 3D 모델을 제작했습니다.

## 실행

Node.js 22.13 이상을 사용합니다.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소를 열고 카메라 접근을 허용하세요. 휴대폰에서 테스트할 때는 HTTPS 주소로 여세요. 기본 모드에서는 OpenAI 호출이나 마이크 권한 없이 플레이할 수 있으며, 승리하면 기본 엔딩이 나옵니다.

## 내 키로 AI 기능 켜기

자신의 배포에서 AI 기능을 활성화하려면 다음 두 서버 변수를 설정합니다.

```dotenv
GAME_OPENAI_ENABLED=true
OPENAI_API_KEY=자신의_API_키
```

로컬 개발에서는 프로젝트 루트의 `.dev.vars`에 두 변수를 추가하고 개발 서버를 다시 시작하세요. ChatGPT Sites에서는 자신의 Site 서버 설정에 두 변수를 추가하고 `OPENAI_API_KEY`는 비밀값으로 등록한 뒤 다시 배포하세요.

AI 모드에서는 음성 인식, 귀신의 대화와 음성, 대화 기반 엔딩이 활성화됩니다. 이때 API 호출은 연결한 키의 계정에 청구됩니다. 키 값은 서버에서만 읽으며, 브라우저에는 AI 사용 가능 여부만 전달합니다. `.dev.vars`는 Git에서 제외됩니다.
