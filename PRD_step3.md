# PRD Step 3: 사용자 프로필 및 레시피 저장

## 1. 개요

Step 2에서 생성된 레시피를 사용자 프로필에 저장하고 관리합니다. 사용자는 회원가입/로그인 후 선택한 레시피를 저장하고, 과거 생성된 레시피 이력을 조회하며, 맞춤형 추천을 받을 수 있습니다.

**완료 조건**: 사용자 프로필 생성 및 레시피 저장 완료

---

## 2. 목표

- 사용자 계정 시스템 구축 (회원가입/로그인/프로필)
- 생성된 레시피를 데이터베이스에 영구 저장
- 사용자의 요리 이력 및 즐겨찾기 관리
- 개인화된 레시피 추천 (선호도 기반)
- 사용자 계정 보안 (비밀번호 암호화, JWT 토큰)

---

## 3. 기능 요구사항

### 3.1 회원 관리

#### 3.1.1 회원가입
- **입력 필드**:
  - 이메일 (유효성 검증, 중복 확인)
  - 비밀번호 (8자 이상, 대문자/숫자 포함)
  - 비밀번호 확인
  - 닉네임 (2~20자)
  - 선택사항: 식단 선호도 (채식, 저탄고지 등)

- **검증**:
  ```
  • 이메일 형식: (?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9...@[a-z0-9...]
  • 비밀번호 강도: 최소 8자, 대문자 1개, 숫자 1개 포함
  • 닉네임 중복 확인: DB 쿼리
  ```

- **완료 후**:
  - 확인 이메일 발송 (선택사항)
  - JWT 토큰 생성
  - 사용자 프로필 생성

#### 3.1.2 로그인
- **입력**: 이메일 + 비밀번호
- **검증**:
  - 이메일 존재 확인
  - 비밀번호 맞음 확인 (bcrypt)
  - 계정 활성 상태 확인
- **응답**: JWT 토큰 + 사용자 정보

#### 3.1.3 비밀번호 재설정
- 이메일 주소로 재설정 링크 발송
- 임시 토큰 (15분 유효)
- 새 비밀번호 입력 후 변경

### 3.2 사용자 프로필

```
┌─────────────────────────────────┐
│ 👤 내 프로필                      │
├─────────────────────────────────┤
│                                 │
│ 닉네임: honey_cook              │
│ 이메일: user@example.com        │
│                                 │
│ 🥗 식단 선호도                   │
│  • 채식: 예                      │
│  • 저탄고지: 아니오              │
│  • 글루텐프리: 아니오            │
│                                 │
│ 📊 통계                          │
│  • 생성된 레시피: 12개           │
│  • 저장된 레시피: 8개            │
│  • 요리 도전: 5회               │
│                                 │
│ [프로필 수정] [비밀번호 변경]    │
│ [로그아웃]                      │
└─────────────────────────────────┘
```

### 3.3 레시피 저장 기능

#### 3.3.1 저장 옵션
- **저장 대상**:
  - 내 레시피 (완성된 요리 사진 추가 가능)
  - 즐겨찾기 (하트 클릭)
  - 나중에 시도 (계획 리스트)

- **저장 정보**:
  - 원본 레시피 데이터
  - 저장 날짜
  - 사용자 메모/평가
  - 요리 완성 여부

#### 3.3.2 저장된 레시피 관리
```
┌──────────────────────────────────┐
│ 📚 저장된 레시피                  │
├──────────────────────────────────┤
│                                  │
│ 필터: [모두] [즐겨찾기] [완료함] │
│ 정렬: [최신순] [평가순] [이름순] │
│                                  │
│ 📌 계란 달걀말이                 │
│  저장일: 2025-07-13             │
│  상태: 요리 완료 ✅               │
│  평가: ⭐⭐⭐⭐⭐ (5/5)           │
│  메모: "정말 맛있었어요!"         │
│  [상세보기] [삭제] [공유]        │
│                                  │
│ 📌 스파게티 카르보나라           │
│  저장일: 2025-07-12             │
│  상태: 나중에 시도               │
│  [요리 시작] [삭제]              │
│                                  │
└──────────────────────────────────┘
```

### 3.4 통계 대시보드

