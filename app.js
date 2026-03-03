/**
 * 마음의 날씨 — Mood Weather Canvas
 * Interactive emotion-driven particle canvas
 */

console.log("Mood Weather App Initializing...");

// ─── Canvas Setup ───────────────────────────────────────────────────────────
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
});

// ─── Lerp Helpers ────────────────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
const lerpColor = (c1, c2, t) => {
    const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return [0, 1, 2].reduce((acc, i) => {
        const v = Math.round(lerp(p(c1, i), p(c2, i), t));
        return acc + v.toString(16).padStart(2, '0');
    }, '#');
};

// ─── Vibe Definitions ─────────────────────────────────────────────────────────
const VIBES = {
    love: {
        bg: '#2a0a14',
        bgTarget: '#ffe0ea',
        gravity: -0.02,
        restitution: 0.4,
        label: '💗 LOVE',
        icon: '💗',
        name: 'LOVE',
        density: 1.2,
        audioFreq: 220,    // warm low
        audioDist: 'sine',
        densityGradient: ['#ff8fab', '#ffb3c6', '#ffc2d4'],
        shakeCanvas: false,
    },
    joy: {
        bg: '#e0e0e0',
        bgTarget: '#ffffff',
        gravity: 0.05,
        restitution: 0.9,
        label: '⭐ JOY',
        icon: '⭐',
        name: 'JOY',
        density: 1.5,
        audioFreq: 523,    // bright C5
        audioDist: 'square',
        densityGradient: ['#f72585', '#7209b7', '#4cc9f0'],
        shakeCanvas: false,
    },
    gloomy: {
        bg: '#0d1b2a',
        bgTarget: '#0d1b2a',
        gravity: 0.15,
        restitution: 0.1,
        label: '🌧 GLOOMY',
        icon: '🌧',
        name: 'GLOOMY',
        density: 0.8,
        audioFreq: 110,    // heavy bass
        audioDist: 'sawtooth',
        densityGradient: ['#4a6fa5', '#5b8db8', '#9bb7d4'],
        shakeCanvas: false,
    },
    distressed: {
        bg: '#000000',
        bgTarget: '#000000',
        gravity: 0.25,
        restitution: 0.15,
        label: '⚡ DISTRESSED',
        icon: '⚡',
        name: 'DISTRESSED',
        density: 2,
        audioFreq: 60,     // harsh low
        audioDist: 'sawtooth',
        densityGradient: ['#ff3333', '#ff6600', '#cc0000'],
        shakeCanvas: true,
    },
};

