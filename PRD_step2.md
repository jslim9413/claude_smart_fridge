# PRD Step 2: AI 기반 레시피 생성

## 1. 개요

Step 1에서 인식된 재료 목록을 기반으로 NVIDIA Llama-3.3 Nemotron 모델을 사용하여 맞춤형 레시피를 생성합니다. 사용자는 자신의 재료로 만들 수 있는 여러 레시피를 추천받고, 상세 조리법을 확인할 수 있습니다.

**완료 조건**: 레시피 생성 완료 및 사용자 선택

---

## 2. 목표

- NVIDIA LLM을 사용하여 창의적이고 실용적인 레시피 생성
- 여러 개의 레시피 옵션 제공 (3~5개)
- 각 레시피의 상세 정보 제공 (조리시간, 난이도, 영양정보)
- 사용자가 관심 있는 레시피를 선택 가능
- Step 3 (프로필 저장)으로 원활한 이동

---

## 3. 기능 요구사항

### 3.1 레시피 생성 요청
- **입력**: Step 1에서 선택된 재료 리스트
- **추가 옵션** (선택사항):
  - 요리 시간 (15분, 30분, 60분, 120분 이상)
  - 난이도 (초급, 중급, 고급)
  - 식단 타입 (모든 음식, 채식, 저탄고지 등)

### 3.2 레시피 목록 표시
- **레시피 카드** (각 5개까지):
  ```
  ┌─────────────────────────────────┐
  │ 📌 계란 달걀말이                 │
  ├─────────────────────────────────┤
  │ 조리시간: 15분 | 난이도: ⭐⭐  │
  │ 칼로리: 250kcal | 인분: 2인분  │
  │                                 │
  │ 설명: 계란을 풀어서 달걀로...   │
  │                                 │
  │ [선택 및 상세보기]              │
  └─────────────────────────────────┘
  ```

- **정렬 옵션**:
  - 조리시간 (빠른 순)
  - 난이도 (낮은 순)
  - 추천 순 (AI 점수)

### 3.3 레시피 상세 정보
사용자가 "상세보기" 클릭 시:

```
┌──────────────────────────────────────┐
│ 🥘 계란 달걀말이 (상세)              │
├──────────────────────────────────────┤
│                                      │
│ 📊 기본 정보                         │
│  • 조리시간: 15분                    │
│  • 난이도: 초급 ⭐⭐               │
│  • 인분: 2인분                       │
│  • 칼로리: 250kcal                   │
│                                      │
│ 🥘 재료                              │
│  • 계란 3개                          │
│  • 우유 2큰술                        │
│  • 당근 (선택)                       │
│  • 소금, 후춧가루 약간              │
│                                      │
│ 👨‍🍳 조리방법                         │
│  1. 계란을 그릇에 깬다              │
│  2. 우유와 소금을 넣고 섞는다       │
│  3. 달군 팬에 버터를 두르고...      │
│  4. ...                              │
│                                      │
│ 💡 팁                               │
│  • 약한 불에서 천천히 조리하세요   │
│  • 당근은 미리 잘게 썬 후...        │
│                                      │
│ [❤️ 저장하기] [공유] [← 뒤로]     │
└──────────────────────────────────────┘
```

### 3.4 AI 프롬프트
```
사용자의 재료: [당근, 양파, 계란, 우유, 치즈, ...]

프롬프트:
"다음 재료로 만들 수 있는 대표 레시피 5개를 JSON 형식으로 추천해줘.
각 레시피는 다음 정보를 포함해야 해:
- name (레시피명)
- cookingTime (분 단위)
- difficulty (1~5: 난이도)
- servings (인분)
- calories (1인분 칼로리)
- description (한 줄 설명)
- ingredients (필요한 재료 리스트)
- instructions (단계별 조리법)
- tips (조리 팁)

형식:
{
  \"recipes\": [
    {
      \"name\": \"계란 달걀말이\",
      \"cookingTime\": 15,
      ...
    },
    ...
  ]
}

지시사항:
- 실제로 만들 수 있는 현실적인 레시피만 추천
- 없는 재료는 최소 3가지 이상 추가해야 함
- 건강하고 맛있는 요리 추천
"
```

---

## 4. 기술 스택

| 항목 | 기술 |
|------|------|
| **LLM** | NVIDIA Llama-3.3-Nemotron-Super (49B) |
| **API** | OpenRouter |
| **파싱** | JSON.parse() |
| **캐싱** | 메모리 (선택사항) |
| **상태 관리** | React Context 또는 Redux |

---

## 5. API 명세

### 5.1 레시피 생성 엔드포인트

**요청:**
```javascript
POST /api/generate-recipes
Content-Type: application/json

{
  "ingredients": ["당근", "양파", "계란", "우유", "치즈"],
  "cookingTimeLimit": 30,      // 분 (선택)
  "difficultyLevel": "easy",   // easy, medium, hard (선택)
  "dietType": "all"            // all, vegetarian, lowcarb (선택)
}
```

