# DB — Supabase에 적용할 SQL

DB · 인증 · 사진 저장은 **Supabase 클라우드(무료 플랜)** 를 쓴다. 로컬 Supabase(Docker)는 쓰지 않는다.

- 프로젝트: `outfit-mvp` (ref `ywbkawfbretjinaiswwy`), 지역 서울 `ap-northeast-2`
- 설계 근거: `docs/2_TECH_SPEC.md` 6절

## 1. 마이그레이션 파일 (번호 순서대로 적용)

| 파일 | 내용 |
|---|---|
| `migrations/001_tables.sql` | 테이블 `saved_results`, `closet_items`, `ai_usage` + 조회용 인덱스 |
| `migrations/002_rls.sql` | 3개 테이블 RLS 켜기 + "본인만" 정책 (`authenticated`에만). `anon` 권한 회수, 쓰지 않는 update 권한 회수. `ai_usage`는 delete 없음 |
| `migrations/003_storage.sql` | 비공개 버킷 `outfit-images` (5MB, jpeg/png/webp) + 첫 폴더가 `auth.uid()`일 때만 읽기 · 올리기 · 삭제 |
| `migrations/004_quota_function.sql` | `consume_analysis_quota(p_limit int) returns int` — 사용자별 잠금 → 최근 24시간 건수 확인 → 한도 미만이면 1건 기록 후 남은 횟수, 초과면 `-1`. `SECURITY INVOKER`, `search_path` 고정, `authenticated`만 실행 |

## 2. 적용 방법 (Supabase MCP)

Claude Code에서 Supabase MCP의 `apply_migration`으로 **번호 순서대로** 적용한다.

```
apply_migration(project_id="ywbkawfbretjinaiswwy", name="001_tables",          query=<001 파일 내용>)
apply_migration(project_id="ywbkawfbretjinaiswwy", name="002_rls",             query=<002 파일 내용>)
apply_migration(project_id="ywbkawfbretjinaiswwy", name="003_storage",         query=<003 파일 내용>)
apply_migration(project_id="ywbkawfbretjinaiswwy", name="004_quota_function",  query=<004 파일 내용>)
```

MCP를 쓸 수 없으면 대시보드 **SQL Editor**에 파일 내용을 같은 순서로 붙여 넣고 실행한다.

- 적용 기록 확인: MCP `list_migrations`
- 새 변경은 기존 파일을 고치지 말고 **새 번호 파일**(`005_...sql`)로 추가한다.
- 새 테이블 · 버킷을 만들면 **같은 마이그레이션에서 RLS와 정책도 함께** 만든다.

## 3. 적용 후 확인

1. MCP `list_tables(schemas=["public"])` → 3개 테이블 모두 `rls_enabled: true`
2. MCP `get_advisors(type="security")` → 경고 0건
3. (선택) `select * from storage.buckets` → `outfit-images`, `public = false`

## 4. Auth 설정 (MCP로 바꿀 수 없음 → 대시보드)

Supabase 대시보드 → 프로젝트 `outfit-mvp`에서:

| 설정 | 경로 | 값 |
|---|---|---|
| 이메일 확인 | Authentication → Sign In / Providers → Email → **Confirm email** | 끔 (MVP. 운영 전 켜기) |
| 비밀번호 최소 길이 | 같은 화면 → **Minimum password length** | 8 |
| 비밀번호 구성 | 같은 화면 → **Password requirements** | Lowercase, uppercase letters and digits |
| Site URL | Authentication → URL Configuration → **Site URL** | `http://localhost:5173` (배포 후 Render 주소로 변경) |
| Redirect URLs | 같은 화면 → **Redirect URLs** | `http://localhost:5173/**` (배포 후 Render 주소 추가, localhost 제거) |

## 5. 보안 원칙

- **service_role 키는 쓰지 않는다.** 백엔드도 사용자 토큰 + 공개 키로 접근 → RLS 항상 적용.
- 프론트에는 Supabase URL과 공개 키만 둔다.
- 비밀 값은 이 폴더 어디에도 적지 않는다.