// ─── Emotion Keyword Map ──────────────────────────────────────────────────────
const KEYWORDS = {
    // ── 💗 LOVE ──
    love: [
        // 감정 표현
        '사랑해', '사랑하다', '사랑스러워', '사랑스럽다', '좋아해', '좋아하다',
        '설레', '설레어', '설렘', '두근두근', '두근거려', '두근거린다',
        '보고싶어', '보고싶다', '보고파', '그리워', '그립다', '그리움',
        '포옹하고싶어', '안아줘', '따뜻해', '따뜻하다', '따뜻함',
        '다정해', '다정하다', '달콤해', '달콤하다', '달달해', '달달하다',
        '소중해', '소중하다', '특별해', '특별하다', '순수해', '순수하다',
        '행복할것같아', '너랑있으면', '같이있고싶어', '함께하고싶어',
        '연인', '애인', '커플', '데이트', '고백', '첫사랑', '이끌려',
        // 영어
        'love', 'adore', 'cherish', 'miss you', 'darling', 'sweetheart',
        'affection', 'romantic', 'lovely', 'beloved', 'tender', 'crush',
        'cute', 'sweet', 'warm', 'heart', 'miss', 'fondness',
        // 이모지
        '❤', '🧡', '💛', '💚', '💙', '💜', '💕', '💗', '💓',
        '💞', '💝', '💖', '🥰', '😍', '💋', '🌹', '🌸',
    ],

    // ── ⭐ JOY ──
    joy: [
        // 감정 표현
        '행복', '행복해', '행복하다', '행복감',
        '대박', '대박이다', '대박이야', '완전대박', '진짜대박',
        '좋아', '좋다', '너무좋아', '너무좋다', '정말좋아', '완전좋아',
        '기뻐', '기쁘다', '기쁨', '너무기뻐', '진짜기뻐',
        '신나', '신난다', '신남', '완전신나', '너무신나',
        '즐거워', '즐겁다', '즐거움', '즐겁게',
        '재밌어', '재밌다', '재미있어', '재미있다', '재미있음',
        '최고', '최고야', '최고다', '진짜최고', '완전최고',
        '짱', '짱이다', '짱이야', '완전짱', '너무짱',
        '파티', '신명', '흥', '흥겨워', '흥겹다',
        '웃겨', '웃겼어', '웃음', '깔깔', '하하', '히히',
        '환호', '소리질러', '황홀', '완벽해', '완벽하다',
        '럭키', '운좋아', '고마워', '감사해', '감사합니다',
        '반가워', '반갑다', '축하해', '축하한다', '성공했어', '해냈다', '이겼다',
        // 영어
        'happy', 'joy', 'fun', 'excited', 'amazing', 'awesome', 'great',
        'fantastic', 'wonderful', 'brilliant', 'thrilled', 'celebrate',
        'blessed', 'lucky', 'delighted', 'cheerful', 'elated', 'ecstatic',
        'overjoyed', 'glad', 'pleased', 'wow', 'yay', 'lol', 'haha',
        // 이모지
        '🎉', '🎊', '⭐', '✨', '🌟', '🥳', '😄', '😁', '😆',
        '🎈', '🎇', '🎆', '🌈', '☀️', '😂', '🤩',
    ],

    // ── 🌧 GLOOMY ──
    gloomy: [
        // 감정 표현
        '슬퍼', '슬프다', '슬픔', '너무슬퍼', '너무슬프다',
        '우울', '우울해', '우울하다', '우울증', '우울감',
        '눈물', '눈물이나', '눈물이흘러', '울고싶어', '울고싶다', '울었어',
        '외로워', '외롭다', '외로움', '너무외로워',
        '지쳐', '지쳤어', '지쳤다', '완전지쳐', '너무지쳐',
        '피곤해', '피곤하다', '피곤함', '너무피곤해',
        '무기력', '무기력해', '무기력하다', '아무것도하기싫어',
        '허전', '허전해', '허전하다', '공허', '공허해', '공허하다',
        '쓸쓸', '쓸쓸해', '쓸쓸하다', '적적해',
        '그늘', '어두워', '어둡다', '침울', '침울해',
        '기운없어', '의욕없어', '힘없어', '무너질것같아',
        '이별', '헤어졌어', '헤어졌다', '실연', '그게아파',
        '비오는', '비가와', '빗소리', '먹구름',
        // 영어
        'sad', 'unhappy', 'gloomy', 'depressed', 'lonely', 'melancholy',
        'sorrowful', 'tearful', 'heartbroken', 'miserable', 'down',
        'blue', 'dull', 'empty', 'hopeless', 'tired', 'exhausted',
        'weary', 'numb', 'lost', 'defeated', 'gray', 'cry', 'tears',
        // 이모지
        '😢', '😔', '💧', '🌧', '😞', '☁️', '😟', '🥺',
        '😣', '💔', '🌑', '🖤',
    ],

    // ── ⚡ DISTRESSED ──
    distressed: [
        // 감정 표현
        '힘들어', '힘들다', '너무힘들어', '너무힘들다', '정말힘들어',
        '아파', '아프다', '너무아파', '너무아프다', '너무힘들고아파',
        '괴로워', '괴롭다', '괴로움', '너무괴로워', '너무괴롭다',
        '불안', '불안해', '불안하다', '불안감', '너무불안해',
        '공황', '공황발작', '패닉', '패닉온다',
        '무서워', '무섭다', '두려워', '두렵다', '겁나', '겁난다',
        '짜증', '짜증나', '짜증난다', '짜증스러워', '엄청짜증나',
        '화나', '화났어', '화가나', '열받아', '열받는다',
        '분노', '분노해', '분노한다', '폭발할것같아',
        '답답해', '답답하다', '숨막혀', '숨막힌다',
        '막막해', '막막하다', '막막함',
        '싫어', '싫다', '진짜싫어', '너무싫어',
        '미치겠어', '미치겠다', '미칠것같아', '미쳐',
        '망했어', '망했다', '망함', '최악이야', '최악이다',
        '절망', '절망해', '포기하고싶어', '다죽겠어',
        '스트레스', '스트레스받아', '스트레스쌓여',
        '참을수없어', '못참겠어', '너무힘들어서울것같아',
        // 영어
        'anxious', 'panic', 'scared', 'terrified', 'angry', 'furious',
        'rage', 'hate', 'stressed', 'overwhelmed', 'desperate', 'dread',
        'horrified', 'frantic', 'awful', 'terrible', 'unbearable', 'fear',
        'breaking down', 'can\'t take it', 'losing it',
        // 이모지
        '😰', '😡', '💢', '🔥', '😤', '😩', '😱', '😥',
        '🤯', '⚡', '😫', '🌪️', '💀', '🖕',
    ],
};

