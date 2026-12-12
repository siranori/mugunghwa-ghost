# 승리 엔딩 캐릭터 에셋

Meshy Image-to-3D 입력용 정상 모습 콘셉트와, 내려받은 GLB 모델을 함께 보관한다.

## 버전

- `cute` — 복숭아색 저고리와 민트 치마, 밝고 사랑스러운 인상
- `sexy` — 흑자주색 현대화 한복, 자신감 있고 성숙한 인상
- `pure` — 백색·하늘색 한복, 맑고 단정한 인상
- `gentle` — 아이보리·세이지 한복, 따뜻하고 온화한 인상

게임에서는 `ending-<version>.glb` 이름으로 로드한다.

## Meshy 작업 정보

- 생성 방식: Meshy 7 Flagship, 높은 디테일, 울트라 모드, A-포즈, 비공개 라이선스
- `cute`: `01a056c8-1dfc-77e1-929f-f19a4e7a8f9b`
- `sexy`: `01a056c8-1dfd-7272-b5ab-445784c435c1`
- `pure`: `01a056c8-1e07-7255-ae68-9069dc9abbd4`
- `gentle`: `01a056c8-1e06-7280-acf6-78fea1b157c2`

각 Meshy 원본은 약 311만~313만 삼각형이다. 모바일 AR용 GLB는 Blender에서 재질을 유지하며 7만 삼각형, 약 5.6MB로 줄였다. 원본 ZIP과 원본 GLB는 `artifacts/meshy-endings/`에 보존한다.

## 엔딩 확인

로컬 개발 서버에서 아래처럼 원하는 엔딩을 직접 열 수 있다.

`/ar.html?debug-ending=1&ending=cute`

`ending` 값은 `cute`, `sexy`, `pure`, `gentle` 중 하나다. 실제 게임에서는 승리할 때 네 엔딩 중 하나가 무작위로 선택된다.
