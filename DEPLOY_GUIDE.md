# Vercel 배포 가이드

이 문서는 `us-stock` 사이트를 Vercel에 배포해서 **인터넷에 공개**하고, **Finnhub 실시간 시세 API**를 연동하는 전체 과정을 단계별로 설명해요.

준비물은 세 가지예요. Finnhub API 키, GitHub 계정, Vercel 계정(GitHub 로그인 가능). 처음 배포까지 대략 20~30분 걸려요.

---

## STEP 1 — Finnhub API 키 준비

1. https://finnhub.io/register 에서 회원가입 (이메일 + 비밀번호)
2. 이메일 인증 메일의 링크 클릭
3. 로그인 → 대시보드 상단의 **API Key** 복사 (예: `cq1abc...`)
4. 어딘가에 안전하게 저장 (나중에 Vercel에 입력해야 함)

---

## STEP 2 — 로컬에서 테스트

먼저 로컬에서 API 키가 제대로 동작하는지 확인해요.

**(1) 환경변수 파일 만들기**

터미널에서 프로젝트 루트(`us-stock` 폴더)로 이동한 뒤:

```bash
cd frontend
cp .env.example .env.local
```

생성된 `.env.local`을 텍스트 편집기로 열어 `FINNHUB_API_KEY` 값을 Finnhub에서 복사한 키로 교체하세요.

```
FINNHUB_API_KEY=cq1abc123...실제키...
DISABLE_BOARD=false
```

**(2) 개발 서버 재시작**

이미 `npm run dev`가 돌고 있으면 `Ctrl + C`로 끄고 다시 실행:

```bash
npm run dev
```

**(3) 브라우저에서 테스트**

주소창에 직접 입력:

```
http://localhost:3000/api/live/quote?symbol=AAPL
```

다음과 같은 JSON이 보이면 성공이에요.

```json
{"symbol":"AAPL","price":182.34,"change":1.23,"changePercent":0.68,...}
```

---

## STEP 3 — GitHub에 코드 올리기

Vercel은 GitHub 레포에 연결해서 자동으로 배포해요.

**(1) GitHub에서 빈 저장소 만들기**

https://github.com/new 접속 → Repository name: `us-stock` (아무 이름이나 OK) → **Private** 선택 (공개하고 싶지 않다면) → **Create repository**

**중요**: "Add a README file", ".gitignore", "license" 옵션은 체크하지 **마세요**. 빈 레포여야 해요.

만들면 GitHub가 푸시 명령어를 안내해줘요. 그 화면을 그대로 열어두고 다음 단계로 가세요.

**(2) 로컬에서 git 초기화 및 푸시**

터미널에서 프로젝트 루트(`~/Downloads/us-stock`)로 이동해서:

```bash
cd ~/Downloads/us-stock
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/당신의유저명/us-stock.git
git push -u origin main
```

마지막 줄의 URL은 GitHub가 알려준 실제 주소로 바꿔야 해요. 예를 들어 GitHub 유저명이 `everydayplay`라면:

```
git remote add origin https://github.com/everydayplay/us-stock.git
```

푸시할 때 GitHub 아이디/비밀번호 또는 **personal access token**을 물어봐요. 비밀번호 입력은 최근에 막혔으니, 토큰을 발급받으세요:

1. https://github.com/settings/tokens/new 접속
2. Note: `us-stock deploy`, Expiration: 90 days, Scopes: `repo` 전체 체크
3. Generate token → 나타난 긴 문자열을 복사 (한 번만 보임)
4. `git push` 시 비밀번호 자리에 이 토큰을 붙여넣기

**(3) 푸시 확인**

GitHub 레포 페이지를 새로고침하면 파일들이 올라가 있어야 해요. (`frontend/`, `src/`, `scripts/` 등)

---

## STEP 4 — Vercel에 연결

**(1) 계정 만들기**

https://vercel.com/signup 접속 → **Continue with GitHub** 클릭해서 GitHub 계정으로 가입 (무료)

**(2) 새 프로젝트 Import**

대시보드에서 **Add New → Project** → 방금 만든 `us-stock` 레포를 찾아서 **Import** 클릭

**(3) 빌드 설정**

Vercel이 자동으로 Next.js를 감지하지만, 중요한 설정이 **Root Directory**예요.

- **Root Directory**: `frontend` ← 반드시 이렇게 지정해야 해요. (Edit 버튼 눌러서 `frontend` 선택)

나머지(Framework Preset: Next.js, Build/Output settings)는 자동값 그대로 두세요.

**(4) 환경변수 설정**

같은 화면 아래쪽 **Environment Variables** 섹션에서:

| Name | Value |
|---|---|
| `FINNHUB_API_KEY` | (Finnhub에서 복사한 실제 키) |
| `DISABLE_BOARD` | `true` |

두 개 추가한 뒤 **Deploy** 버튼 클릭.

---

## STEP 5 — 배포 확인

3~5분 기다리면 초록색 체크 + 미리보기 화면이 떠요. `Visit` 버튼을 클릭하면 예를 들어:

```
https://us-stock-xxxx.vercel.app
```

이런 주소로 사이트가 열려요. 이게 **인터넷에 공개된 주소**예요. 친구에게 공유해도 바로 보여요.

실시간 시세 테스트는 주소 뒤에 `/api/live/quote?symbol=AAPL` 붙이면 돼요:

```
https://us-stock-xxxx.vercel.app/api/live/quote?symbol=AAPL
```

---

## STEP 6 — 업데이트하는 방법

사이트를 수정하거나 Python 파이프라인을 돌려서 데이터를 새로 만들었다면:

```bash
# (파이프라인 돌린 뒤) 프론트엔드 데이터 동기화
bash scripts/sync_frontend_data.sh

# GitHub에 반영
git add .
git commit -m "update data"
git push
```

푸시하면 **Vercel이 자동으로 다시 배포**합니다. 1~2분 후 사이트에 반영돼요.

---

## 참고: 요금

- **Vercel**: Hobby 플랜 무료. 개인 사용은 전혀 문제없어요.
- **Finnhub**: Free 플랜 무료. 분당 60회 호출 제한. 개인 사용엔 충분해요.
- **도메인**: `*.vercel.app`은 무료. 나중에 `yoursite.com` 같은 커스텀 도메인을 연결하려면 도메인 구매 후 Vercel 프로젝트 설정 → Domains에 추가하면 돼요.

## 문제 해결

**빌드 실패 시**: Vercel 대시보드에서 빌드 로그를 확인하세요. 주로 Root Directory를 `frontend`로 안 지정했거나, 환경변수를 안 넣어서 생기는 문제예요.

**시세가 안 보일 때**: `FINNHUB_API_KEY`가 올바르게 설정됐는지 Vercel Settings → Environment Variables에서 확인하고, 변경했으면 재배포(Deployments 탭에서 Redeploy)하세요.

**게시판이 안 열림**: 정상이에요. `DISABLE_BOARD=true`로 설정돼 있어서 자동으로 막혀 있어요.