// ─── State ────────────────────────────────────────────────────────────────────
let currentVibe = 'gloomy';
let targetVibe = 'gloomy';
let bgColor = VIBES.gloomy.bg;

let particles = [];
let mouse = { x: W / 2, y: H / 2 };
let shakeOffset = { x: 0, y: 0 };

let typingSpeed = 0;          // chars per second (clamped 0–10)
let lastCharTime = Date.now();
let charCount = 0;
let isComposing = false;       // Korean/Japanese IME guard

let transitionT = 0;         // 0→1 lerp between vibes
let prevBg = VIBES.gloomy.bg;
let nextBg = VIBES.gloomy.bg;

// ─── Audio Setup ─────────────────────────────────────────────────────────────
let audioCtx = null;
let oscillator = null;
let gainNode = null;
let audioOn = false;

const audioBtn = document.getElementById('audio-toggle');

audioBtn.addEventListener('click', () => {
    if (!audioCtx) initAudio();
    audioOn = !audioOn;
    audioBtn.textContent = audioOn ? '🔊' : '🔇';
    if (gainNode) gainNode.gain.setTargetAtTime(audioOn ? 0.04 : 0, audioCtx.currentTime, 0.3);
});

function initAudio() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    oscillator = audioCtx.createOscillator();
    oscillator.type = VIBES[currentVibe].audioDist;
    oscillator.frequency.setValueAtTime(VIBES[currentVibe].audioFreq, audioCtx.currentTime);
    oscillator.connect(gainNode);
    oscillator.start();
}

function updateAudio(vibe) {
    if (!audioCtx || !oscillator) return;
    const v = VIBES[vibe];
    oscillator.frequency.setTargetAtTime(v.audioFreq, audioCtx.currentTime, 0.8);
    oscillator.type = v.audioDist;
}

// ─── Emotion Analysis ─────────────────────────────────────────────────────────
function analyzeEmotion(text) {
    const lower = text.toLowerCase();
    // 공백 제거 버전도 함께 검색 → '힘 들어', '너무 좋아' 등 변형도 매칭
    const compressed = lower.replace(/\s+/g, '');

    const scores = { love: 0, joy: 0, gloomy: 0, distressed: 0 };

    for (const [vibe, words] of Object.entries(KEYWORDS)) {
        for (const word of words) {
            const w = word.toLowerCase();
            const wc = w.replace(/\s+/g, '');

            // 원문 검색
            let idx = 0;
            while ((idx = lower.indexOf(w, idx)) !== -1) {
                scores[vibe]++;
                idx += w.length;
            }
            // 공백 제거 버전 검색 (원문에서 못 잡은 경우 추가 점수)
            if (wc !== w) {
                let idx2 = 0;
                while ((idx2 = compressed.indexOf(wc, idx2)) !== -1) {
                    scores[vibe] += 0.5; // 부분 가중치
                    idx2 += wc.length;
                }
            }
        }
    }

    // 매칭된 키워드가 없으면 현재 바이브 유지
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    if (total === 0) return currentVibe;

    return Object.entries(scores).reduce((a, b) => b[1] > a[1] ? b : a)[0];
}

// ─── Typing Speed Tracker ────────────────────────────────────────────────────
const input = document.getElementById('mood-input');

// 100자 제한
input.setAttribute('maxlength', '100');

// IME 조합 시작/종료 감지 (한국어, 일본어 등)
input.addEventListener('compositionstart', () => { isComposing = true; });
input.addEventListener('compositionend', () => {
    isComposing = false;
    // 조합 완료 시 파티클 한 번만 생성
    const density = Math.min(2, VIBES[targetVibe].density);
    spawnTextChar('char', density);
});

