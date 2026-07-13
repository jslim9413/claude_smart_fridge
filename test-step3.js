require('dotenv').config();

const API_URL = 'http://localhost:5000';

async function testStep3() {
  console.log('🧪 Step 3 API 테스트 시작\n');
  console.log('='.repeat(70));
  console.log('👤 사용자 프로필 & 레시피 저장 테스트');
  console.log('='.repeat(70));

  let userId = null;
  let token = null;

  // 테스트 1: 회원가입
  console.log('\n📝 테스트 1: 회원가입');
  console.log('━'.repeat(70));

  try {
    const signupResponse = await fetch(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test${Date.now()}@example.com`,
        nickname: `chef_${Math.random().toString(36).substring(7)}`,
        password: 'password123',
      }),
    });

    const signupData = await signupResponse.json();

    if (!signupData.success) {
      throw new Error(signupData.error);
    }

    userId = signupData.user.id;
    token = signupData.token;

    console.log('✅ 회원가입 성공!');
    console.log(`   • 사용자ID: ${signupData.user.id}`);
    console.log(`   • 닉네임: ${signupData.user.nickname}`);
    console.log(`   • 토큰: ${token.substring(0, 20)}...`);
  } catch (error) {
    console.error('❌ 회원가입 실패:', error.message);
    return;
  }

  // 테스트 2: 프로필 조회
  console.log('\n📝 테스트 2: 프로필 조회');
  console.log('━'.repeat(70));

  try {
    const profileResponse = await fetch(`${API_URL}/api/profile`, {
      headers: { 'x-user-id': userId },
    });

    const profileData = await profileResponse.json();

    if (!profileData.success) {
      throw new Error(profileData.error);
    }

    const profile = profileData.profile;

    console.log('✅ 프로필 조회 성공!');
    console.log(`   • 이메일: ${profile.email}`);
    console.log(`   • 닉네임: ${profile.nickname}`);
    console.log(`   • 가입일: ${new Date(profile.createdAt).toLocaleDateString('ko-KR')}`);
    console.log(`   • 저장된 레시피: ${profile.stats.savedRecipes}개`);
    console.log(`   • 완료한 요리: ${profile.stats.completedRecipes}개`);
  } catch (error) {
    console.error('❌ 프로필 조회 실패:', error.message);
    return;
  }

  // 테스트 3: 레시피 저장
  console.log('\n📝 테스트 3: 레시피 저장');
  console.log('━'.repeat(70));

  const testRecipe = {
    id: 'recipe_test',
    name: '계란 스크램블',
    cookingTime: 10,
    difficulty: 1,
    servings: 2,
    calories: 180,
    description: '계란을 부드럽게 풀어서 만든 간단한 아침 요리',
    ingredients: [
      { name: '계란', amount: '3개', optional: false },
      { name: '버터', amount: '1큰술', optional: false },
    ],
    instructions: ['계란을 풀기', '팬에 버터 녹이기', '계란 익히기'],
    tips: ['약한 불에서'],
  };

  try {
    const saveResponse = await fetch(`${API_URL}/api/recipes/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      body: JSON.stringify({
        recipe: testRecipe,
        originalIngredients: ['계란', '버터'],
        status: 'saved',
      }),
    });

    const saveData = await saveResponse.json();

    if (!saveData.success) {
      throw new Error(saveData.error);
    }

    console.log('✅ 레시피 저장 성공!');
    console.log(`   • 레시피명: ${saveData.savedRecipe.recipe.name}`);
    console.log(`   • 저장ID: ${saveData.savedRecipe.id}`);
    console.log(`   • 상태: ${saveData.savedRecipe.status}`);
  } catch (error) {
    console.error('❌ 레시피 저장 실패:', error.message);
    return;
  }

  // 테스트 4: 저장된 레시피 조회
  console.log('\n📝 테스트 4: 저장된 레시피 조회');
  console.log('━'.repeat(70));

  try {
    const getResponse = await fetch(`${API_URL}/api/recipes/saved`, {
      headers: { 'x-user-id': userId },
    });

    const getData = await getResponse.json();

    if (!getData.success) {
      throw new Error(getData.error);
    }

    console.log('✅ 저장된 레시피 조회 성공!');
    console.log(`   • 총 ${getData.recipes.length}개 레시피`);
    getData.recipes.forEach((r, i) => {
      console.log(`   ${i + 1}. ${r.recipe.name} (${r.status})`);
    });
  } catch (error) {
    console.error('❌ 저장된 레시피 조회 실패:', error.message);
    return;
  }

  // 테스트 5: 레시피 평가
  console.log('\n📝 테스트 5: 레시피 평가');
  console.log('━'.repeat(70));

  try {
    // 먼저 저장된 레시피의 ID 가져오기
    const getResponse = await fetch(`${API_URL}/api/recipes/saved`, {
      headers: { 'x-user-id': userId },
    });

    const getData = await getResponse.json();

    if (getData.recipes.length === 0) {
      throw new Error('저장된 레시피가 없습니다');
    }

    const recipeId = getData.recipes[0].id;

    const rateResponse = await fetch(`${API_URL}/api/recipes/${recipeId}/rate`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      body: JSON.stringify({
        rating: 5,
        userNotes: '정말 맛있었어요!',
      }),
    });

    const rateData = await rateResponse.json();

    if (!rateData.success) {
      throw new Error(rateData.error);
    }

    console.log('✅ 레시피 평가 성공!');
    console.log(`   • 평가: ${rateData.savedRecipe.rating}점`);
    console.log(`   • 메모: ${rateData.savedRecipe.userNotes}`);
    console.log(`   • 상태: ${rateData.savedRecipe.status}`);
  } catch (error) {
    console.error('❌ 레시피 평가 실패:', error.message);
  }

  console.log('\n');
  console.log('='.repeat(70));
  console.log('✅ Step 3 API 테스트 완료');
  console.log('='.repeat(70));

  console.log('\n📌 메인 애플리케이션:');
  console.log('  http://localhost:5000/index.html');

  console.log('\n🎯 전체 흐름:');
  console.log('  1. 냉장고 사진 업로드 (Step 1) ✓');
  console.log('  2. 재료 자동 감지 (Step 1) ✓');
  console.log('  3. 레시피 AI 생성 (Step 2) ✓');
  console.log('  4. 레시피 상세보기 (Step 2) ✓');
  console.log('  5. 사용자 계정 & 저장 (Step 3) ✓ 완료!');
}

testStep3();
