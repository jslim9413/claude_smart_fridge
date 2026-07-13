const config = require('../../config');

const generateRecipes = async (req, res) => {
  const { ingredients } = req.body;

  if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    return res.status(400).json({
      success: false,
      error: '최소 1개 이상의 재료가 필요합니다',
    });
  }

  try {
    console.log(`🍳 레시피 생성 시작 (재료 ${ingredients.length}개)`);
    console.log(`   재료: ${ingredients.join(', ')}`);

    const prompt = buildRecipePrompt(ingredients);

    const response = await fetch(
      `${config.openrouter.baseUrl}/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.openrouter.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.openrouter.models.text,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ API 오류:', data.error?.message || JSON.stringify(data));
      return res.status(response.status).json({
        success: false,
        error: '레시피 생성에 실패했습니다',
        message: data.error?.message || data.message || '알 수 없는 오류',
      });
    }

    const rawResponse = data.choices[0]?.message?.content || '';
    console.log('✅ AI 응답 받음');

    // 레시피 JSON 파싱
    const recipes = parseRecipesJSON(rawResponse);

    if (!recipes || recipes.length === 0) {
      throw new Error('레시피를 파싱할 수 없습니다');
    }

    console.log(`✅ ${recipes.length}개 레시피 생성됨`);

    res.json({
      success: true,
      recipes: recipes.slice(0, 5), // 최대 5개
      rawResponse,
    });
  } catch (error) {
    console.error('❌ 오류:', error.message);
    res.status(500).json({
      success: false,
      error: '서버 오류가 발생했습니다',
      message: error.message,
    });
  }
};

const buildRecipePrompt = (ingredients) => {
  const ingredientList = ingredients.join(', ');

  return `다음 재료로 만들 수 있는 다양한 레시피 3~5개를 추천해주고 JSON 형식으로 반환해:
제시된 재료: ${ingredientList}

반드시 이 정확한 JSON 구조만 반환해 (다른 텍스트는 절대 금지):

\`\`\`json
{
  "recipes": [
    {
      "id": "recipe_001",
      "name": "레시피 이름",
      "cookingTime": 20,
      "difficulty": 2,
      "servings": 2,
      "calories": 300,
      "description": "한 문장으로 설명",
      "ingredients": [
        {"name": "재료1", "amount": "양", "optional": false},
        {"name": "재료2", "amount": "양", "optional": true}
      ],
      "instructions": [
        "첫 번째 단계",
        "두 번째 단계",
        "세 번째 단계"
      ],
      "tips": ["팁1", "팁2"]
    }
  ]
}
\`\`\`

규칙:
1. ${ingredients.length}개 재료로 실제로 만들 수 있는 요리만 추천
2. 필요한 재료는 추가 가능 (최대 5~8개)
3. 난이도는 1~5 범위 (1=쉬움, 5=어려움)
4. 3~5개의 다양한 레시피 추천
5. JSON만 출력, 설명은 절대 금지`;
};

const parseRecipesJSON = (text) => {
  try {
    // 여러 방법으로 JSON 추출 시도
    let jsonText = text;

    // 방법 1: 백틱으로 감싼 JSON 찾기
    const backtickMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (backtickMatch) {
      jsonText = backtickMatch[1];
    }

    // 방법 2: { 부터 } 까지 찾기
    if (!backtickMatch) {
      const braceMatch = text.match(/\{[\s\S]*"recipes"[\s\S]*\}/);
      if (braceMatch) {
        jsonText = braceMatch[0];
      }
    }

    // JSON 파싱
    const parsed = JSON.parse(jsonText);
    const recipes = parsed.recipes || [];

    if (recipes.length === 0) {
      console.warn('⚠️ 파싱된 레시피가 없습니다. 기본 레시피 반환');
      return getDefaultRecipes();
    }

    return recipes;
  } catch (error) {
    console.error('⚠️ JSON 파싱 오류:', error.message);
    console.log('응답 텍스트:', text.substring(0, 200));

    // 폴백: 기본 레시피 반환
    return getDefaultRecipes();
  }
};

const getDefaultRecipes = () => {
  return [
    {
      id: 'default_1',
      name: '계란 스크램블',
      cookingTime: 10,
      difficulty: 1,
      servings: 2,
      calories: 180,
      description: '계란을 부드럽게 풀어서 만든 간단한 아침 요리',
      ingredients: [
        { name: '계란', amount: '3개', optional: false },
        { name: '버터', amount: '1큰술', optional: false },
        { name: '소금', amount: '약간', optional: false },
      ],
      instructions: [
        '계란을 그릇에 풀어서 소금을 넣고 섞기',
        '팬에 버터를 녹이기',
        '약불에서 계란을 천천히 저으며 익히기',
        '적당히 익으면 접시에 담기',
      ],
      tips: ['약한 불에서 천천히 익혀야 부드럽습니다', '계란이 너무 익으면 질겨집니다'],
    },
    {
      id: 'default_2',
      name: '계란 계란말이',
      cookingTime: 15,
      difficulty: 2,
      servings: 2,
      calories: 220,
      description: '계란을 얇게 부쳐서 속을 채워 만든 요리',
      ingredients: [
        { name: '계란', amount: '4개', optional: false },
        { name: '우유', amount: '2큰술', optional: false },
        { name: '버터', amount: '1큰술', optional: false },
      ],
      instructions: [
        '계란을 풀어서 우유와 섞기',
        '팬에 버터를 녹이고 계란을 얇게 펴기',
        '반쯤 익으면 속에 재료 넣기',
        '말아서 꾸르르 말아올리기',
      ],
      tips: ['속재료는 미리 준비해두세요', '약불에서 천천히 말면 깔끔합니다'],
    },
    {
      id: 'default_3',
      name: '우유 팬케이크',
      cookingTime: 20,
      difficulty: 2,
      servings: 3,
      calories: 280,
      description: '우유를 넣어 만든 폭신한 팬케이크',
      ingredients: [
        { name: '밀가루', amount: '1컵', optional: false },
        { name: '우유', amount: '3/4컵', optional: false },
        { name: '계란', amount: '1개', optional: false },
        { name: '버터', amount: '1큰술', optional: false },
        { name: '베이킹파우더', amount: '1작은술', optional: false },
      ],
      instructions: [
        '밀가루와 베이킹파우더를 섞기',
        '우유, 계란, 녹인 버터 섞기',
        '두 재료를 섞되 너무 치대지 않기',
        '핫플레이트에 버터를 녹이고 반죽 떨어뜨리기',
        '양면이 노릇하게 구워질 때까지 기다리기',
      ],
      tips: ['반죽이 묽으면 팬케이크가 잘 부풀어요', '중약불에서 천천히 구우세요'],
    },
  ];
};

module.exports = {
  generateRecipes,
};