input.addEventListener('input', (e) => {
    // IME 조합 중에는 파티클 생성 및 감정 분석 건너뜀
    if (isComposing) return;

    const now = Date.now();
    const delta = (now - lastCharTime) / 1000;
    lastCharTime = now;

    charCount++;
    // clamp: delta가 0에 가까울 때 폭주 방지, 최대 속도 10으로 제한
    if (delta > 0.01 && delta < 2) {
        const rawSpeed = Math.min(10, 1 / delta);
        typingSpeed = lerp(typingSpeed, rawSpeed, 0.25);
    }

    const text = e.target.value;
    const newVibe = analyzeEmotion(text);

    if (newVibe !== targetVibe) {
        prevBg = bgColor;
        nextBg = VIBES[newVibe].bgTarget;
        transitionT = 0;
        targetVibe = newVibe;
        updateAudio(newVibe);
        updateVibeUI(newVibe);
    }

    // 파티클 생성 — density 최대 2로 제한해 프레임드랍 방지
    const density = Math.min(2, VIBES[targetVibe].density + typingSpeed * 0.08);
    spawnTextChar(e.data || 'a', density);
});

// ─── Vibe UI ─────────────────────────────────────────────────────────────────
const vibeLabel = document.getElementById('vibe-label');
const vibeName = document.getElementById('vibe-name');
const vibeIcon = document.getElementById('vibe-icon');
const densityFill = document.getElementById('density-fill');

function updateVibeUI(vibe) {
    const v = VIBES[vibe];

    // Body class
    document.body.className = `vibe-${vibe}`;

    // Label
    vibeIcon.textContent = v.icon;
    vibeName.textContent = v.name;

    // Input border/glow
    const colors = v.densityGradient;
    densityFill.style.background = `linear-gradient(90deg, ${colors[0]}, ${colors[1]})`;

    // Label colors
    if (vibe === 'joy') {
        vibeLabel.style.color = '#333';
        vibeLabel.style.background = 'rgba(255,255,255,0.7)';
        vibeLabel.style.borderColor = 'rgba(0,0,0,0.12)';
        document.getElementById('prompt-text').style.color = 'rgba(0,0,0,0.45)';
        document.getElementById('hint').style.color = 'rgba(0,0,0,0.3)';
        input.style.color = '#222';
        input.style.background = 'rgba(0,0,0,0.05)';
        input.style.borderColor = 'rgba(0,0,0,0.15)';
    } else {
        vibeLabel.style.color = '#fff';
        vibeLabel.style.background = 'rgba(255,255,255,0.12)';
        vibeLabel.style.borderColor = 'rgba(255,255,255,0.18)';
        document.getElementById('prompt-text').style.color = 'rgba(255,255,255,0.5)';
        document.getElementById('hint').style.color = 'rgba(255,255,255,0.3)';
        input.style.color = '#fff';
        input.style.background = 'rgba(255,255,255,0.07)';
        input.style.borderColor = 'rgba(255,255,255,0.15)';
    }
}

// ─── Particle Base Class ─────────────────────────────────────────────────────
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6 - 2;
        this.life = 1;
        this.decay = 0.008 + Math.random() * 0.012;
        this.size = 6 + Math.random() * 10;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.15;
    }

    update(gravity, restitution) {
        this.vy += gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.angle += this.spin;
        this.life -= this.decay;

        // Floor bounce
        if (this.y > H - this.size) {
            this.y = H - this.size;
            this.vy *= -restitution;
            this.vx *= 0.8;
        }
        // Ceiling for love (negative gravity)
        if (this.y < this.size) {
            this.y = this.size;
            this.vy *= -restitution;
        }
        // Walls
        if (this.x < this.size) { this.x = this.size; this.vx *= -0.7; }
        if (this.x > W - this.size) { this.x = W - this.size; this.vx *= -0.7; }
    }

    isDead() { return this.life <= 0; }
}

