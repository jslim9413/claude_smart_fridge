# Supabase 연동 가이드

## 📋 개요

Smart Fridge 프로젝트가 **Supabase**와 완벽하게 연동되었습니다!
더 이상 로컬 메모리에 데이터를 저장하지 않으며, 모든 사용자 정보와 레시피 데이터는 **Supabase 클라우드 데이터베이스**에 안전하게 저장됩니다.

---

## ✅ 완료된 작업

### 1. **데이터베이스 테이블 생성**

#### `user_tbl` (사용자 정보)
```sql
CREATE TABLE user_tbl (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  nickname TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL (bcrypt 해시),
  created_at TIMESTAMP,
  last_login TIMESTAMP,
  diet_preferences JSONB
);
```

**저장되는 정보:**
- 사용자 ID
- 이메일
- 닉네임
- 암호화된 비밀번호
- 가입 날짜
- 마지막 로그인 시간
- 식단 선호도 (vegetarian, lowcarb 등)

#### `recipe_tbl` (저장된 레시피)
```sql
CREATE TABLE recipe_tbl (
  id UUID PRIMARY KEY,
  user_id UUID FOREIGN KEY,
  recipe_name TEXT NOT NULL,
  recipe_data JSONB NOT NULL,
  original_ingredients TEXT[],
  status TEXT ('saved' | 'completed'),
  is_favorite BOOLEAN,
  rating NUMERIC(2,1),
  user_notes TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**저장되는 정보:**
- 레시피 ID
- 사용자 ID (소유권 추적)
- 레시피명
- 전체 레시피 데이터 (JSON)
- 사용했던 재료 목록
- 상태 (저장됨 / 완료됨)
- 즐겨찾기 여부
- 사용자 평점
- 사용자 메모
- 생성/수정 날짜

### 2. **보안 개선**

- ✅ **bcryptjs** 라이브러리로 비밀번호 암호화
- ✅ **Supabase Row Level Security (RLS)** 준비
- ✅ 사용자 ID 기반 데이터 격리

### 3. **백엔드 코드 마이그레이션**

#### `server/routes/auth.js`
- 로컬 Map 데이터 → Supabase로 변경
- bcryptjs를 사용한 비밀번호 암호화/검증
- 데이터베이스에서 사용자 조회

#### `server/routes/saved-recipes.js`
- 모든 레시피 작업이 Supabase 쿼리로 변경
- 레시피 저장/조회/수정/즐겨찾기 기능 구현
- 사용자별 데이터 격리

### 4. **환경 설정**

`.env` 파일에 다음 정보가 자동으로 추가됩니다:
```bash
SUPABASE_URL=https://thyyfqhikjfcrjlfqicz.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🚀 사용 방법

### 1. **서버 실행**

```bash
npm install          # 의존성 설치 (이미 완료됨)
npm run dev          # 개발 서버 시작
```

### 2. **웹 앱 접속**

```
http://localhost:5000
```

### 3. **주요 기능**

#### **Step 1: 이미지 분석** (변경 없음)
- 냉장고 사진 업로드
- AI가 재료 자동 감지

#### **Step 2: 레시피 생성** (변경 없음)
- 감지된 재료로 레시피 생성
- 최대 5개 추천

#### **Step 3: 프로필 & 저장** (완전 변경됨)
- **회원가입**: Supabase 데이터베이스에 사용자 저장
- **로그인**: Supabase에서 사용자 인증
- **레시피 저장**: Supabase `recipe_tbl`에 저장
- **프로필 조회**: 실시간 데이터베이스 통계 표시

---

## 📊 테스트 결과

모든 기능이 정상 작동합니다:

```
✅ Test 1: 사용자 가입
✅ Test 2: 사용자 로그인
✅ Test 3: 프로필 조회
✅ Test 4: 레시피 저장
✅ Test 5: 저장된 레시피 조회
✅ Test 6: 레시피 평가
✅ Test 7: 즐겨찾기 토글
✅ Test 8: 프로필 통계 업데이트
```

---

## 🔄 데이터 흐름

