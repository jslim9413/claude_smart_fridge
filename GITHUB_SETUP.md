# GitHub 저장소 업로드 가이드

이 프로젝트를 GitHub에 업로드하는 방법을 안내합니다.

## 📋 사전 준비

1. **GitHub 계정 준비**
   - GitHub 계정이 없으면 https://github.com 에서 생성
   - 이메일: jslim9413@gmail.com

2. **Git 설정 확인**
   ```bash
   git config --global user.email "jslim9413@gmail.com"
   git config --global user.name "Your Name"
   ```

## 🚀 방법 1: GitHub CLI 사용 (권장)

### 1단계: GitHub CLI 설치
```bash
# Windows (PowerShell 관리자 권한)
winget install GitHub.cli

# 또는 Chocolatey 사용
choco install gh
```

### 2단계: GitHub 로그인
```bash
gh auth login
# 인터랙티브 로그인 프로세스 따라하기
```

### 3단계: 저장소 생성 및 업로드
```bash
cd "C:\AI BootCamp with Claude\My-Smart-Fridge-PJT"

# 공개 저장소로 생성
gh repo create claude_smart_fridge \
  --public \
  --source=.git \
  --remote=origin \
  --push

# 또는 대화형 방식
gh repo create
```

## 🚀 방법 2: 웹사이트에서 수동으로 생성

### 1단계: GitHub에서 저장소 생성
1. https://github.com/new 접속
2. Repository name: `claude_smart_fridge`
3. Description: `AI-powered smart fridge recipe recommendation system`
4. Public 선택
5. Create repository 클릭

### 2단계: 로컬에서 원격 추가
```bash
cd "C:\AI BootCamp with Claude\My-Smart-Fridge-PJT"

# SSH 사용 (권장)
git remote add origin git@github.com:YOUR_USERNAME/claude_smart_fridge.git

# 또는 HTTPS 사용
git remote add origin https://github.com/YOUR_USERNAME/claude_smart_fridge.git

# 확인
git remote -v
```

### 3단계: 파일 푸시
```bash
# main 브랜치로 푸시
git branch -M main
git push -u origin main
```

## 🔒 GitHub 인증 설정

### HTTPS 사용하는 경우
```bash
git config --global credential.helper wincred
# 또는
git config --global credential.helper store
```

### SSH 사용하는 경우
```bash
# SSH 키 생성
ssh-keygen -t ed25519 -C "jslim9413@gmail.com"

# SSH 에이전트 시작
eval $(ssh-agent -s)

# 키 추가
ssh-add ~/.ssh/id_ed25519

# GitHub SSH 키 설정
# 1. ~/.ssh/id_ed25519.pub 내용 복사
# 2. https://github.com/settings/keys 접속
# 3. "New SSH key" 클릭
# 4. 키 붙여넣기
```

## ✅ 업로드 후 확인

저장소 생성 후 다음을 확인하세요:

- [ ] 모든 파일이 GitHub에 보입니다
- [ ] README.md 또는 GITHUB_README.md가 표시됩니다
- [ ] 최근 커밋이 표시됩니다
- [ ] `.env` 파일은 업로드되지 않습니다 (.gitignore)

## 📝 저장소 수정

GitHub 웹사이트에서:

1. **설명 추가**
   - Settings → About
   - Description: "AI-powered smart fridge recipe recommendation system"
   - Website: (선택사항)

2. **Topics 추가**
   - ai, recipe, nodejs, openrouter, supabase

3. **README 선택**
   - README.md 또는 GITHUB_README.md 선택

## 🔗 결과 URL

저장소가 생성되면 다음 URL로 접근할 수 있습니다:

```
https://github.com/YOUR_USERNAME/claude_smart_fridge
```

## 💡 팁

- 처음 푸시 전에 `.gitignore`를 확인해서 민감한 파일이 제외되는지 확인하세요
- `.env` 파일은 절대 커밋하지 마세요 (`.gitignore`에 포함됨)
- 대용량 파일(`node_modules` 등)은 자동으로 제외됩니다

## 🆘 문제 해결

### "Permission denied" 오류
```bash
# SSH 설정 확인
ssh -T git@github.com

# SSH 키가 없으면 새로 생성
ssh-keygen -t ed25519 -C "jslim9413@gmail.com"
```

### "Authentication failed" 오류
```bash
# HTTPS 사용하는 경우 토큰 필요
# GitHub Settings → Developer settings → Personal access tokens
# Fine-grained tokens 생성 후 사용

git remote set-url origin https://YOUR_USERNAME:YOUR_TOKEN@github.com/YOUR_USERNAME/claude_smart_fridge.git
```

### 이미 존재하는 저장소
```bash
# 기존 원격 제거
git remote remove origin

# 새로운 원격 추가
git remote add origin https://github.com/YOUR_USERNAME/claude_smart_fridge.git
```

---

**계속되는 문제가 있으면 GitHub 문서를 참고하세요:**
- https://docs.github.com/en/get-started
- https://docs.github.com/en/authentication
