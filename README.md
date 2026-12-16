<p align="center">
  <img src="assets/readme/hero-glass.svg" alt="Juniverse Dev" width="820" />
</p>

<p align="center">
  <a href="https://juniverse-dev.com"><strong>juniverse-dev.com</strong></a>
  &nbsp;·&nbsp;
  <a href="#시작하기">시작하기</a>
  &nbsp;·&nbsp;
  <a href="#아키텍처">아키텍처</a>
  &nbsp;·&nbsp;
  <a href="#품질-게이트">품질 게이트</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-111111?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs&logoColor=white" alt="NestJS 11" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis 7" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose" />
</p>

---

## 개요

개인 기술 블로그이자 프로젝트 포트폴리오입니다. 글을 읽는 **사용자 사이트**, 콘텐츠를 발행하고 운영 지표를 보는 **관리자 사이트**, 둘이 함께 쓰는 **API 서버**를 하나의 pnpm 모노레포에서 관리합니다.

기획, UI/UX, 프론트엔드, 백엔드, 데이터베이스, 인프라까지 직접 설계하고 운영합니다.

세 가지에 무게를 두었습니다.

- **타입이 한 곳에서 흐른다.** API 응답 타입을 `libs/shared-types`에 한 번만 선언하고 세 앱이 그대로 가져다 씁니다.
- **서버와 클라이언트 경계를 설계로 가른다.** 조회는 서버 컴포넌트에서 직접 부르고, 변경은 서버 액션으로만 지나갑니다.
- **고칠 때 깨지면 바로 안다.** 타입체크, lint, 테스트를 명령 하나로 묶어 모든 PR에서 돌립니다.

## 화면

<p align="center">
  <img src="assets/readme/shot-home.png" alt="메인 화면" width="860" />
</p>

<table>
  <tr>
    <td width="50%"><img src="assets/readme/shot-posts.png" alt="포스트 목록" /></td>
    <td width="50%"><img src="assets/readme/shot-project.png" alt="프로젝트 상세" /></td>
  </tr>
  <tr>
    <td align="center">월별로 묶이는 포스트 타임라인</td>
    <td align="center">표지와 탭으로 나뉜 프로젝트 상세</td>
  </tr>
</table>

## 아키텍처

```mermaid
flowchart LR
    U(["사용자"]) --> F["front<br/>Next.js"]
    O(["운영자"]) --> A["admin<br/>Next.js"]
    F --> B["back<br/>NestJS REST API"]
    A --> B
    B --> P[("PostgreSQL<br/>콘텐츠")]
    B --> R[("Redis<br/>조회수·방문 집계")]
```

| 영역 | 역할 | 경로 |
|---|---|---|
| **front** | 사용자용 블로그와 포트폴리오 | `apps/front` |
| **admin** | 콘텐츠 발행, 댓글·메뉴 관리, 대시보드 | `apps/admin` |
| **back** | REST API, 비즈니스 로직, 데이터 처리 | `apps/back` |
| **apis** | 서버 조회 함수와 서버 액션 | `libs/apis` |
| **shared-types** | 세 앱이 공유하는 API 타입 | `libs/shared-types` |
| **components** | 공용 UI 프리미티브와 tiptap 에디터 | `libs/components` |

`libs/apis`는 진입점을 나눠 서버 전용 코드가 클라이언트 번들로 새지 않게 막습니다.

| import | 내용 | 쓰는 곳 |
|---|---|---|
| `from 'apis'` | 타입만 | 어디서든 |
| `from 'apis/server'` | 조회 함수 (`server-only`) | 서버 컴포넌트, 라우트 핸들러 |
| `from 'apis/actions'` | 변경 함수 (`'use server'`) | 서버·클라이언트 컴포넌트 |

`libs/components`도 같은 방식으로 나뉩니다. 프리미티브 하나를 가져올 때 tiptap 에디터 전체가 딸려오지 않습니다.

| import | 내용 |
|---|---|
| `from 'components'` | UI 프리미티브와 `cn` |
| `from 'components/tiptap'` | 노드와 마크 집합 |
| `from 'components/viewer'` | 읽기 전용 본문 뷰어 |
| `from 'components/editor-kit'` | 관리자 에디터 UI |

`package.json`의 `exports`가 나머지 경로를 막습니다. 내부 파일을 직접 import하면 타입체크에서 실패하므로 경계가 관습이 아니라 도구로 지켜집니다.

## 저장소 구조

```
apps/
  front/              사용자 웹 (Next.js App Router)
  admin/              관리자 웹 (Next.js, NextAuth)
  back/               API 서버 (NestJS, TypeORM)
libs/
  apis/               서버 조회 함수와 서버 액션
  shared-types/       API 응답 타입
  components/         공용 UI와 tiptap 에디터
docker/               앱별 Dockerfile
script/               초기 스키마 SQL
.github/workflows/    검증 게이트와 배포
```

## 시작하기

### 필요한 것

