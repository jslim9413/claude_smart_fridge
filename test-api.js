require('dotenv').config();
const config = require('./config');

// Validate environment variables
config.validateEnv();

const API_KEY = config.openrouter.apiKey;
const BASE_URL = config.openrouter.baseUrl;
const TEXT_MODEL = config.openrouter.models.text;
const IMAGE_MODEL = config.openrouter.models.image;

console.log('🚀 OpenRouter API 테스트 시작\n');
console.log(`📝 텍스트 모델: ${TEXT_MODEL}`);
console.log(`🖼️  이미지 모델: ${IMAGE_MODEL}\n`);

// 텍스트 인식 테스트
async function testTextRecognition() {
  console.log('='.repeat(60));
  console.log('📝 텍스트 인식 테스트');
  console.log('='.repeat(60));

  const testPrompt = '스마트 냉장고의 주요 기능 3가지를 간단하게 설명해줘.';

  console.log(`\n질문: ${testPrompt}\n`);

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: TEXT_MODEL,
        messages: [
          {
            role: 'user',
            content: testPrompt,
          },
        ],
        max_tokens: 500,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ 오류 (상태코드: ' + response.status + '):', data.error?.message || JSON.stringify(data));
      return false;
    }

    const answer = data.choices[0]?.message?.content || '응답 없음';
    console.log('✅ 응답:');
    console.log(answer);
    console.log('\n');
    return true;
  } catch (error) {
    console.error('❌ 요청 실패:', error.message);
    return false;
  }
}

// 이미지 인식 테스트
async function testImageRecognition() {
  console.log('='.repeat(60));
  console.log('🖼️  이미지 인식 테스트');
  console.log('='.repeat(60));

  // 샘플 이미지 URL (공개 이미지)
  const imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Good_Food_Display_-_NCI_Visuals_Online.jpg/1200px-Good_Food_Display_-_NCI_Visuals_Online.jpg';
  const testPrompt = '이 이미지에 보이는 음식들을 간단하게 설명해줘. (최대 100단어)';

  console.log(`\n질문: ${testPrompt}`);
  console.log(`이미지 URL: ${imageUrl}\n`);

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: testPrompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ 오류 (상태코드: ' + response.status + '):', data.error?.message || JSON.stringify(data));
      return false;
    }

    const answer = data.choices[0]?.message?.content || '응답 없음';
    console.log('✅ 응답:');
    console.log(answer);
    console.log('\n');
    return true;
  } catch (error) {
    console.error('❌ 요청 실패:', error.message);
    return false;
  }
}

// 메인 실행
async function main() {
  const textResult = await testTextRecognition();
  const imageResult = await testImageRecognition();

  console.log('='.repeat(60));
  console.log('📊 테스트 결과 요약');
  console.log('='.repeat(60));
  console.log(`📝 텍스트 인식: ${textResult ? '✅ 성공' : '❌ 실패'}`);
  console.log(`🖼️  이미지 인식: ${imageResult ? '✅ 성공' : '❌ 실패'}`);
  console.log('='.repeat(60));

  process.exit(textResult && imageResult ? 0 : 1);
}

main();
