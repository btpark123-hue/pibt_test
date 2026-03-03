# 🌤️ 마음의 날씨 (Mood Weather Canvas)

사용자의 입력 텍스트에서 감정을 분석하여 실시간으로 화면의 '바이브(Vibe)'를 변환하는 인터랙티브 캔버스 프로그램입니다.

![Mood Weather Preview](https://via.placeholder.com/800x450.png?text=Mood+Weather+Canvas+Preview)

## ✨ 주요 기능

- **실시간 감정 분석**: 입력되는 텍스트의 키워드를 분석하여 4가지 감정 상태([Love], [Joy], [Gloomy], [Distressed])로 자동 전환됩니다.
- **인터랙티브 파티클 시스템**: 각 감정에 최적화된 물리 법칙(중력, 탄성)과 파티클 효과가 적용됩니다.
- **감정 얼굴 표정**: 바이브 레이블 하단에 현재 감정을 나타내는 애니메이션 얼굴이 표시됩니다.
- **동적 오디오**: 감정 상태에 따라 배경음의 톤과 파형이 변화합니다. (오른쪽 상단 스피커 아이콘으로 활성화)
- **부드러운 전환**: 모든 배경색과 설정값은 `lerp`를 활용해 부드럽게 보간됩니다.

## 🌈 4가지 바이브 (Mood States)

1. **[Love]**: 핑크/크림 배경, 위로 떠오르는 하트 파티클, 미소 짓는 얼굴.
2. **[Joy]**: 화이트 배경, 통통 튀는 별 모양 폭죽, 환하게 웃는 얼굴.
3. **[Gloomy]**: 딥 네이비 배경, 아래로 떨어지는 빗줄기, 우는 얼굴.
4. **[Distressed]**: 블랙 배경, 화면 진동 및 날카로운 삼각형 파편, 찡그린 얼굴.

## 🚀 시작하기

### 설치 및 실행

이 프로젝트는 [Vite](https://vitejs.dev/)를 사용하여 로컬 서버를 구동합니다.

```bash
# 의존성 설치
npm install

# 로컬 개발 서버 실행
npm run dev
```

### 기술 스택
- HTML5 Canvas & Javascript (Vanilla)
- Web Audio API
- CSS3 (Glassmorphism & Animations)

## 📝 라이선스
MIT License
