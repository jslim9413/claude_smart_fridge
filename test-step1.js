require('dotenv').config();

const API_URL = 'http://localhost:5000';

// 테스트용 1x1 빨간색 PNG 이미지 (base64)
const redPixelPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

async function testStep1() {
  console.log('🧪 Step 1 API 테스트 시작\n');
  console.log('='.repeat(60));
  console.log('📸 이미지 분석 테스트');
  console.log('='.repeat(60));

  console.log('\n📝 요청 정보:');
  console.log(`  • API: POST ${API_URL}/api/analyze-image`);
  console.log(`  • 이미지: 1x1 픽셀 테스트 이미지`);

  try {
    console.log('\n⏳ 요청 전송 중...');

    const response = await fetch(`${API_URL}/api/analyze-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageBase64: redPixelPng,
      }),
    });

    console.log(`✓ 응답 상태: ${response.status}`);

    const data = await response.json();

    if (!response.ok) {
      console.error('\n❌ API 오류:');
      console.error('  상태:', response.status);
      console.error('  메시지:', data.error || data.message);
      return false;
    }

    console.log('\n✅ 응답 성공!\n');

    console.log('📊 감지된 재료:');
    if (data.ingredients && data.ingredients.length > 0) {
      data.ingredients.forEach((ingredient, i) => {
        console.log(`  ${i + 1}. ${ingredient}`);
      });
    } else {
      console.log('  (재료 감지 안 됨 - 테스트 이미지라 정상)');
    }

    console.log('\n📄 AI 응답 (원본):');
    console.log('━'.repeat(60));
    console.log(data.rawResponse || '(없음)');
    console.log('━'.repeat(60));

    console.log('\n');
    console.log('='.repeat(60));
    console.log('✅ Step 1 API 테스트 완료');
    console.log('='.repeat(60));

    console.log('\n📌 다음 단계:');
    console.log('  1. 실제 냉장고 사진을 업로드해서 테스트');
    console.log('  2. http://localhost:5000/step1.html 접속');
    console.log('  3. 사진 업로드 → 재료 인식 → Step 2');

    return true;
  } catch (error) {
    console.error('\n❌ 요청 실패:', error.message);
    console.error('\n💡 해결 방법:');
    console.error('  1. 서버가 실행 중인지 확인');
    console.error('  2. npm run test:step1 으로 서버 시작');
    return false;
  }
}

testStep1();
