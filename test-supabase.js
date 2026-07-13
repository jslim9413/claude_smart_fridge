require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:5000';

const testUser = {
  email: `test_${Date.now()}@example.com`,
  nickname: `testuser_${Date.now()}`,
  password: 'password123',
};

async function runTests() {
  console.log('\n🧪 Supabase 통합 테스트 시작\n');

  try {
    // Test 1: 회원가입
    console.log('📝 Test 1: 사용자 가입...');
    const signupRes = await axios.post(`${API_URL}/api/auth/signup`, testUser);

    if (!signupRes.data.success) {
      throw new Error('회원가입 실패');
    }

    const user = signupRes.data.user;
    const token = signupRes.data.token;

    console.log(`✅ 회원가입 성공`);
    console.log(`   - ID: ${user.id}`);
    console.log(`   - 이메일: ${user.email}`);
    console.log(`   - 닉네임: ${user.nickname}`);

    // Test 2: 로그인
    console.log('\n🔐 Test 2: 사용자 로그인...');
    const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
      email: testUser.email,
      password: testUser.password,
    });

    if (!loginRes.data.success) {
      throw new Error('로그인 실패');
    }

    console.log(`✅ 로그인 성공`);
    console.log(`   - 토큰: ${loginRes.data.token.substring(0, 20)}...`);

    // Test 3: 프로필 조회
    console.log('\n👤 Test 3: 프로필 조회...');
    const profileRes = await axios.get(`${API_URL}/api/profile`, {
      headers: { 'x-user-id': user.id },
    });

    if (!profileRes.data.success) {
      throw new Error('프로필 조회 실패');
    }

    console.log(`✅ 프로필 조회 성공`);
    console.log(`   - 닉네임: ${profileRes.data.profile.nickname}`);
    console.log(`   - 이메일: ${profileRes.data.profile.email}`);
    console.log(`   - 저장된 레시피: ${profileRes.data.profile.stats.savedRecipes}`);

    // Test 4: 레시피 저장
    console.log('\n💾 Test 4: 레시피 저장...');
    const sampleRecipe = {
      name: '김밥',
      description: '간단한 한식',
      cookingTime: 30,
      servings: 2,
      difficulty: 1,
      calories: 350,
      ingredients: [
        { name: '밥', amount: '2컵' },
        { name: '김', amount: '1장' },
      ],
      instructions: ['밥을 펴기', '재료 올리기'],
      tips: [],
    };

    const saveRes = await axios.post(
      `${API_URL}/api/recipes/save`,
      {
        recipe: sampleRecipe,
        originalIngredients: ['밥', '김'],
        status: 'saved',
      },
      {
        headers: { 'x-user-id': user.id },
      }
    );

    if (!saveRes.data.success) {
      throw new Error('레시피 저장 실패');
    }

    const recipeId = saveRes.data.savedRecipe.id;
    console.log(`✅ 레시피 저장 성공`);
    console.log(`   - 레시피 ID: ${recipeId}`);
    console.log(`   - 레시피명: ${saveRes.data.savedRecipe.recipe.name}`);

    // Test 5: 저장된 레시피 조회
    console.log('\n📖 Test 5: 저장된 레시피 조회...');
    const recipesRes = await axios.get(`${API_URL}/api/recipes/saved`, {
      headers: { 'x-user-id': user.id },
    });

    if (!recipesRes.data.success) {
      throw new Error('레시피 조회 실패');
    }

    console.log(`✅ 저장된 레시피 조회 성공`);
    console.log(`   - 저장된 레시피 개수: ${recipesRes.data.total}`);

    if (recipesRes.data.recipes.length > 0) {
      console.log(`   - 첫 번째 레시피: ${recipesRes.data.recipes[0].recipe.name}`);
    }

    // Test 6: 레시피 평가
    console.log('\n⭐ Test 6: 레시피 평가...');
    const rateRes = await axios.put(
      `${API_URL}/api/recipes/${recipeId}/rate`,
      {
        rating: 4.5,
        userNotes: '맛있었어요!',
      },
      {
        headers: { 'x-user-id': user.id },
      }
    );

    if (!rateRes.data.success) {
      throw new Error('레시피 평가 실패');
    }

    console.log(`✅ 레시피 평가 성공`);
    console.log(`   - 평점: ${rateRes.data.savedRecipe.rating}`);
    console.log(`   - 메모: ${rateRes.data.savedRecipe.userNotes}`);

    // Test 7: 즐겨찾기 토글
    console.log('\n❤️ Test 7: 즐겨찾기 토글...');
    const favoriteRes = await axios.put(
      `${API_URL}/api/recipes/${recipeId}/favorite`,
      {},
      {
        headers: { 'x-user-id': user.id },
      }
    );

    if (!favoriteRes.data.success) {
      throw new Error('즐겨찾기 토글 실패');
    }

    console.log(`✅ 즐겨찾기 토글 성공`);
    console.log(`   - 즐겨찾기 상태: ${favoriteRes.data.isFavorite}`);

    // Test 8: 프로필 재조회 (통계 확인)
    console.log('\n📊 Test 8: 프로필 재조회 (통계 업데이트 확인)...');
    const profileRes2 = await axios.get(`${API_URL}/api/profile`, {
      headers: { 'x-user-id': user.id },
    });

    console.log(`✅ 프로필 재조회 성공`);
    console.log(`   - 저장된 레시피: ${profileRes2.data.profile.stats.savedRecipes}`);
    console.log(`   - 완료된 레시피: ${profileRes2.data.profile.stats.completedRecipes}`);
    console.log(`   - 평균 평점: ${profileRes2.data.profile.stats.averageRating}`);

    console.log('\n\n✅ 모든 테스트 완료!\n');
  } catch (error) {
    console.error('\n❌ 테스트 실패:', error.message);
    if (error.response) {
      console.error('   응답:', error.response.data);
    }
    process.exit(1);
  }
}

runTests();
