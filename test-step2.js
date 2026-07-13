require('dotenv').config();

const API_URL = 'http://localhost:5000';

async function testStep2() {
  console.log('🧪 Step 2 API 테스트 시작\n');
  console.log('='.repeat(70));
  console.log('🍽️ 레시피 생성 테스트');
  console.log('='.repeat(70));

  // 테스트 재료
  const testIngredients = ['계란', '우유', '버터', '밀가루'];

  console.log('\n📝 요청 정보:');
  console.log(`  • API: POST ${API_URL}/api/generate-recipes`);
  console.log(`  • 재료: ${testIngredients.join(', ')}`);
  console.log(`  • 모델: nvidia/llama-3.3-nemotron-super-49b-v1.5`);

  try {
    console.log('\n⏳ 요청 전송 중...');

    const response = await fetch(`${API_URL}/api/generate-recipes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ingredients: testIngredients,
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

    console.log('📊 생성된 레시피:');
    console.log('━'.repeat(70));

    if (data.recipes && data.recipes.length > 0) {
      data.recipes.forEach((recipe, i) => {
        console.log(`\n${i + 1}. ${recipe.name}`);
        console.log(`   ⏱️  조리시간: ${recipe.cookingTime}분`);
        console.log(`   ⭐ 난이도: ${'⭐'.repeat(recipe.difficulty)}`);
        console.log(`   🍽️  인분: ${recipe.servings}인분`);
        console.log(`   🔥 칼로리: ${recipe.calories}kcal`);
        console.log(`   설명: ${recipe.description}`);

        if (recipe.ingredients && recipe.ingredients.length > 0) {
          console.log(`   📝 재료:`);
          recipe.ingredients.slice(0, 3).forEach(ing => {
            console.log(`      • ${ing.name} ${ing.amount}${ing.optional ? ' (선택)' : ''}`);
          });
          if (recipe.ingredients.length > 3) {
            console.log(`      ... 외 ${recipe.ingredients.length - 3}개`);
          }
        }
      });
    } else {
      console.log('(레시피 없음)');
    }

    console.log('\n' + '━'.repeat(70));
    console.log('\n📊 API 응답 상세:');
    console.log(`   • 생성된 레시피 수: ${data.recipes?.length || 0}개`);
    console.log(`   • 응답 크기: ${JSON.stringify(data).length} bytes`);

    console.log('\n');
    console.log('='.repeat(70));
    console.log('✅ Step 2 API 테스트 완료');
    console.log('='.repeat(70));

    console.log('\n📌 메인 애플리케이션:');
    console.log('  http://localhost:5000/index.html');

    console.log('\n🎯 사용 흐름:');
    console.log('  1. 냉장고 사진 업로드');
    console.log('  2. 재료 자동 감지');
    console.log('  3. 레시피 AI 생성 (이 단계) ✓');
    console.log('  4. 레시피 상세보기');
    console.log('  5. 선택 후 저장 (Step 3)');

    return true;
  } catch (error) {
    console.error('\n❌ 요청 실패:', error.message);
    console.error('\n💡 해결 방법:');
    console.error('  1. 서버가 실행 중인지 확인');
    console.error('  2. npm start 로 서버 시작');
    console.error('  3. API 키 유효성 확인');
    return false;
  }
}

testStep2();
