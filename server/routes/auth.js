const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const config = require('../../config');

const supabase = createClient(config.supabase.url, config.supabase.anonKey);

const signup = async (req, res) => {
  const { email, password, nickname } = req.body;

  // 검증
  if (!email || !password || !nickname) {
    return res.status(400).json({
      success: false,
      error: '모든 필드를 입력해주세요',
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      error: '비밀번호는 최소 8자 이상이어야 합니다',
    });
  }

  try {
    // 중복 확인
    const { data: existingUser } = await supabase
      .from('user_tbl')
      .select('id')
      .or(`email.eq.${email},nickname.eq.${nickname}`)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: '이미 가입된 이메일 또는 닉네임입니다',
      });
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(password, 10);

    // 새 사용자 생성
    const { data: newUser, error } = await supabase
      .from('user_tbl')
      .insert([
        {
          email,
          nickname,
          password: hashedPassword,
          diet_preferences: { vegetarian: false, lowcarb: false },
        },
      ])
      .select('id, email, nickname')
      .single();

    if (error) {
      throw error;
    }

    // 간단한 토큰 생성 (실제 환경에서는 JWT 사용)
    const token = `token_${newUser.id}_${Date.now()}`;

    console.log(`✅ 사용자 가입: ${nickname} (ID: ${newUser.id})`);

    res.json({
      success: true,
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        nickname: newUser.nickname,
      },
    });
  } catch (error) {
    console.error('❌ 가입 오류:', error);
    res.status(500).json({
      success: false,
      error: '가입에 실패했습니다',
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: '이메일과 비밀번호를 입력해주세요',
    });
  }

  try {
    // 사용자 찾기
    const { data: user, error } = await supabase
      .from('user_tbl')
      .select('id, email, nickname, password')
      .eq('email', email)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: '이메일 또는 비밀번호가 올바르지 않습니다',
      });
    }

    // 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: '이메일 또는 비밀번호가 올바르지 않습니다',
      });
    }

    // last_login 업데이트
    await supabase
      .from('user_tbl')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    const token = `token_${user.id}_${Date.now()}`;

    console.log(`✅ 로그인: ${user.nickname}`);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
      },
    });
  } catch (error) {
    console.error('❌ 로그인 오류:', error);
    res.status(500).json({
      success: false,
      error: '로그인에 실패했습니다',
    });
  }
};

const getProfile = async (req, res) => {
  const userId = req.headers['x-user-id'];

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '인증이 필요합니다',
    });
  }

  try {
    // 사용자 정보 조회
    const { data: user, error: userError } = await supabase
      .from('user_tbl')
      .select('id, email, nickname, created_at, last_login, diet_preferences')
      .eq('id', userId)
      .maybeSingle();

    if (userError || !user) {
      return res.status(404).json({
        success: false,
        error: '사용자를 찾을 수 없습니다',
      });
    }

    // 저장된 레시피 통계 조회
    const { data: recipes, error: recipesError } = await supabase
      .from('recipe_tbl')
      .select('id, status, rating')
      .eq('user_id', userId);

    if (recipesError) {
      throw recipesError;
    }

    const stats = {
      savedRecipes: recipes.length,
      completedRecipes: recipes.filter((r) => r.status === 'completed').length,
      averageRating:
        recipes.length > 0
          ? (recipes.reduce((sum, r) => sum + (r.rating || 0), 0) / recipes.length).toFixed(1)
          : 0,
    };

    res.json({
      success: true,
      profile: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        createdAt: user.created_at,
        lastLogin: user.last_login,
        dietPreferences: user.diet_preferences,
        stats,
      },
    });
  } catch (error) {
    console.error('❌ 프로필 조회 오류:', error);
    res.status(500).json({
      success: false,
      error: '프로필 조회에 실패했습니다',
    });
  }
};

module.exports = {
  signup,
  login,
  getProfile,
  supabase,
};
