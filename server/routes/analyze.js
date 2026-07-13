const config = require('../../config');

const analyzeImage = async (req, res) => {
  const { imageBase64 } = req.body;

  if (!imageBase64) {
    return res.status(400).json({
      success: false,
      error: '이미지가 필요합니다',
    });
  }

  try {
    console.log('🔍 이미지 분석 시작...');

    const response = await fetch(
      `${config.openrouter.baseUrl}/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.openrouter.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.openrouter.models.image,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `이 냉장고 사진에 보이는 모든 식재료를 리스트 형식으로 나열해줘.
각 식재료는 한 줄에 하나씩 작성하고, 다음 형식으로 나열해:
"- [식재료명]"

예시:
- 당근
- 양파
- 계란
- 우유

지시사항:
1. 명확하게 보이는 식재료만 나열해
2. 중복 없이 나열해
3. 요약이나 설명은 추가하지 말고 리스트만 제공해`,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${imageBase64}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 500,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ API 오류:', data.error?.message || JSON.stringify(data));
      return res.status(response.status).json({
        success: false,
        error: '이미지 분석에 실패했습니다',
        message: data.error?.message || data.message || '알 수 없는 오류',
      });
    }

    const rawResponse = data.choices[0]?.message?.content || '';
    console.log('✅ AI 응답 받음');

    // 재료 추출
    const ingredients = parseIngredients(rawResponse);

    console.log(`✅ 재료 ${ingredients.length}개 감지됨:`, ingredients);

    res.json({
      success: true,
      ingredients,
      rawResponse,
    });
  } catch (error) {
    console.error('❌ 요청 실패:', error.message);
    res.status(500).json({
      success: false,
      error: '서버 오류가 발생했습니다',
      message: error.message,
    });
  }
};

const parseIngredients = (text) => {
  // "-" 또는 "•" 형식의 재료 추출
  const lines = text.split('\n');
  const ingredients = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // "-" 또는 "•"로 시작하는 라인 추출
    if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
      const ingredient = trimmed
        .replace(/^[-•]\s*/, '') // 시작 기호 제거
        .trim();

      // 빈 줄이거나 설명 텍스트가 아니면 추가
      if (
        ingredient.length > 0 &&
        !ingredient.toLowerCase().includes('요약') &&
        !ingredient.toLowerCase().includes('예') &&
        ingredient.length < 50
      ) {
        // 중복 확인
        if (!ingredients.includes(ingredient)) {
          ingredients.push(ingredient);
        }
      }
    }
  }

  return ingredients;
};

module.exports = {
  analyzeImage,
};
