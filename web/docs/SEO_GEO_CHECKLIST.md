# SEO · GEO 체크리스트 (코드로 구현 가능한 항목)

> 범위: GA·구글 서치콘솔·네이버 서치어드바이저 **등록/제출 작업은 제외**하고, 저장소 코드로 구현 가능한 것만.
> 상태: ✅ 적용 완료 · 🟡 일부/조건부 · ⛔ 코드로 불가(사유 기재)
> 검증: 각 항목은 빌드 산출물(`web/out`)을 스크립트로 전수 검사해 확인한다 (`web/scripts/seo-audit.py`).

## A. 크롤링 · 인덱싱
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| A1 | robots.txt | ✅ | 운영 빌드: 전체 허용 + sitemap 위치. 개발 빌드: 전체 차단(유지) |
| A2 | AI·검색 크롤러 명시 허용 | ✅ | Googlebot·Bingbot·Yeti(네이버)·Daumoa(다음)·GPTBot·OAI-SearchBot·ChatGPT-User·ClaudeBot·Claude-SearchBot·Claude-User·PerplexityBot·Perplexity-User·Google-Extended·Applebot·Applebot-Extended·Meta-ExternalAgent·CCBot 등 |
| A3 | sitemap.xml lastmod | ✅ | 빌드 시각 일괄 → **페이지별 실제 수정일(git 기준)** |
| A4 | 이미지 사이트맵 | ✅ | 페이지별 대표 이미지(`image:image`) 포함 |
| A5 | canonical | ✅ | 전 페이지 절대 URL·끝 슬래시 통일 (기존 적용, 전수 검증) |
| A6 | 언어 alternate | ✅ | `hreflang="ko-KR"` + `x-default` |
| A7 | 개발 서버 noindex | ✅ | `SITE_INDEXABLE` 미설정 빌드는 noindex·robots 차단 유지 |
| A8 | 404 페이지 noindex | ✅ | 404는 색인 제외 |
| A10 | .txt 응답 charset | ⛔ | nginx 에 `charset utf-8;` 필요 (llms.txt 를 브라우저로 직접 열 때 한글 깨짐 방지) — 서버 설정 영역 |
| A9 | 구 사이트 URL 301 | ⛔ | 기존 mrdevello.com 경로 목록이 필요. 서버(nginx) 설정 영역 → 목록 주시면 리다이렉트 페이지로 대응 가능 |

## B. 메타 태그
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| B1 | title 고유·길이 | ✅ | 전 페이지 고유, 13~42자 (전수 검사) |
| B2 | description 고유·길이 | ✅ | 짧은 페이지(56~70자) 보강 → 80자 이상 |
| B3 | Open Graph | ✅ | og:title/description/url/image/locale/site_name (카카오톡·네이버 공유 미리보기) |
| B4 | 페이지별 OG 이미지 | ✅ | 공통 1장 → 포트폴리오는 각 프로젝트 대표 이미지 |
| B5 | og:type | ✅ | 포트폴리오 상세 = article |
| B6 | Twitter 카드 | ✅ | summary_large_image (기존) |
| B7 | color-scheme | ✅ | `only light` — 삼성 인터넷·크롬 강제 다크모드로 색이 뒤집히는 것 방지 |
| B8 | 중복 font preload 제거 | ✅ | 같은 폰트 preload 2번 → 1번 |

## C. 구조화 데이터 (JSON-LD)
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| C1 | Organization(ProfessionalService) | ✅ | 회사명·별칭·로고·연락처·주소·대표·사업자번호·SNS (기존) + contactPoint 추가 |
| C2 | WebSite | ✅ | 기존 |
| C3 | WebPage 전 페이지 | ✅ | 누락 페이지(TEAM·CHECK·BOOSTER 등) 보강, isPartOf·breadcrumb 연결 |
| C4 | BreadcrumbList 전 페이지 | ✅ | 홈 제외 전 페이지 |
| C5 | FAQPage | ✅ | SERVICE 5종의 화면 FAQ를 **빌드 시 본문에서 자동 추출** (화면과 항상 일치) |
| C6 | Service | ✅ | SERVICE 5종 (기존 + provider·areaServed 보강) |
| C7 | Person (대표) | ✅ | 대표이야기 페이지 |
| C8 | CreativeWork (포트폴리오) | ✅ | 기존 |
| C9 | ItemList (포트폴리오 목록·서비스 목록) | ✅ | 목록 페이지에 항목 순서 명시 |
| C10 | JSON-LD 문법 검증 | ✅ | 전 페이지 파싱 검사 |