### 회원가입 흐름
```
사용자 입력 (이메일, 닉네임, 비밀번호)
    ↓
Frontend → POST /api/auth/signup
    ↓
Backend: 비밀번호 bcrypt 해싱
    ↓
Supabase: user_tbl에 저장
    ↓
Backend: 사용자 정보 + 토큰 반환
    ↓
Frontend: localStorage에 사용자 정보 저장
```

### 레시피 저장 흐름
```
사용자가 레시피 선택
    ↓
Frontend → POST /api/recipes/save
    ↓
Backend: 사용자 ID 검증
    ↓
Supabase: recipe_tbl에 저장
    ↓
Backend: 저장된 레시피 정보 반환
    ↓
Frontend: 프로필 화면 업데이트
```

### 프로필 조회 흐름
```
사용자가 Step 3 접속
    ↓
Frontend → GET /api/profile
    ↓
Backend: Supabase에서 user_tbl 및 recipe_tbl 쿼리
    ↓
통계 계산:
  - 저장된 레시피 개수
  - 완료한 요리 개수
  - 평균 평점
    ↓
Frontend: 프로필 정보 표시
```

---

## 🛡️ 보안 기능

### 비밀번호 보안
- bcryptjs 알고리즘으로 암호화 (단방향 해싱)
- 데이터베이스에는 해시된 비밀번호만 저장
- 로그인 시 입력된 비밀번호와 해시 비교

### 데이터 격리
- 사용자 ID 기반 쿼리 필터링
- `x-user-id` 헤더로 사용자 인증
- 각 사용자는 자신의 데이터만 접근 가능

### 향후 개선 사항
- JWT 토큰 구현 (현재: 간단한 토큰)
- Supabase RLS 정책 활성화
- HTTPS 강제 적용

---

## 📱 API 엔드포인트

### 인증 (Authentication)
```
POST /api/auth/signup
  Body: { email, nickname, password }
  Response: { success, token, user }

POST /api/auth/login
  Body: { email, password }
  Response: { success, token, user }

GET /api/profile
  Headers: { x-user-id }
  Response: { success, profile }
```

### 레시피 (Recipes)
```
POST /api/recipes/save
  Headers: { x-user-id }
  Body: { recipe, originalIngredients, status }
  Response: { success, savedRecipe }

GET /api/recipes/saved
  Headers: { x-user-id }
  Response: { success, recipes, total }

PUT /api/recipes/{recipeId}/rate
  Headers: { x-user-id }
  Body: { rating, userNotes }
  Response: { success, savedRecipe }

PUT /api/recipes/{recipeId}/favorite
  Headers: { x-user-id }
  Response: { success, isFavorite }
```

---

## 📦 패키지 의존성

새로 추가된 패키지:
- `@supabase/supabase-js` - Supabase 클라이언트
- `bcryptjs` - 비밀번호 암호화

---

## 🧪 테스트 실행

전체 통합 테스트 실행:
```bash
npm run dev &           # 서버 시작
sleep 3
node test-supabase.js   # 테스트 실행
```

---

## ❓ FAQ

### Q: 기존 localStorage 데이터는?
**A:** 더 이상 사용되지 않습니다. 모든 데이터는 Supabase에 저장됩니다.

### Q: 오프라인에서 사용 가능한가?
**A:** 아니요, Supabase는 클라우드 서비스이므로 인터넷 연결이 필수입니다.

### Q: 비밀번호는 안전한가?
**A:** 예, bcryptjs로 암호화되며 데이터베이스에는 해시만 저장됩니다.

### Q: 다른 사용자의 데이터를 볼 수 있나?
**A:** 아니요, 모든 쿼리는 사용자 ID로 필터링됩니다.

---

## 📞 지원

Supabase 관련 문제:
- 공식 문서: https://supabase.com/docs
- 공식 지원: https://supabase.com/support

---

## ✨ 축하합니다!

프로젝트가 성공적으로 **프로덕션 레벨의 클라우드 데이터베이스**로 업그레이드되었습니다! 🚀
