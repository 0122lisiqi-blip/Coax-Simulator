// 游戏类型定义

// 性别选项
export type Gender = 'girlfriend' | 'boyfriend';

// 声音类型
export type VoiceType = 
  | 'gentle_female'    // 温柔女声
  | 'domineering_female' // 霸道御姐
  | 'cute_female'      // 可爱软妹
  | 'deep_male'        // 低沉男声
  | 'gentle_male';     // 温柔男声

// 预设场景
export interface Scenario {
  id: string;
  title: string;
  description: string;
}

// 选项类型
export interface Option {
  id: string;
  text: string;
  scoreChange: number;      // 分值变化
  isGood: boolean;          // 是否为加分选项
  analysis: string;         // 解析说明
}

// 消息类型
export interface Message {
  id: string;
  role: 'partner' | 'user'; // 对方或用户
  content: string;
  options?: Option[];       // 对方消息附带的选项
  selectedOption?: Option;  // 用户选择的选项
  audioUrl?: string;        // 语音URL
  isPlaying?: boolean;      // 是否正在播放语音
  timestamp: number;
}

// 好感度等级
export type MoodLevel = 'furious' | 'angry' | 'softening' | 'almost_happy' | 'happy';

// 游戏状态
export interface GameState {
  // 设置阶段
  gender: Gender | null;
  voiceType: VoiceType | null;
  scenario: Scenario | null;
  
  // 游戏进行中
  messages: Message[];
  currentScore: number;
  currentRound: number;
  maxRounds: number;
  isLoading: boolean;       // 等待AI生成
  loadingText: string;      // 加载提示文字
  
  // 游戏结束
  gameOver: boolean;
  isWin: boolean;
}

// 初始好感度
export const INITIAL_SCORE = 20;
// 胜利条件
export const WIN_SCORE = 80;
// 失败条件
export const LOSE_SCORE = -50;
// 最大轮次
export const MAX_ROUNDS = 10;

// 根据好感度获取情绪等级
export function getMoodLevel(score: number): MoodLevel {
  if (score <= 0) return 'furious';
  if (score <= 30) return 'angry';
  if (score <= 60) return 'softening';
  if (score < 80) return 'almost_happy';
  return 'happy';
}

// 获取情绪描述
export function getMoodDescription(level: MoodLevel): string {
  switch (level) {
    case 'furious': return '非常生气';
    case 'angry': return '还在生气';
    case 'softening': return '开始软化';
    case 'almost_happy': return '快被哄好了';
    case 'happy': return '原谅你了';
  }
}

// 预设场景列表
export const SCENARIOS: Scenario[] = [
  {
    id: 'forgot_anniversary',
    title: '忘记纪念日',
    description: '今天是你们在一起的三周年，你完全忘了'
  },
  {
    id: 'late_night_gaming',
    title: '深夜不回消息',
    description: '你昨晚打游戏到凌晨3点，对方给你发了十几条消息，你一条都没回'
  },
  {
    id: 'chatting_with_other',
    title: '被发现和异性聊天',
    description: '对方看见你和异性朋友的聊天记录'
  },
  {
    id: 'lost_the_cat',
    title: '把对方的猫弄丢了',
    description: '你帮对方照顾猫的时候，猫跑了'
  },
  {
    id: 'embarrassed_in_public',
    title: '当众让对方没面子',
    description: '你在朋友聚会上开了一个过分的玩笑'
  }
];

// 声音选项列表
export const VOICE_OPTIONS: { id: VoiceType; label: string; speaker: string }[] = [
  { id: 'gentle_female', label: '温柔女声', speaker: 'zh_female_xiaohe_uranus_bigtts' },
  { id: 'domineering_female', label: '霸道御姐', speaker: 'zh_female_mizai_saturn_bigtts' },
  { id: 'cute_female', label: '可爱软妹', speaker: 'saturn_zh_female_keainvsheng_tob' },
  { id: 'deep_male', label: '低沉男声', speaker: 'zh_male_m191_uranus_bigtts' },
  { id: 'gentle_male', label: '温柔男声', speaker: 'zh_male_taocheng_uranus_bigtts' }
];
