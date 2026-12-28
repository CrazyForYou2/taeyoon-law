# 법률사무소 태윤 (TAEYOON LAW) Next.js 버전

가상의 법률사무소를 주제로 만든 포트폴리오입니다. 인물, 사례, 주소, 연락처는 모두 가상 데이터이며 구성원 사진은 AI로 만든 이미지입니다.

Next.js 15, TypeScript, Tailwind CSS 3, Prisma, PostgreSQL(Neon 또는 Supabase), next-intl, Auth.js 를 사용합니다.

## 실행

Node.js 20 이상이 필요합니다.

```bash
cp .env.example .env       # DATABASE_URL, DIRECT_URL, AUTH_SECRET 입력
npm install
npm run db:generate
npm run db:push
npm run db:seed            # 관리자 임시 비밀번호가 여기 한 번 표시됩니다
npm run dev                # http://localhost:3000
```

- 이전 압축본으로 이미 시드를 넣었다면 구성원 주소가 달라져 데이터가 겹칩니다. 지워도 되는 개발용 DB 라면 `npm run db:reset` 으로 전부 지우고 다시 넣으세요. **이 명령은 DB 의 모든 데이터를 지웁니다.**
- 관리자 화면은 `/admin` 입니다. 이미 있는 관리자 계정의 비밀번호는 시드가 바꾸지 않습니다.
- `npm run db:seed` 를 다시 실행해도 이미 있는 항목은 바뀌지 않습니다. 관리자 화면에서 지운 처음 데이터는 다시 생깁니다.

## 관리자 화면

| 주소 | 하는 일 |
| --- | --- |
| `/admin` | 상담 상태, 담당자, 메모. 구독자 목록과 CSV 내보내기 |
| `/admin/practices` | 전문분야 추가, 수정, 삭제. 공개한 분야는 메뉴와 메인 화면에 바로 나옵니다 |
| `/admin/professionals` | 구성원과 담당 분야 |
| `/admin/insights` | 소식, 관련 분야와 담당 구성원, 발행과 초안 |
| `/admin/careers` | 채용 공고와 마감일 |

- 영문이 비어 있으면 목록과 편집 화면에 경고가 나오고, 영문 페이지에는 국문이 대신 나옵니다.
- `SUPER_ADMIN` 은 모든 일을, `EDITOR` 는 콘텐츠 편집만 할 수 있습니다. 상담과 구독자 정보, 삭제는 `SUPER_ADMIN` 만 다룹니다. 계정과 역할은 `npm run db:studio` 의 `AdminUser` 에서 바꿉니다.
- 사진은 업로드 기능이 없습니다. `public` 폴더에 넣고 주소를 적거나 https 주소를 적으세요.

## 구조

| 위치 | 내용 |
| --- | --- |
| `prisma/schema.prisma` | DB 스키마 (Step 1 과 같음) |
| `prisma/data/content.json` | 시드 데이터 |
| `src/lib/queries.ts` | 화면에 필요한 DB 조회 |
| `src/app/[locale]/` | 공개 페이지 (국문 `/ko`, 영문 `/en`) |
| `src/app/admin/` | 관리자 로그인, 접수 현황, 콘텐츠 편집 |
| `src/lib/cms.ts` | 편집 화면의 항목 정의 |
| `src/app/api/` | 상담 접수, 소식지 구독과 해지, 검색 |
| `src/views/`, `src/components/` | 화면 |

## 공개하기 전에

- `AUTH_SECRET` 을 `openssl rand -base64 32` 로 만들어 넣고, `NEXT_PUBLIC_SITE_URL` 을 실제 주소로 바꾸세요.
- 요청 횟수 제한은 상담(접속 주소당 10분 10건, 이메일당 1시간 5건), 구독(10분 10건), 로그인(15분에 5번 실패)에 걸려 있습니다. 이메일당 제한 외에는 서버 메모리에 세므로, 서버가 여러 대인 호스팅에서는 방화벽의 제한 기능을 함께 쓰세요.
- 소식지 메일 발송 기능은 없습니다. 구독자 저장과 해지 링크까지만 구현되어 있습니다.

## 사진 출처

배경 사진은 위키미디어 공용의 CC0 사진을 네이비 톤으로 보정했습니다.

| 파일 | 원본 | 작가 |
| --- | --- | --- |
| `practices/fair-trade.jpg` | [Gray skyscraper facade](https://commons.wikimedia.org/wiki/File:Gray_skyscraper_facade_(Unsplash).jpg) | Mike Wilson |
| `practices/corporate.jpg` | [Tiled skyscraper facade](https://commons.wikimedia.org/wiki/File:Tiled_skyscraper_facade_(Unsplash).jpg) | jesse orrico |
| `practices/litigation.jpg` | [Spiral staircase](https://commons.wikimedia.org/wiki/File:Spiral_staircase_(Unsplash).jpg) | chuttersnap |
| `practices/public-procurement.jpg` | [Steel Bridge Below](https://commons.wikimedia.org/wiki/File:Steel_Bridge_Below_(Unsplash).jpg) | valor kopeny |
| `hero/seoul-night.jpg` | [Seoul Skyline Night 2018](https://commons.wikimedia.org/wiki/File:Seoul_Skyline_Night_2018.jpg) | mauveine.kim |
| `about/pillar.jpg` | [Greek architecture pillar](https://commons.wikimedia.org/wiki/File:Greek_architecture_pillar_(Unsplash).jpg) | Dogancan Ozturan |
| `about/meeting.jpg` | [Chairs in a meeting room](https://commons.wikimedia.org/wiki/File:Chairs_in_a_meeting_room_(Unsplash).jpg) | Breather |
| `about/corridor.jpg` | [Hallway of marble arches](https://commons.wikimedia.org/wiki/File:Hallway_of_marble_arches_(Unsplash).jpg) | Alex Holyoake |
| `about/writing.jpg` | [Writing with a fountain pen](https://commons.wikimedia.org/wiki/File:Writing_with_a_fountain_pen_(Unsplash).jpg) | Aaron Burden |
