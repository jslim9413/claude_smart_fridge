# PRD Step 1: 냉장고 이미지 인식

## 1. 개요

냉장고 사진을 업로드받아 Google Gemma-4 모델을 사용하여 이미지에 포함된 재료를 자동으로 인식하는 기능입니다. 사용자는 냉장고 사진을 찍어 업로드하면, 시스템이 감지된 재료 목록을 반환합니다.

**완료 조건**: 이미지 분석 API 응답 수신 및 재료 추출

---

## 2. 목표

- 사용자가 쉽게 냉장고 사진을 업로드할 수 있는 UI 제공
- OpenRouter API를 통해 이미지 분석 수행
- 감지된 재료를 구조화된 형식으로 반환
- 분석 결과를 임시 상태로 저장 (다음 단계 입력용)

---

## 3. 기능 요구사항

### 3.1 이미지 업로드
- **형식**: JPG, PNG (최대 5MB)
- **인터페이스**: Drag & Drop + 파일 선택
- **반응**: 업로드 즉시 로딩 표시
- **에러 처리**:
  - 파일 크기 초과 → "5MB 이하의 파일을 선택하세요"
  - 지원하지 않는 형식 → "JPG, PNG 형식만 지원합니다"

### 3.2 이미지 분석 (OpenRouter API 호출)
```
모델: google/gemma-4-26b-a4b-it:free
입력: Base64 인코딩된 이미지
프롬프트: "이 냉장고 사진에 보이는 모든 식재료를 리스트 형식으로 나열해줘. 
         각 식재료는 '[식재료명]' 형식으로 작성하고, 한 줄에 하나씩 나열해."
```

### 3.3 재료 추출 및 표시
- **분석 결과 파싱**: AI 응답에서 식재료명 추출
- **UI 표시**: 
  ```
  감지된 재료 (예시):
  - 당근
  - 양파
  - 계란
  - 우유
  - 치즈
  ```
- **편집 기능**: 
  - 재료 추가 버튼
  - 재료 삭제 버튼
  - 재료명 수정 기능

### 3.4 상태 관리
- 현재 선택된 재료 리스트를 클라이언트 상태에 저장
- "다음 단계" 버튼 활성화 (최소 1개 재료 필요)

---

## 4. 기술 스택

| 항목 | 기술 |
|------|------|
| **프론트엔드** | React, TypeScript |
| **상태 관리** | useState/useContext |
| **파일 처리** | FileReader API, base64 인코딩 |
| **HTTP 클라이언트** | fetch API |
| **스타일링** | CSS Modules 또는 TailwindCSS |

---

## 5. API 명세

### 5.1 이미지 분석 엔드포인트

**요청:**
```javascript
POST /api/analyze-image
Content-Type: application/json

{
  "imageBase64": "iVBORw0KGgoAAAANSUhEUgAAAA...",  // Base64 인코딩된 이미지
  "imageName": "fridge.jpg"                          // 파일명 (선택)
}
```

**응답 (성공):**
```json
{
  "success": true,
  "ingredients": [
    "당근",
    "양파",
    "계란",
    "우유",
    "치즈"
  ],
  "rawResponse": "AI 모델의 전체 응답 텍스트"
}
```

**응답 (실패):**
```json
{
  "success": false,
  "error": "이미지 분석에 실패했습니다",
  "message": "429: Too Many Requests"
}
```

### 5.2 백엔드 구현

**파일**: `server/routes/analyze.js`

```javascript
const analyzeImage = async (req, res) => {
  const { imageBase64 } = req.body;
  
  try {
    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.openrouter.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemma-4-26b-a4b-it:free',
          messages: [{
            role: 'user',
            content: [
              {
                type: 'text',
                text: '이 냉장고 사진에 보이는 모든 식재료를 리스트 형식으로 나열해줘...'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${imageBase64}`
                }
              }
            ]
          }],
          max_tokens: 500
        })
      }
    );
    
    const data = await response.json();
    const ingredients = parseIngredients(data.choices[0].message.content);
    
    res.json({ success: true, ingredients });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const parseIngredients = (text) => {
  // "-" 또는 "1." 형식의 재료 추출
  const lines = text.split('\n');
  return lines
    .map(line => line.replace(/^[-*•]\s*/, '').trim())
    .filter(line => line.length > 0 && !line.includes('요약'));
};
```

---

## 6. 데이터 모델

### 6.1 프론트엔드 상태
```typescript
interface Step1State {
  image: File | null;
  imagePreview: string | null;
  ingredients: string[];
  isLoading: boolean;
  error: string | null;
  apiResponse: string | null;
}
```

---

## 7. UI/UX 요구사항

### 7.1 레이아웃
```
┌─────────────────────────────────────────┐
│  Smart Fridge Recipe App                │
├─────────────────────────────────────────┤
│                                         │
│  Step 1: 냉장고 사진 분석                │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                         │
│  [이미지 선택] 또는 드래그 앤 드롭      │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 미리보기 이미지                  │   │
│  └─────────────────────────────────┘   │
│                                         │
│  감지된 재료:                           │
│  ☑ 당근                               │
│  ☑ 양파                               │
│  ☑ 계란                               │
│  [+ 추가] [X 삭제]                    │
│                                         │
│  [← 뒤로] [다음 → 레시피 생성]        │
└─────────────────────────────────────────┘
```

### 7.2 상호작용
- 이미지 선택 시 미리보기 즉시 표시
- 분석 중 로딩 스피너 표시
- 재료 추가/삭제 시 즉시 UI 반영
- "다음" 버튼은 재료 1개 이상 시 활성화

---

## 8. 에러 처리

| 에러 | 메시지 | 대응 |
|------|--------|------|
| 파일 형식 오류 | "JPG, PNG 형식만 지원합니다" | 파일 선택 다시 유도 |
| 파일 크기 초과 | "5MB 이하의 파일을 선택하세요" | 이미지 압축 가이드 |
| API 오류 (429) | "잠시 후 다시 시도해주세요" | 재시도 버튼 제공 |
| API 오류 (500) | "서버 오류가 발생했습니다" | 관리자 문의 안내 |
| 재료 감지 실패 | "재료를 감지하지 못했습니다" | 다른 사진 업로드 유도 |

---

## 9. 성공 지표

- ✅ 이미지 업로드 성공률 > 95%
- ✅ API 응답 시간 < 5초
- ✅ 재료 인식 정확도 > 80%
- ✅ 사용자가 수동으로 재료 수정 필요한 경우 < 30%

---

## 10. 향후 확장

- 바코드 스캔으로 재료 인식
- 영수증 인식으로 자동 재료 추가
- 재료별 유통기한 관리
- 재료 이미지 데이터베이스 구축
