require('dotenv').config();
const config = require('./config');
const fs = require('fs');

// Validate environment variables
config.validateEnv();

const API_KEY = config.openrouter.apiKey;
const BASE_URL = config.openrouter.baseUrl;
const TEXT_MODEL = config.openrouter.models.text;
const IMAGE_MODEL = config.openrouter.models.image;

console.log('🚀 OpenRouter API 테스트 시작\n');
console.log(`📝 텍스트 모델: ${TEXT_MODEL}`);
console.log(`🖼️  이미지 모델: ${IMAGE_MODEL}\n`);

// 요청 사이에 지연 추가
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 텍스트 인식 테스트
async function testTextRecognition() {
  console.log('='.repeat(60));
  console.log('📝 텍스트 인식 테스트');
  console.log('='.repeat(60));

  const testPrompt = '스마트 냉장고의 주요 기능 3가지를 간단하게 설명해줘.';

  console.log(`\n질문: ${testPrompt}\n`);

  try {
    console.log('⏳ 요청 중...');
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

    console.log(`✓ 응답 상태: ${response.status}`);

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ API 오류:');
      console.error('  상태코드:', response.status);
      console.error('  메시지:', data.error?.message || JSON.stringify(data, null, 2));
      return false;
    }

    const answer = data.choices[0]?.message?.content || '응답 없음';
    console.log('✅ 응답 받음:');
    console.log('━'.repeat(60));
    console.log(answer);
    console.log('━'.repeat(60));
    console.log('\n');
    return true;
  } catch (error) {
    console.error('❌ 요청 실패:', error.message);
    return false;
  }
}

// 이미지 인식 테스트 (Base64 인코딩된 간단한 PNG)
async function testImageRecognition() {
  console.log('='.repeat(60));
  console.log('🖼️  이미지 인식 테스트');
  console.log('='.repeat(60));

  // 1x1 빨강 픽셀 PNG (최소한의 테스트 이미지)
  const redPixelPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

  const testPrompt = '이 이미지가 무엇인지 설명해줘.';

  console.log(`\n질문: ${testPrompt}`);
  console.log('이미지: 1x1 테스트 픽셀\n');

  try {
    console.log('⏳ 요청 중...');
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
                  url: `data:image/png;base64,${redPixelPng}`,
                },
              },
            ],
          },
        ],
        max_tokens: 200,
      }),
    });

    console.log(`✓ 응답 상태: ${response.status}`);

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ API 오류:');
      console.error('  상태코드:', response.status);
      console.error('  메시지:', data.error?.message || JSON.stringify(data, null, 2));
      return false;
    }

    const answer = data.choices[0]?.message?.content || '응답 없음';
    console.log('✅ 응답 받음:');
    console.log('━'.repeat(60));
    console.log(answer);
    console.log('━'.repeat(60));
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

  // Rate limiting 회피를 위해 대기
  console.log('⏳ 다음 요청 전 10초 대기 중...\n');
  await delay(10000);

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