```
┌──────────────────────────────────┐
│ 📊 내 요리 활동                   │
├──────────────────────────────────┤
│                                  │
│ 이번 주: 3개 레시피 생성         │
│ 이번 달: 12개 레시피 생성        │
│ 완료한 요리: 5개                 │
│                                  │
│ 📈 선호 재료 (상위 5개)          │
│  1. 계란 (8회)                  │
│  2. 양파 (7회)                  │
│  3. 우유 (6회)                  │
│  4. 당근 (5회)                  │
│  5. 치즈 (5회)                  │
│                                  │
│ 📊 요리 난이도별 분포            │
│  [초급] ██████░░░░ 60%          │
│  [중급] ███░░░░░░░ 30%          │
│  [고급] █░░░░░░░░░ 10%          │
│                                  │
└──────────────────────────────────┘
```

### 3.5 레시피 공유

- **공유 채널**:
  - 카카오톡
  - Instagram 스토리
  - 링크 복사 (비로그인 사용자도 조회 가능)

- **공유 정보**:
  ```
  🍳 [앱 이름] - 오늘의 레시피
  
  요리: 계란 달걀말이
  조리시간: 15분
  난이도: ⭐⭐
  
  👉 이 레시피 보기: [링크]
  ```

---

## 4. 기술 스택

| 항목 | 기술 |
|------|------|
| **백엔드** | Node.js + Express |
| **데이터베이스** | PostgreSQL 또는 MongoDB |
| **인증** | JWT (JSON Web Token) |
| **암호화** | bcrypt (비밀번호), AES-256 (민감정보) |
| **세션** | Redis (선택사항) |
| **이메일** | SendGrid 또는 Gmail SMTP |

---

## 5. 데이터베이스 스키마

### 5.1 사용자 테이블 (Users)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) UNIQUE NOT NULL,
  profile_image_url VARCHAR(500),
  bio TEXT,
  diet_preferences JSON,  -- {"vegetarian": false, "lowcarb": false, ...}
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP
);
```

### 5.2 저장된 레시피 테이블 (SavedRecipes)

```sql
CREATE TABLE saved_recipes (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_data JSON NOT NULL,  -- Step 2에서 생성된 전체 레시피
  original_ingredients STRING[],
  status VARCHAR(20),  -- 'saved', 'completed', 'planned'
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  user_notes TEXT,
  is_favorite BOOLEAN DEFAULT false,
  cooked_image_url VARCHAR(500),  -- 완성된 요리 사진
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 5.3 요리 이력 테이블 (CookingHistory)

```sql
CREATE TABLE cooking_history (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES saved_recipes(id),
  recipe_name VARCHAR(255),
  ingredients_used JSON,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  duration_minutes INTEGER,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5.4 인덱스

```sql
-- 성능 최적화
CREATE INDEX idx_saved_recipes_user_id ON saved_recipes(user_id);
CREATE INDEX idx_saved_recipes_is_favorite ON saved_recipes(is_favorite);
CREATE INDEX idx_cooking_history_user_id ON cooking_history(user_id);
```

---

## 6. API 명세

### 6.1 회원 관리 API

#### 회원가입
```javascript
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "nickname": "honey_cook",
  "dietPreferences": {
    "vegetarian": false,
    "lowcarb": true
  }
}