// ─── Love Particle (heart) ────────────────────────────────────────────────────
class LoveParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        this.palette = ['#ff8fab', '#ffb3c6', '#ff4d6d', '#ffc2d4', '#ffe4e1', '#c9184a'];
        this.color = this.palette[Math.floor(Math.random() * this.palette.length)];
        this.size = 8 + Math.random() * 14;
        this.decay = 0.005 + Math.random() * 0.008;
        this.vy = (Math.random() - 0.8) * 4; // mostly upward
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.03 + Math.random() * 0.04;
        this.type = Math.random() < 0.5 ? 'heart' : 'circle';
    }

    draw() {
        this.wobble += this.wobbleSpeed;
        const sx = this.x + Math.sin(this.wobble) * 1.5;
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;

        if (this.type === 'heart') {
            drawHeart(ctx, sx, this.y, this.size * 0.5);
        } else {
            ctx.beginPath();
            ctx.arc(sx, this.y, this.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

function drawHeart(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.4);
    ctx.bezierCurveTo(x - r * 2, y - r * 0.8, x - r * 2, y + r * 1.3, x, y + r * 1.8);
    ctx.bezierCurveTo(x + r * 2, y + r * 1.3, x + r * 2, y - r * 0.8, x, y + r * 0.4);
    ctx.fill();
}

// ─── Joy Particle (star/burst) ────────────────────────────────────────────────
class JoyParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        const palette = ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0', '#f8961e', '#f9c74f'];
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.size = 6 + Math.random() * 12;
        this.decay = 0.006 + Math.random() * 0.01;
        this.vy = -(4 + Math.random() * 8);
        this.vx = (Math.random() - 0.5) * 12;
        this.points = Math.random() < 0.5 ? 5 : 4;
        this.trail = [];
    }

    draw() {
        this.trail.push({ x: this.x, y: this.y, life: this.life });
        if (this.trail.length > 5) this.trail.shift();

        // Draw trail
        ctx.save();
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            ctx.globalAlpha = (t.life * i) / this.trail.length * 0.4;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        drawStar(ctx, 0, 0, this.size * 0.5, this.size, this.points);
        ctx.fill();
        ctx.restore();
    }
}

function drawStar(ctx, x, y, inner, outer, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const ang = (i * Math.PI) / points - Math.PI / 2;
        i === 0 ? ctx.moveTo(x + r * Math.cos(ang), y + r * Math.sin(ang))
            : ctx.lineTo(x + r * Math.cos(ang), y + r * Math.sin(ang));
    }
    ctx.closePath();
}

// ─── Gloomy Particle (raindrop / line) ───────────────────────────────────────
class GloomyParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        const palette = ['#4a6fa5', '#5b8db8', '#9bb7d4', '#aed0ee', '#7599bb'];
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.x = x || Math.random() * W;
        this.y = y || -20;
        this.vx = -0.5 + Math.random() * 1;
        this.vy = 4 + Math.random() * 6;
        this.len = 10 + Math.random() * 30;
        this.size = 1 + Math.random() * 2;
        this.decay = 0.005 + Math.random() * 0.01;
        this.life = 1;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life * 0.7;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size;
        ctx.lineCap = 'round';
        const grad = ctx.createLinearGradient(this.x, this.y - this.len, this.x, this.y);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, this.color);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.len);
        ctx.lineTo(this.x + this.vx * 3, this.y);
        ctx.stroke();
        ctx.restore();
    }
}

// ─── Distressed Particle (sharp triangle shard) ───────────────────────────────
class DistressedParticle extends Particle {
    constructor(x, y) {
        super(x, y);
        const palette = ['#ff3333', '#ff6600', '#cc0000', '#ff0044', '#880000', '#ff8800'];
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.size = 5 + Math.random() * 15;
        this.vy = -3 - Math.random() * 5;
        this.vx = (Math.random() - 0.5) * 10;
        this.decay = 0.008 + Math.random() * 0.015;
        this.spin = (Math.random() - 0.5) * 0.3;
        this.type = Math.floor(Math.random() * 3); // 0=shard, 1=line, 2=cross
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        if (this.type === 0) {
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.lineTo(this.size * 0.5, this.size * 0.5);
            ctx.lineTo(-this.size * 0.5, this.size * 0.5);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 1) {
            ctx.beginPath();
            ctx.moveTo(-this.size, 0);
            ctx.lineTo(this.size, 0);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(-this.size * 0.7, -this.size * 0.7);
            ctx.lineTo(this.size * 0.7, this.size * 0.7);
            ctx.moveTo(this.size * 0.7, -this.size * 0.7);
            ctx.lineTo(-this.size * 0.7, this.size * 0.7);
            ctx.stroke();
        }
        ctx.restore();
    }
}

