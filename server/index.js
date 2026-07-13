require('dotenv').config();
const express = require('express');
const cors = require('cors');
const config = require('../config');
const analyzeRoutes = require('./routes/analyze');
const recipeRoutes = require('./routes/recipes');
const authRoutes = require('./routes/auth');
const savedRecipesRoutes = require('./routes/saved-recipes');

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(express.static('client/public'));

// 환경 변수 검증
try {
  config.validateEnv();
  console.log('✅ 환경 변수 검증 완료');
} catch (error) {
  console.error('❌ 환경 변수 오류:', error.message);
  process.exit(1);
}

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 라우트 - Step 1 & 2
app.post('/api/analyze-image', analyzeRoutes.analyzeImage);
app.post('/api/generate-recipes', recipeRoutes.generateRecipes);

// API 라우트 - Step 3: 인증
app.post('/api/auth/signup', authRoutes.signup);
app.post('/api/auth/login', authRoutes.login);
app.get('/api/profile', authRoutes.getProfile);

// API 라우트 - Step 3: 레시피 저장
app.post('/api/recipes/save', savedRecipesRoutes.saveRecipe);
app.get('/api/recipes/saved', savedRecipesRoutes.getSavedRecipes);
app.put('/api/recipes/:recipeId/rate', savedRecipesRoutes.rateRecipe);
app.put('/api/recipes/:recipeId/favorite', savedRecipesRoutes.toggleFavorite);

// 에러 핸들링
app.use((err, req, res, next) => {
  console.error('❌ 에러:', err);
  res.status(500).json({
    success: false,
    error: '서버 오류가 발생했습니다',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 서버 시작
app.listen(PORT, () => {
  console.log('\n');
  console.log('🚀 Smart Fridge Server 시작');
  console.log(`📍 주소: http://localhost:${PORT}`);
  console.log(`🖼️  이미지 모델: ${config.openrouter.models.image}`);
  console.log(`📝 텍스트 모델: ${config.openrouter.models.text}`);
  console.log('\n');
});
