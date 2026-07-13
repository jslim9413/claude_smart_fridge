require('dotenv').config();
const config = require('./config');

const API_KEY = config.openrouter.apiKey;
const BASE_URL = config.openrouter.baseUrl;

console.log('🔍 OpenRouter 사용 가능한 모델 조회 중...\n');

async function getModels() {
  try {
    const response = await fetch(`${BASE_URL}/models`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ 오류:', data.error?.message || '알 수 없는 오류');
      return;
    }

    const models = data.data || [];

    console.log(`📊 총 ${models.length}개 모델\n`);

    // 무료 모델 필터링
    console.log('='.repeat(80));
    console.log('🆓 무료 모델 목록:');
    console.log('='.repeat(80));

    const freeModels = models.filter(m =>
      m.pricing &&
      (m.pricing.prompt == 0 || m.pricing.prompt === '0' || m.pricing.prompt === '0.000000')
    );

    if (freeModels.length === 0) {
      console.log('무료 모델을 찾을 수 없습니다.');
    } else {
      freeModels.forEach(m => {
        console.log(`\n📌 ${m.id}`);
        if (m.name) console.log(`   이름: ${m.name}`);
        if (m.description) console.log(`   설명: ${m.description}`);
        console.log(`   입력가: $${m.pricing?.prompt || 0}`);
        console.log(`   출력가: $${m.pricing?.completion || 0}`);
      });
    }

    console.log('\n' + '='.repeat(80));
    console.log('\n🎯 특정 모델 검색:');
    console.log('- nvidia: ', models.filter(m => m.id.includes('nvidia')).map(m => m.id));
    console.log('- gemma: ', models.filter(m => m.id.includes('gemma')).map(m => m.id));
    console.log('- llama: ', models.filter(m => m.id.includes('llama')).map(m => m.id));

  } catch (error) {
    console.error('❌ 요청 실패:', error.message);
  }
}

getModels();
