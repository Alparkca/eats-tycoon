# 식기 전에 배달하라! 배달의 잇츠 타이쿤

휴대폰으로 배달 주문을 잡고, 스쿠터로 달려 음식이 식기 전에 손님 문 앞까지 가져다주는 3D 배달 타이쿤 웹게임입니다. PC와 모바일 브라우저 모두 지원하고, 설치 없이 바로 실행됩니다.

## 플레이 방법

| 동작 | PC | 모바일 |
|---|---|---|
| 운전 | W·S(↑·↓) 출발/브레이크, A·D(←·→) 방향 | 왼쪽 아래 조이스틱 (뒤로 당기면 브레이크) |
| 휴대폰(주문 받기) | E | 오른쪽 아래 휴대폰 버튼 |
| 타기·내리기·음식 받기·배달 완료 | F | 화면 가운데 노란 버튼 |
| 일시정지(클리어 조건, 소리, 그만하기) | P 또는 Esc | 왼쪽 위 일시정지 버튼 |
| 시점 | 마우스 드래그, 휠 줌 | 화면 드래그 |

1. 휴대폰 앱에서 주문을 고릅니다.
2. 바닥의 파란 선과 미니맵을 따라 가게로 갑니다. 빨간 점은 가게, 파란 점은 손님 집입니다.
3. 가게 앞에서 스쿠터에서 내려 음식을 받습니다. 탄 채로는 받을 수 없어요.
4. 음식이 식기 전에 손님 집 문 앞까지 걸어가 전달합니다.
5. 차나 보행자와 부딪히면 바로 실패입니다.

처음 스테이지 1을 플레이하면 10단계 따라 하기 튜토리얼이 나옵니다(직접 해야 다음 단계로 넘어감).

## 로컬에서 실행

브라우저 보안 정책 때문에 `index.html`을 더블클릭하면 모델을 불러오지 못합니다. 간단한 웹 서버로 여세요.

```bash
cd eats-tycoon
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## GitHub Pages로 공개하기

1. GitHub에서 새 저장소를 만들고 이 폴더의 내용을 그대로 올립니다(저장소 최상위에 `index.html`이 오도록).
   - 파일이 120개가 넘어서 웹 드래그 업로드는 한 번에 100개까지라 `audio` 폴더와 나머지를 두 번에 나눠 올리거나, GitHub Desktop이나 아래 명령을 쓰세요.
   ```bash
   git init && git add . && git commit -m "배달의 잇츠 타이쿤"
   git branch -M main
   git remote add origin https://github.com/<계정>/<저장소>.git
   git push -u origin main
   ```
2. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, 브랜치 `main`, 폴더 `/ (root)`로 저장합니다.
3. 1~2분 뒤 `https://<계정>.github.io/<저장소>/`에서 플레이할 수 있습니다.

무료 계정의 GitHub Pages는 공개(Public) 저장소에서만 쓸 수 있습니다.

## 기술 구성

- three.js 0.170 (jsDelivr CDN, importmap), 빌드 과정 없는 정적 사이트
- 모델은 meshopt 압축 + WebP 텍스처(GLTFLoader.setMeshoptDecoder)
- 3D 모델은 `*.glb.txt`(GLB를 base64로 저장)로 두고 `fetch → atob → GLTFLoader.parse`로 읽습니다. 처음 호스팅한 곳이 `.glb`를 내려주지 못해 택한 방식이라, 다른 호스팅에서도 그대로 동작합니다.
- 저장 데이터는 브라우저 localStorage에 남습니다.

## 크레딧과 라이선스

자세한 출처는 [CREDITS.md](CREDITS.md)를 보세요. 공개 저장소에 올리기 전에 CREDITS.md의 "공개 전 확인" 항목을 꼭 확인하세요.