**응답 (성공):**
```json
{
  "success": true,
  "recipes": [
    {
      "id": "recipe_001",
      "name": "계란 달걀말이",
      "cookingTime": 15,
      "difficulty": 2,
      "servings": 2,
      "calories": 250,
      "description": "계란을 풀어서 부드럽게 말아낸 한식 가정식",
      "ingredients": [
        { "name": "계란", "amount": "3개", "optional": false },
        { "name": "우유", "amount": "2큰술", "optional": false },
        { "name": "당근", "amount": "1/4개", "optional": true }
      ],
      "instructions": [
        "계란을 그릇에 깬다",
        "우유와 소금을 넣고 섞는다",
        "...",
      ],
      "tips": [
        "약한 불에서 천천히 조리하세요",
        "당근은 미리 잘게 썬 후..."
      ]
    },
    {
      "id": "recipe_002",
      "name": "계란 스크램블",
      "cookingTime": 10,
      "difficulty": 1,
      ...
    }
  ],
  "rawResponse": "AI 모델의 전체 응답"
}
```

**응답 (실패):**
```json
{
  "success": false,
  "error": "레시피 생성에 실패했습니다",
  "message": "API rate limit exceeded"
}
```

### 5.2 백엔드 구현

**파일**: `server/routes/recipes.js`

```javascript
const generateRecipes = async (req, res) => {
  const { ingredients, cookingTimeLimit, difficultyLevel, dietType } = req.body;
  
  try {
    const prompt = buildRecipePrompt(
      ingredients,
      cookingTimeLimit,
      difficultyLevel,
      dietType
    );
    
    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.openrouter.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'nvidia/llama-3.3-nemotron-super-49b-v1.5',
          messages: [{
            role: 'user',
            content: prompt
          }],
          max_tokens: 2000,
          temperature: 0.7
        })
      }
    );
    
    const data = await response.json();
    const recipesData = parseRecipesJSON(data.choices[0].message.content);
    
    res.json({ success: true, recipes: recipesData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const parseRecipesJSON = (text) => {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch[0]).recipes;
  } catch (e) {
    throw new Error('Failed to parse recipe JSON');
  }
};
```

---

## 6. 데이터 모델

### 6.1 레시피 데이터 구조
```typescript
interface Recipe {
  id: string;
  name: string;
  cookingTime: number;        // 분
  difficulty: number;          // 1~5
  servings: number;
  calories: number;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  tips: string[];
}

interface Ingredient {
  name: string;
  amount: string;
  optional: boolean;
}

interface Step2State {
  ingredients: string[];
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    cookingTimeLimit?: number;
    difficultyLevel?: string;
    dietType?: string;
  };
}
```

---

## 7. UI/UX 요구사항

### 7.1 필터 인터페이스
```
🔍 레시피 필터:
  ⏱️ 조리시간: [15분] [30분] [60분] [모두보기]
  ⭐ 난이도: [초급] [중급] [고급] [모두보기]
  🥗 식단: [모든음식] [채식] [저탄고지] [모두보기]
```

### 7.2 반응형 설계
- 모바일: 레시피 카드 1열
- 태블릿: 레시피 카드 2열
- 데스크톱: 레시피 카드 3열

### 7.3 애니메이션
- 레시피 카드 로딩: 스켈레톤 스크린
- 상세정보 오픈: 부드러운 모달 전환

---

## 8. 에러 처리

| 에러 | 메시지 | 대응 |
|------|--------|------|
| API 오류 | "레시피를 생성하지 못했습니다" | 재시도 버튼 제공 |
| 타임아웃 | "요청이 너무 오래 걸렸습니다" | 5초 후 자동 재시도 |
| 파싱 오류 | "응답 형식이 올바르지 않습니다" | 기본 레시피 제공 |
| 빈 응답 | "추천할 레시피가 없습니다" | 재료 추가 후 재시도 유도 |

---

## 9. 성능 요구사항

- API 응답 시간: < 10초
- 레시피 파싱 시간: < 1초
- UI 렌더링: < 500ms
- 레시피 검색/필터: < 100ms

---

## 10. 테스트 시나리오

### 10.1 정상 흐름
```
1. 사용자가 재료 입력: [계란, 우유, 치즈]
2. "레시피 생성" 버튼 클릭
3. 로딩 표시 (3~8초)
4. 5개 레시피 카드 표시
5. 사용자가 레시피 선택
6. 상세 정보 모달 표시
```

### 10.2 에러 흐름
```
1. API 429 오류 → "잠시 후 다시 시도"
2. JSON 파싱 실패 → "기본 레시피" 제공
3. 빈 재료 입력 → "최소 1개 이상 필요" 경고
```

---

## 11. 향후 확장

- 사용자 선호도 학습 (즐겨찾기 기반)
- 영양가 상세 분석 (단백질, 탄수화물 등)
- 레시피 공유 (SNS, 카톡)
- 음성 지시 (조리 중 핸즈프리)
- 영상 튜토리얼 (YouTube 연동)