## D. 콘텐츠 · 시맨틱 HTML
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| D1 | h1 1개 | ✅ | 전 페이지 1개 (검증) |
| D2 | 제목 계층 건너뜀 없음 | ✅ | h2→h4 같은 건너뜀 0건 (검증) |
| D3 | 이미지 alt | ✅ | 전 이미지 alt 존재 (장식 이미지는 빈 alt) |
| D4 | 이미지 width/height | ✅ | 누락분에 실제 픽셀 크기 기입 → 레이아웃 밀림(CLS) 감소 |
| D5 | 이미지 지연 로딩 | ✅ | 첫 화면 밖 이미지 `loading="lazy"` + `decoding="async"` |
| D6 | 본문 바로가기 링크 | ✅ | 없는 페이지 보강 (접근성) |
| D7 | 외부 링크 rel | ✅ | `target=_blank` 링크에 `noopener` |
| D8 | lang="ko" | ✅ | 기존 |
| D9 | JS 없이 본문 노출 | ✅ | 정적 HTML에 전체 본문 포함 (기존 구조, 검증) |

## E. GEO (AI 검색 · 답변 엔진 최적화)
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| E1 | /llms.txt | ✅ | 회사 소개·서비스 5종·주요 페이지·연락처를 AI가 읽기 쉬운 마크다운으로 |
| E2 | /llms-full.txt | ✅ | 전 페이지 본문을 마크다운으로 묶은 전문 (빌드 시 자동 생성) |
| E3 | AI 크롤러 허용 | ✅ | A2 |
| E4 | 엔티티 정보 일관성 | ✅ | 회사명·별칭·대표·주소·연락처를 schema·llms.txt·푸터에서 동일하게 |
| E5 | 질문-답변 구조 | ✅ | FAQ 화면 + FAQPage schema (C5) |
| E6 | 페이지별 마크다운 링크 | ✅ | `<link rel="alternate" type="text/markdown">` → llms-full.txt |

## F. 성능 (Core Web Vitals — 검색 순위 요소)
| # | 항목 | 상태 | 내용 |
|---|---|---|---|
| F1 | 불필요한 Next.js 런타임 제거 | ✅ | 정적 페이지인데 React 런타임(약 470KB)과 본문 중복 데이터(RSC, HTML의 약 55%)가 실려 있었음 → 빌드 후 제거 |
| F2 | 폰트 preload | ✅ | B8 |
| F3 | LCP 이미지 우선순위 | ✅ | 첫 화면 대표 이미지 `fetchpriority="high"`, lazy 금지 |
| F4 | CSS 용량 | ✅ | 홈 전용 Tailwind 번들 1.9MB → 278KB (미사용 규칙 제거, 3개 엔진×7개 폭 전체 화면 픽셀 비교 동일) |
| F6 | 폰트 서브셋 | ✅ | Pretendard 2MB → 사이트 사용 글자만 206KB, 없는 글자는 원본이 자동 보충 |
| F7 | 이미지 경량화 | ✅ | PNG→WebP·표시 크기 맞춤 44개, 큰 배너 모바일용 srcset 201개 |
| F8 | 첫 화면 대기 | ✅ | 폰트 대기 최대 2.2초 → 1초, 포트폴리오 목록의 1.5초 숨김 코드 제거 |
| F9 | 페이지 미리받기 | ✅ | 링크에 마우스·터치 시 전 페이지 미리받기 (크롬·엣지·삼성: speculation rules) |
| F5 | 캐시 무효화 | ✅ | 수정된 CSS·JS는 내용 해시로 `?v=` 갱신 |

## 교차검증 기록
- 1차: `scripts/seo-audit.py` 빌드 산출물 전수 검사 (개발·운영 빌드 모두 실패 0)
- 2차: 별도 검토 에이전트가 라이브 사이트 독립 검사 → 지적 6건(iOS 문의 입력창 14px, 포트폴리오 breadcrumb @id 끊김, WebPage 연결 누락, 문의 페이지 회사 엔티티 중복, WHY 설명 78자, llms.txt 홈 링크) 전부 수정, 검사 스크립트에 해당 항목 추가
- 3차: 수정본 배포 후 라이브 HTML 을 내려받아 재검사 → 실패 0

## G. 운영 시 체크 (코드 외)
- 정식 오픈 빌드: `SITE_INDEXABLE=true NEXT_PUBLIC_SITE_URL=https://mrdevello.com ./web/scripts/publish-root.sh`
- 서치콘솔·서치어드바이저에 sitemap 제출 (제외 범위)
