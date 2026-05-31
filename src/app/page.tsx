'use client';

import { useState, useCallback, useEffect } from 'react';
import { GameProvider, useGame } from '@/contexts/GameContext';
import LandingPage from '@/components/game/LandingPage';
import GenderSelect from '@/components/game/GenderSelect';
import ScenarioSelect from '@/components/game/ScenarioSelect';
import VoiceSelect from '@/components/game/VoiceSelect';
import { GamePlay } from '@/components/game/GamePlay';
import { GameEnd } from '@/components/game/GameEnd';
import { Gender, VoiceType, Scenario, Option, Message, getMoodLevel, WIN_SCORE, LOSE_SCORE, MAX_ROUNDS } from '@/types/game';

// 游戏阶段类型
type GamePhase = 'landing' | 'gender' | 'scenario' | 'voice' | 'playing' | 'ended';

// 提示类型
type RecordToast = {
  show: boolean;
  message: string;
  type: 'success' | 'info';
} | null;

// 主游戏组件
function GameContent() {
  const { state, dispatch, setGender, setVoiceType, setScenario, addMessage, selectOption, updateScore, setLoading, setAudioUrl, checkGameEnd, resetGame } = useGame();
  
  const [phase, setPhase] = useState<GamePhase>('landing');
  const [finalMessage, setFinalMessage] = useState('');
  const [finalAudioUrl, setFinalAudioUrl] = useState<string | undefined>();
  const [conversationHistory, setConversationHistory] = useState<{ role: string; content: string }[]>([]);
  const [pendingOptions, setPendingOptions] = useState<Option[] | null>(null);
  const [currentMessageId, setCurrentMessageId] = useState<string | null>(null);
  const [recordToast, setRecordToast] = useState<RecordToast>(null);
  const [currentUser, setCurrentUser] = useState<{ id: number; username: string } | null>(null);
  
  // 获取当前登录用户
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
    
    // 监听登录状态变化
    const handleAuthChange = () => {
      const user = localStorage.getItem('user');
      if (user) {
        try {
          setCurrentUser(JSON.parse(user));
        } catch {
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
    };
    
    window.addEventListener('userAuthChanged', handleAuthChange);
    return () => window.removeEventListener('userAuthChanged', handleAuthChange);
  }, []);
  
  // 自动隐藏提示
  useEffect(() => {
    if (recordToast) {
      const timer = setTimeout(() => setRecordToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [recordToast]);
  
  // 生成唯一ID
  const generateId = () => `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // 处理性别选择
  const handleGenderSelect = useCallback((gender: Gender) => {
    setGender(gender);
    setPhase('scenario');
  }, [setGender]);
  
  // 处理场景选择
  const handleScenarioSelect = useCallback((scenario: Scenario) => {
    setScenario(scenario);
    setPhase('voice');
  }, [setScenario]);
  
  // 处理声音选择
  const handleVoiceSelect = useCallback((voiceType: VoiceType) => {
    setVoiceType(voiceType);
    setPhase('playing');
  }, [setVoiceType]);
  
  // 开始游戏（生成第一条消息）
  const handleStartGame = useCallback(async () => {
    if (!state.scenario || !state.gender) return;
    
    setLoading(true, '正在准备对话...');
    
    try {
      // 调用LLM生成第一条消息（带超时）
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);
      
      let response;
      try {
        response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenario: state.scenario.description,
            gender: state.gender,
            moodLevel: getMoodLevel(state.currentScore),
            currentScore: state.currentScore,
            conversationHistory: [],
            isFirstMessage: true
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
      } catch (fetchError) {
        clearTimeout(timeoutId);
        throw new Error(fetchError instanceof Error && fetchError.name === 'AbortError' 
          ? '请求超时，请重试' 
          : '网络错误，请重试');
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      const messageId = generateId();
      setCurrentMessageId(messageId);
      
      // 创建消息
      const message: Message = {
        id: messageId,
        role: 'partner',
        content: data.reply || '你居然还知道回来？',
        options: data.options || [],
        timestamp: Date.now()
      };
      
      addMessage(message);
      
      // 更新对话历史
      setConversationHistory([
        { role: 'assistant', content: data.reply }
      ]);
      
      // 生成语音
      if (state.voiceType) {
        generateTTS(messageId, data.reply, state.voiceType, getMoodLevel(state.currentScore));
      }
      
    } catch (error) {
      console.error('Start game error:', error);
      // 使用默认消息
      const defaultMessage: Message = {
        id: generateId(),
        role: 'partner',
        content: '你居然还知道回来？',
        options: getDefaultOptions(),
        timestamp: Date.now()
      };
      addMessage(defaultMessage);
    } finally {
      setLoading(false);
    }
  }, [state.scenario, state.gender, state.currentScore, state.voiceType, addMessage, setLoading]);
  
  // 处理选项选择
  const handleSelectOption = useCallback(async (option: Option) => {
    if (!currentMessageId || !state.gender || !state.voiceType) return;
    
    // 记录用户选择
    selectOption(currentMessageId, option);
    
    // 更新分数
    updateScore(option.scoreChange);
    
    // 添加用户回复消息
    const userMessageId = generateId();
    const userMessage: Message = {
      id: userMessageId,
      role: 'user',
      content: option.text,
      selectedOption: option,
      timestamp: Date.now()
    };
    addMessage(userMessage);
    
    // 检查游戏是否结束
    const newScore = state.currentScore + option.scoreChange;
    const newRound = state.currentRound + 1;
    
    if (newScore >= WIN_SCORE || newScore <= LOSE_SCORE || newRound >= MAX_ROUNDS) {
      // 游戏结束
      await handleGameEnd(newScore >= WIN_SCORE);
      return;
    }
    
    // 继续游戏，生成下一轮
    setLoading(true, '正在思考...');
    
    try {
      // 更新对话历史
      const newHistory = [
        ...conversationHistory,
        { role: 'user', content: option.text },
      ];
      
      // 调用LLM生成下一轮（带超时）
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);
      
      let response;
      try {
        response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenario: state.scenario?.description,
            gender: state.gender,
            moodLevel: getMoodLevel(newScore),
            currentScore: newScore,
            conversationHistory: newHistory,
            isFirstMessage: false
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
      } catch (fetchError) {
        clearTimeout(timeoutId);
        throw new Error(fetchError instanceof Error && fetchError.name === 'AbortError' 
          ? '请求超时，请重试' 
          : '网络错误，请重试');
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      const messageId = generateId();
      setCurrentMessageId(messageId);
      
      // 创建对方回复消息
      const partnerMessage: Message = {
        id: messageId,
        role: 'partner',
        content: data.reply || '...',
        options: data.options || [],
        timestamp: Date.now()
      };
      
      addMessage(partnerMessage);
      
      // 更新对话历史
      setConversationHistory([
        ...newHistory,
        { role: 'assistant', content: data.reply }
      ]);
      
      // 生成语音
      generateTTS(messageId, data.reply, state.voiceType, getMoodLevel(newScore));
      
    } catch (error) {
      console.error('Generate next round error:', error);
      // 使用默认消息
      const defaultMessage: Message = {
        id: generateId(),
        role: 'partner',
        content: '...',
        options: getDefaultOptions(),
        timestamp: Date.now()
      };
      addMessage(defaultMessage);
    } finally {
      setLoading(false);
    }
  }, [currentMessageId, state, selectOption, updateScore, addMessage, setLoading, conversationHistory]);
  
  // 处理游戏结束
  const handleGameEnd = useCallback(async (isWin: boolean) => {
    setLoading(true, '正在生成结束语...');
    
    // 直接设置游戏结束状态
    dispatch({ type: 'END_GAME', payload: { isWin } });
    
    try {
      // 生成结束语
      const endMessage = isWin 
        ? '好吧好吧，我就原谅你了~下次可不能再这样了哦！'
        : '算了，你根本就不在乎我...我不想理你了。';
      
      setFinalMessage(endMessage);
      
      // 生成结束语音
      if (state.voiceType) {
        const audioUrl = await generateTTS('end', endMessage, state.voiceType, isWin ? 'happy' : 'furious');
        setFinalAudioUrl(audioUrl);
      }
      
      // 保存游戏记录
      if (currentUser && state.scenario) {
        try {
          const response = await fetch('/api/records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: currentUser.id,
              scenario: state.scenario.title,
              final_score: state.currentScore,
              result: isWin ? '通关' : '失败'
            })
          });
          
          const data = await response.json();
          if (data.success) {
            setRecordToast({ show: true, message: '您的游戏记录已保存', type: 'success' });
          } else {
            setRecordToast({ show: true, message: '登录后可保存你的游戏记录', type: 'info' });
          }
        } catch {
          setRecordToast({ show: true, message: '登录后可保存你的游戏记录', type: 'info' });
        }
      } else {
        setRecordToast({ show: true, message: '登录后可保存你的游戏记录', type: 'info' });
      }
      
      setPhase('ended');
    } catch (error) {
      console.error('Game end error:', error);
      setFinalMessage(isWin ? '好吧，原谅你了~' : '算了，不想理你了...');
      setPhase('ended');
    } finally {
      setLoading(false);
    }
  }, [state.voiceType, state.scenario, state.currentScore, currentUser, setLoading, dispatch]);
  
  // 生成TTS语音
  const generateTTS = useCallback(async (messageId: string, text: string, voiceType: VoiceType, moodLevel: string): Promise<string | undefined> => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceType,
          moodLevel
        })
      });
      
      const data = await response.json();
      
      if (data.audioUrl) {
        if (messageId !== 'end') {
          setAudioUrl(messageId, data.audioUrl);
        }
        return data.audioUrl;
      }
    } catch (error) {
      console.error('TTS error:', error);
    }
    return undefined;
  }, [setAudioUrl]);
  
  // 重新开始
  const handleRestart = useCallback(() => {
    resetGame();
    setPhase('gender');
    setFinalMessage('');
    setFinalAudioUrl(undefined);
    setConversationHistory([]);
    setPendingOptions(null);
    setCurrentMessageId(null);
  }, [resetGame]);
  
  // 分享
  const handleShare = useCallback(async () => {
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isWin: state.isWin,
          score: state.currentScore,
          rounds: state.currentRound,
          scenario: state.scenario?.id,
          gender: state.gender
        })
      });
      
      const data = await response.json();
      
      if (data.shareUrl && navigator.share) {
        // 使用Web Share API
        await navigator.share({
          title: '哄哄模拟器',
          text: data.message,
          url: data.shareUrl
        });
      } else if (data.shareUrl) {
        // 复制链接
        await navigator.clipboard.writeText(data.shareUrl);
        alert('链接已复制到剪贴板！');
      }
    } catch (error) {
      console.error('Share error:', error);
    }
  }, [state]);
  
  // 渲染不同阶段
  const renderPhase = () => {
    switch (phase) {
      case 'landing':
        return <LandingPage onStart={() => setPhase('gender')} />;
      
      case 'gender':
        return (
          <GenderSelect 
            onSelect={handleGenderSelect}
            onBack={() => setPhase('landing')}
          />
        );
      
      case 'scenario':
        return (
          <ScenarioSelect 
            gender={state.gender!}
            onSelect={handleScenarioSelect}
            onBack={() => setPhase('gender')}
          />
        );
      
      case 'voice':
        return (
          <VoiceSelect 
            gender={state.gender!}
            onSelect={handleVoiceSelect}
            onBack={() => setPhase('scenario')}
          />
        );
      
      case 'playing':
        return (
          <GamePlay 
            onStartGame={handleStartGame}
            onSelectOption={handleSelectOption}
          />
        );
      
      case 'ended':
        return (
          <GameEnd
            isWin={state.isWin}
            gender={state.gender!}
            finalMessage={finalMessage}
            audioUrl={finalAudioUrl}
            onRestart={handleRestart}
            onShare={handleShare}
          />
        );
      
      default:
        return null;
    }
  };
  
  return (
    <>
      {renderPhase()}
      
      {/* 游戏记录提示弹窗 */}
      {recordToast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className={`px-6 py-3 shadow-lg flex items-center gap-3 ${
            recordToast.type === 'success' ? 'bg-white' : 'bg-ink text-paper'
          }`}>
            {recordToast.type === 'success' ? (
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span className="text-sm font-sans">{recordToast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}

// 默认选项（备用）
function getDefaultOptions(): Option[] {
  return [
    { id: 'opt1', text: '对不起，我错了...', scoreChange: 10, isGood: true, analysis: '真诚道歉是加分项，对方能感受到你的诚意。' },
    { id: 'opt2', text: '我错了，但你也有错啊', scoreChange: -15, isGood: false, analysis: '甩锅会让对方更生气，这可不是道歉的好方式。' },
    { id: 'opt3', text: '要不我给你跳一段？', scoreChange: -5, isGood: false, analysis: '虽然有点搞笑，但在对方生气时这样显得不够认真。' },
    { id: 'opt4', text: '我请你吃肯德基，疯狂星期四！', scoreChange: -8, isGood: false, analysis: '热梗虽好，但时机不对，对方会觉得你在敷衍。' },
    { id: 'opt5', text: '我保证下次一定记住，今晚我请你吃你最爱吃的火锅', scoreChange: 15, isGood: true, analysis: '具体行动承诺+物质补偿，这是很有效的哄人方式。' },
    { id: 'opt6', text: '别生气了，生气会长皱纹的', scoreChange: -20, isGood: false, analysis: '这话说得...对方会更生气的！' }
  ];
}

// 主页面
export default function HomePage() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