- Node.js 24
- pnpm 10.12
- PostgreSQL 16과 Redis 7

`docker-compose.yml`의 `postgres`와 `redis`는 배포 스택용입니다. 같은 네트워크 안의 `back` 컨테이너만 닿으면 되므로 호스트 포트를 열지 않습니다. 로컬 개발용으로는 따로 띄웁니다.

```bash
docker run -d --name juniverse-pg -p 5432:5432 \
  -e POSTGRES_USER=juniverse -e POSTGRES_PASSWORD=juniverse -e POSTGRES_DB=juniverse \
  postgres:16

docker run -d --name juniverse-redis -p 6379:6379 redis:7-alpine
```

스키마는 `script/table.sql`에 있습니다. `apps/back`이 개발 모드에서 TypeORM `synchronize`로 테이블을 만들기도 합니다.

### 설치

```bash
pnpm install
pnpm --filter shared-types --filter apis build
```

`libs/shared-types`와 `libs/apis`는 `dist`를 내보내고 앱들이 그 결과를 가리킵니다. 처음 설치한 뒤에는 한 번 빌드해야 앱 타입체크가 모듈을 찾습니다.

### 환경 변수

앱마다 로컬 환경 파일이 필요합니다. 저장소에는 올라가지 않습니다.

**`apps/back/.env`**

| 용도 | 변수 |
|---|---|
| 데이터베이스 | `DATABASE_HOST`, `DATABASE_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` |
| 캐시와 집계 | `REDIS_ENABLED`, `REDIS_HOST`, `REDIS_PORT` |
| 이미지 업로드 | `AWS_REGION`, `AWS_BUCKET_NAME`, `AWS_BUCKET_DOMAIN`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` |
| 서버와 CORS | `NEST_PORT`, `FRONT_URL`, `ADMIN_URL` |

**`apps/front/.env.local`**

| 용도 | 변수 |
|---|---|
| API 주소 | `NEXT_API_URL`, `NEXT_PUBLIC_API_URL` |
| 댓글 로그인과 작성자 구분 | `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL` |
| 캐시 무효화 수신 | `REVALIDATION_TOKEN` |
| about-me 잔디 | `GITHUB_TOKEN` |

**`apps/admin/.env.local`**

| 용도 | 변수 |
|---|---|
| API 주소 | `NEXT_API_URL`, `NEXT_PUBLIC_API_URL` |
| 관리자 로그인 | `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL` |
| front 캐시 무효화 | `FRONT_URL`, `REVALIDATION_TOKEN` |
| Search Console 색인 요청 | `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` |

> `apps/back`은 `NODE_ENV`가 `production`이 아닐 때 TypeORM `synchronize`를 켭니다. 엔티티 변경이 스키마에 바로 반영되므로 `DATABASE_HOST`는 반드시 로컬 데이터베이스를 가리켜야 합니다.

### 실행

```bash
pnpm dev:back     # API 서버
pnpm dev:front    # 사용자 웹
pnpm dev:admin    # 관리자 웹
```

## 품질 게이트

```bash
pnpm verify
```

여섯 패키지의 타입체크, lint, 테스트를 순서대로 돌립니다. `.github/workflows/verify.yml`이 모든 PR과 `main` push에서 같은 명령을 실행합니다.

| 명령 | 하는 일 |
|---|---|
| `pnpm typecheck` | 패키지마다 `tsc --noEmit` |
| `pnpm lint` | 패키지마다 eslint. 경고 수에 상한을 두어 늘어나면 실패합니다 |
| `pnpm test` | 백엔드는 jest, 프론트와 관리자는 vitest |

lint 상한은 각 `eslint.config.mjs` 주석에 현재 분포와 해제 조건을 적어두었습니다. 지금 고치면 동작이 바뀌는 문제를 규칙을 끄지 않고 묶어두기 위한 장치이며, 수를 늘릴 수는 없고 줄이기만 할 수 있습니다.

## 배포

`docker compose`가 일곱 서비스를 띄웁니다.

| 서비스 | 역할 |
|---|---|
| `postgres`, `redis` | 데이터 저장과 집계 |
| `front`, `admin`, `back` | 애플리케이션 컨테이너 |
| `nginx` | 리버스 프록시와 TLS 종료 |
| `certbot` | 인증서 발급과 갱신 |

`main`에 push하면 `.github/workflows/lightsail-deploy.yml`이 변경된 앱의 이미지만 다시 빌드해 AWS Lightsail 인스턴스에 배포합니다.

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| **프론트엔드** | Next.js 15 (App Router), React 19, TypeScript 5.8, Tailwind CSS 4 |
| **에디터** | tiptap 3, Prism |
| **백엔드** | NestJS 11, TypeORM 0.3, PostgreSQL 16, Redis 7 |
| **인증** | NextAuth, Google OAuth |
| **인프라** | Docker Compose, Nginx, Certbot, AWS Lightsail |
| **모노레포** | pnpm workspace |
| **테스트** | Jest, Vitest, Testing Library |