// 응답
{
  "success": true,
  "user": {
    "id": "user_uuid_123",
    "email": "user@example.com",
    "nickname": "honey_cook"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 로그인
```javascript
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

// 응답
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { /* 사용자 정보 */ }
}
```

### 6.2 레시피 저장 API

#### 레시피 저장
```javascript
POST /api/recipes/save
Authorization: Bearer [token]
Content-Type: application/json

{
  "recipe": { /* Step 2의 레시피 객체 */ },
  "originalIngredients": ["계란", "우유", "치즈"],
  "status": "saved"  // 'saved', 'completed', 'planned'
}

// 응답
{
  "success": true,
  "savedRecipe": {
    "id": "saved_recipe_uuid",
    "userId": "user_uuid",
    "createdAt": "2025-07-13T10:30:00Z"
  }
}
```

#### 저장된 레시피 조회
```javascript
GET /api/recipes/saved?status=completed&sort=rating
Authorization: Bearer [token]

// 응답
{
  "success": true,
  "recipes": [
    {
      "id": "saved_recipe_uuid_1",
      "name": "계란 달걀말이",
      "status": "completed",
      "rating": 5,
      "isFavorite": true,
      "completedAt": "2025-07-13T18:00:00Z"
    }
  ],
  "total": 8,
  "page": 1,
  "pageSize": 10
}
```

#### 레시피 평가
```javascript
PUT /api/recipes/{recipeId}/rate
Authorization: Bearer [token]
Content-Type: application/json

{
  "rating": 5,
  "userNotes": "정말 맛있었어요! 다음에도 만들 거예요."
}

// 응답
{
  "success": true,
  "rating": 5,
  "updatedAt": "2025-07-13T19:30:00Z"
}
```

### 6.3 프로필 API

#### 프로필 조회
```javascript
GET /api/profile
Authorization: Bearer [token]

// 응답
{
  "success": true,
  "profile": {
    "id": "user_uuid",
    "email": "user@example.com",
    "nickname": "honey_cook",
    "dietPreferences": { /* ... */ },
    "stats": {
      "generatedRecipes": 12,
      "savedRecipes": 8,
      "completedRecipes": 5,
      "averageRating": 4.6
    }
  }
}
```

#### 프로필 수정
```javascript
PUT /api/profile
Authorization: Bearer [token]
Content-Type: application/json

{
  "nickname": "honey_cook_v2",
  "bio": "요리를 사랑하는 사람입니다",
  "dietPreferences": { /* 업데이트 */ }
}

// 응답
{
  "success": true,
  "profile": { /* 수정된 프로필 */ }
}
```

---

## 7. 보안 요구사항

### 7.1 인증 & 인가
- JWT 토큰 (유효기간: 7일)
- Refresh Token (유효기간: 30일)
- 비밀번호: bcrypt (salt rounds: 12)

### 7.2 데이터 보호
- HTTPS만 허용
- CORS 설정 (프론트엔드 도메인만)
- Rate Limiting (로그인: 5회/분, API: 100회/분)
- SQL Injection 방지 (prepared statements)

### 7.3 감시 & 로깅
- 로그인 실패 기록
- 비정상 접근 감지
- 중요 작업 감사 로그 (recipe 삭제 등)

---

## 8. 데이터 모델 (TypeScript)

```typescript
interface User {
  id: string;
  email: string;
  nickname: string;
  profileImageUrl?: string;
  bio?: string;
  dietPreferences: DietPreferences;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

interface DietPreferences {
  vegetarian: boolean;
  vegan: boolean;
  lowcarb: boolean;
  glutenfree: boolean;
  dairyFree: boolean;
}

interface SavedRecipe {
  id: string;
  userId: string;
  recipeData: Recipe;  // Step 2의 Recipe
  originalIngredients: string[];
  status: 'saved' | 'completed' | 'planned';
  rating?: number;
  userNotes?: string;
  isFavorite: boolean;
  cookedImageUrl?: string;
  createdAt: Date;
  completedAt?: Date;
}

interface UserStats {
  generatedRecipes: number;
  savedRecipes: number;
  completedRecipes: number;
  averageRating: number;
  topIngredients: Array<{ name: string; count: number }>;
}
```

---

## 9. UI/UX 요구사항

### 9.1 네비게이션
```
┌─────────────────────────────────┐
│ 🍳 Smart Fridge Recipe App      │
├─────────────────────────────────┤
│ [홈] [새 레시피] [저장됨] [프로필] │
└─────────────────────────────────┘
```

### 9.2 모바일 우선 설계
- 탭 내비게이션 (하단)
- 터치 친화적 버튼 (최소 44px)
- 어두운 테마 지원 (iOS 13+, Android 10+)

### 9.3 접근성 (A11y)
- 스크린 리더 지원
- 충분한 색상 대비
- 키보드 네비게이션

---

## 10. 성능 요구사항

| 항목 | 목표 |
|------|------|
| 회원가입 처리 | < 2초 |
| 로그인 처리 | < 1초 |
| 레시피 저장 | < 500ms |
| 프로필 조회 | < 200ms |
| 목록 로딩 (10개) | < 500ms |

---

## 11. 테스트 시나리오

### 11.1 정상 흐름
```
1. 신규 사용자 회원가입
2. 이메일 인증 (선택)
3. Step 1-2 거쳐 레시피 생성
4. "저장하기" 클릭
5. 프로필의 "저장된 레시피" 목록에 표시
6. 요리 완료 후 평가 입력
```

### 11.2 보안 테스트
```
1. 약한 비밀번호 거부
2. 중복 이메일 거부
3. 토큰 만료 후 재로그인 요구
4. 타 사용자 데이터 접근 불가
```

---

## 12. 향후 확장

- 소셜 로그인 (Google, Kakao)
- 소셜 기능 (친구, 팔로우, 공유)
- AI 기반 영양 분석 및 식단 계획
- 마켓플레이스 (레시피 판매)
- 오프라인 모드 (저장된 레시피만 조회)