// ─── Spawn from Char ──────────────────────────────────────────────────────────
function spawnTextChar(char, density = 1) {
    if (!char) return;

    // Spawn from input center with slight randomness
    const cx = W / 2 + (Math.random() - 0.5) * 200;
    const cy = H / 2 + (Math.random() - 0.5) * 60;
    const count = Math.ceil(density * (2 + Math.random() * 3));

    for (let i = 0; i < count; i++) {
        const px = cx + (Math.random() - 0.5) * 120;
        const py = cy + (Math.random() - 0.5) * 40;
        particles.push(makeParticle(targetVibe, px, py));
    }

    // Cap particles — 300으로 낮춰 CPU 부하 방지
    const MAX = 300;
    if (particles.length > MAX) particles.splice(0, particles.length - MAX);
}

function makeParticle(vibe, x, y) {
    switch (vibe) {
        case 'love': return new LoveParticle(x, y);
        case 'joy': return new JoyParticle(x, y);
        case 'gloomy': return new GloomyParticle(x, y);
        case 'distressed': return new DistressedParticle(x, y);
        default: return new GloomyParticle(x, y);
    }
}

// ─── Mouse Interaction (Love Heart Ring) ─────────────────────────────────────
canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;

    if (targetVibe === 'love' && Math.random() < 0.25) {
        const p = new LoveParticle(
            mouse.x + (Math.random() - 0.5) * 30,
            mouse.y + (Math.random() - 0.5) * 30,
        );
        p.size = 6 + Math.random() * 8;
        p.vy = -1 - Math.random() * 2;
        p.decay = 0.012;
        particles.push(p);
    }

    if (targetVibe === 'joy' && Math.random() < 0.2) {
        const p = new JoyParticle(
            mouse.x + (Math.random() - 0.5) * 20,
            mouse.y + (Math.random() - 0.5) * 20,
        );
        p.vy = -3 - Math.random() * 4;
        particles.push(p);
    }
});

// ─── Ambient Rain for Gloomy ──────────────────────────────────────────────────
let ambientTimer = 0;

function spawnAmbient() {
    if (targetVibe === 'gloomy') {
        // 최대 3개로 제한 — typingSpeed 의존 제거로 폭주 방지
        const count = Math.min(3, 1 + Math.floor(typingSpeed * 0.2));
        for (let i = 0; i < count; i++) {
            particles.push(new GloomyParticle(Math.random() * W, -20));
        }
    }
}

// ─── Canvas Shake ─────────────────────────────────────────────────────────────
function updateShake() {
    if (VIBES[targetVibe].shakeCanvas) {
        shakeOffset.x = (Math.random() - 0.5) * 5;
        shakeOffset.y = (Math.random() - 0.5) * 5;
    } else {
        shakeOffset.x *= 0.85;
        shakeOffset.y *= 0.85;
    }
}

