const { supabase } = require('./auth');

const saveRecipe = async (req, res) => {
  const userId = req.headers['x-user-id'];
  const { recipe, originalIngredients, status } = req.body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '인증이 필요합니다',
    });
  }

  if (!recipe || !recipe.name) {
    return res.status(400).json({
      success: false,
      error: '레시피 정보가 필요합니다',
    });
  }

  try {
    // 사용자 존재 여부 확인
    const { data: user, error: userError } = await supabase
      .from('user_tbl')
      .select('nickname')
      .eq('id', userId)
      .maybeSingle();

    if (userError || !user) {
      return res.status(404).json({
        success: false,
        error: '사용자를 찾을 수 없습니다',
      });
    }

    // 레시피 저장
    const { data: savedRecipe, error } = await supabase
      .from('recipe_tbl')
      .insert([
        {
          user_id: userId,
          recipe_name: recipe.name,
          recipe_data: recipe,
          original_ingredients: originalIngredients || [],
          status: status || 'saved',
          is_favorite: false,
        },
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    console.log(`✅ 레시피 저장: ${recipe.name} (사용자: ${user.nickname})`);

    res.json({
      success: true,
      savedRecipe: {
        id: savedRecipe.id,
        userId: savedRecipe.user_id,
        recipe: savedRecipe.recipe_data,
        originalIngredients: savedRecipe.original_ingredients,
        status: savedRecipe.status,
        isFavorite: savedRecipe.is_favorite,
        createdAt: savedRecipe.created_at,
        rating: savedRecipe.rating,
        userNotes: savedRecipe.user_notes,
      },
    });
  } catch (error) {
    console.error('❌ 저장 오류:', error);
    res.status(500).json({
      success: false,
      error: '저장에 실패했습니다',
    });
  }
};

const getSavedRecipes = async (req, res) => {
  const userId = req.headers['x-user-id'];

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '인증이 필요합니다',
    });
  }

  try {
    // 사용자 존재 여부 확인
    const { data: user, error: userError } = await supabase
      .from('user_tbl')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (userError || !user) {
      return res.status(404).json({
        success: false,
        error: '사용자를 찾을 수 없습니다',
      });
    }

    // 저장된 레시피 조회
    const { data: recipes, error } = await supabase
      .from('recipe_tbl')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    const formattedRecipes = recipes.map((r) => ({
      id: r.id,
      userId: r.user_id,
      recipe: r.recipe_data,
      originalIngredients: r.original_ingredients,
      status: r.status,
      isFavorite: r.is_favorite,
      createdAt: r.created_at,
      rating: r.rating,
      userNotes: r.user_notes,
    }));

    res.json({
      success: true,
      recipes: formattedRecipes,
      total: formattedRecipes.length,
    });
  } catch (error) {
    console.error('❌ 조회 오류:', error);
    res.status(500).json({
      success: false,
      error: '조회에 실패했습니다',
    });
  }
};

const rateRecipe = async (req, res) => {
  const userId = req.headers['x-user-id'];
  const { recipeId } = req.params;
  const { rating, userNotes } = req.body;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '인증이 필요합니다',
    });
  }

  try {
    // 레시피 존재 여부 및 소유권 확인
    const { data: recipe, error: recipeError } = await supabase
      .from('recipe_tbl')
      .select('*')
      .eq('id', recipeId)
      .eq('user_id', userId)
      .maybeSingle();

    if (recipeError || !recipe) {
      return res.status(404).json({
        success: false,
        error: '레시피를 찾을 수 없습니다',
      });
    }

    // 레시피 평가 및 상태 업데이트
    const { data: updatedRecipe, error } = await supabase
      .from('recipe_tbl')
      .update({
        rating,
        user_notes: userNotes || '',
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', recipeId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    console.log(`✅ 레시피 평가: ${recipe.recipe_name} (${rating}점)`);

    res.json({
      success: true,
      savedRecipe: {
        id: updatedRecipe.id,
        userId: updatedRecipe.user_id,
        recipe: updatedRecipe.recipe_data,
        originalIngredients: updatedRecipe.original_ingredients,
        status: updatedRecipe.status,
        isFavorite: updatedRecipe.is_favorite,
        createdAt: updatedRecipe.created_at,
        rating: updatedRecipe.rating,
        userNotes: updatedRecipe.user_notes,
      },
    });
  } catch (error) {
    console.error('❌ 평가 오류:', error);
    res.status(500).json({
      success: false,
      error: '평가에 실패했습니다',
    });
  }
};

const toggleFavorite = async (req, res) => {
  const userId = req.headers['x-user-id'];
  const { recipeId } = req.params;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '인증이 필요합니다',
    });
  }

  try {
    // 레시피 조회
    const { data: recipe, error: recipeError } = await supabase
      .from('recipe_tbl')
      .select('is_favorite')
      .eq('id', recipeId)
      .eq('user_id', userId)
      .maybeSingle();

    if (recipeError || !recipe) {
      return res.status(404).json({
        success: false,
        error: '레시피를 찾을 수 없습니다',
      });
    }

    const newFavoriteStatus = !recipe.is_favorite;

    // 즐겨찾기 토글
    const { data: updatedRecipe, error } = await supabase
      .from('recipe_tbl')
      .update({
        is_favorite: newFavoriteStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', recipeId)
      .select('recipe_name, is_favorite')
      .single();

    if (error) {
      throw error;
    }

    console.log(
      `✅ 즐겨찾기 ${updatedRecipe.is_favorite ? '추가' : '제거'}: ${updatedRecipe.recipe_name}`
    );

    res.json({
      success: true,
      isFavorite: updatedRecipe.is_favorite,
    });
  } catch (error) {
    console.error('❌ 즐겨찾기 오류:', error);
    res.status(500).json({
      success: false,
      error: '작업에 실패했습니다',
    });
  }
};

module.exports = {
  saveRecipe,
  getSavedRecipes,
  rateRecipe,
  toggleFavorite,
};