// ─── Background Decorative Elements ─────────────────────────────────────────
function drawBackground() {
    // Lerp background color
    if (transitionT < 1) {
        transitionT += 0.02;
        bgColor = lerpColor(prevBg, nextBg, Math.min(transitionT, 1));
    }

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    // Subtle vignette
    const cx = W / 2, cy = H / 2;
    const maxR = Math.sqrt(cx * cx + cy * cy);
    const vign = ctx.createRadialGradient(cx, cy, maxR * 0.3, cx, cy, maxR);
    vign.addColorStop(0, 'rgba(0,0,0,0)');
    vign.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vign;
    ctx.fillRect(0, 0, W, H);

    // Love: soft petal glow background
    if (targetVibe === 'love') {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.4);
        g.addColorStop(0, 'rgba(255,180,200,0.12)');
        g.addColorStop(1, 'rgba(255,180,200,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }
}

// ─── Typing Density Bar ───────────────────────────────────────────────────────
function updateDensityBar() {
    typingSpeed *= 0.97; // decay
    const pct = Math.min(100, typingSpeed * 8);
    densityFill.style.width = pct + '%';
}

// ─── Face Expressions Drawing ────────────────────────────────────────────────
const faceCanvas = document.getElementById('face-canvas');
const fctx = faceCanvas.getContext('2d');

function drawFace(vibe) {
    if (!fctx) return;
    fctx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
    fctx.save();
    fctx.translate(30, 20); // Center in 60x40

    const color = (vibe === 'joy') ? '#333' : '#fff';
    fctx.strokeStyle = color;
    fctx.fillStyle = color;
    fctx.lineWidth = 2.5;
    fctx.lineCap = 'round';

    // Eyes
    const eyeOffset = 8;
    const eyeY = -2;

    if (vibe === 'love') {
        // Smile eyes
        drawEye(eyeOffset, eyeY, 'smile');
        drawEye(-eyeOffset, eyeY, 'smile');
        // Sweet smile
        fctx.beginPath();
        fctx.arc(0, 4, 6, 0.2 * Math.PI, 0.8 * Math.PI);
        fctx.stroke();
    } else if (vibe === 'joy') {
        // Big laughing eyes
        drawEye(eyeOffset, eyeY, 'joy');
        drawEye(-eyeOffset, eyeY, 'joy');
        // Wide laugh
        fctx.beginPath();
        fctx.ellipse(0, 6, 8, 5, 0, 0, Math.PI);
        fctx.stroke();
        fctx.fill();
    } else if (vibe === 'gloomy') {
        // Downcast eyes
        drawEye(eyeOffset, eyeY, 'sad');
        drawEye(-eyeOffset, eyeY, 'sad');
        // Crying mouth
        fctx.beginPath();
        fctx.arc(0, 10, 5, 1.1 * Math.PI, 1.9 * Math.PI);
        fctx.stroke();
        // Tear
        fctx.fillStyle = '#4cc9f0';
        fctx.beginPath();
        fctx.arc(eyeOffset + 2, eyeY + 6 + Math.sin(Date.now() * 0.005) * 2, 2, 0, Math.PI * 2);
        fctx.fill();
    } else if (vibe === 'distressed') {
        // Shaking angry eyes
        const sx = Math.sin(Date.now() * 0.05) * 1.5;
        drawEye(eyeOffset + sx, eyeY, 'angry');
        drawEye(-eyeOffset + sx, eyeY, 'angry');
        // Shaky mouth
        fctx.beginPath();
        fctx.moveTo(-6, 8 + Math.random() * 2);
        fctx.lineTo(-2, 6 + Math.random() * 2);
        fctx.lineTo(2, 8 + Math.random() * 2);
        fctx.lineTo(6, 6 + Math.random() * 2);
        fctx.stroke();
    }

    fctx.restore();
}

function drawEye(x, y, type) {
    fctx.save();
    fctx.translate(x, y);
    fctx.beginPath();
    if (type === 'smile') {
        fctx.arc(0, 2, 3, 1.1 * Math.PI, 1.9 * Math.PI);
    } else if (type === 'joy') {
        fctx.moveTo(-3, 0); fctx.lineTo(0, -3); fctx.lineTo(3, 0);
    } else if (type === 'sad') {
        fctx.moveTo(-3, -2); fctx.lineTo(3, 0);
    } else if (type === 'angry') {
        fctx.moveTo(-3, -2); fctx.lineTo(3, 2);
    }
    fctx.stroke();
    fctx.restore();
}

// ─── Main Loop ────────────────────────────────────────────────────────────────
let lastFrame = 0;
const FPS_CAP = 60;

function loop(timestamp) {
    requestAnimationFrame(loop);

    const delta = timestamp - lastFrame;
    if (delta < 1000 / FPS_CAP) return;
    lastFrame = timestamp;

    ctx.save();
    ctx.translate(shakeOffset.x, shakeOffset.y);

    drawBackground();
    drawFace(targetVibe);

    const v = VIBES[targetVibe];

    // Ambient spawning — 6프레임마다로 늦춰 부하 감소
    ambientTimer++;
    if (ambientTimer % 6 === 0) spawnAmbient();

    // Update & draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update(v.gravity, v.restitution);
        p.draw();
        if (p.isDead()) particles.splice(i, 1);
    }

    ctx.restore();

    updateShake();
    updateDensityBar();
    currentVibe = targetVibe;
}

// ─── Init ─────────────────────────────────────────────────────────────────────
updateVibeUI('gloomy');
requestAnimationFrame(loop);

// Auto-focus input
input.focus();

// Seed a few particles for initial visual interest
setTimeout(() => {
    for (let i = 0; i < 20; i++) {
        particles.push(new GloomyParticle(Math.random() * W, -20 - Math.random() * 200));
    }
}, 400);

// Force resize once on startup
window.dispatchEvent(new Event('resize'));

