'use client';

import { Gender } from '@/types/game';

interface AvatarProps {
  role: 'partner' | 'user';
  gender?: Gender;
  size?: number;
}

// 女朋友头像 - 可爱猫咪风格
function GirlfriendAvatar({ size }: { size: number }) {
  return (
    <img 
      src="/female-avatar.jpg" 
      alt="女朋友头像" 
      width={size} 
      height={size}
      className="rounded-full object-cover"
    />
  );
}

// 男朋友头像 - 可爱猫咪风格
function BoyfriendAvatar({ size }: { size: number }) {
  return (
    <img 
      src="/male-avatar.jpg" 
      alt="男朋友头像" 
      width={size} 
      height={size}
      className="rounded-full object-cover"
    />
  );
}

// 用户头像 - 简洁风格
function UserAvatar({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* 头发 */}
      <ellipse cx="50" cy="35" rx="30" ry="22" fill="#4A4A4A"/>
      {/* 脸 */}
      <ellipse cx="50" cy="55" rx="26" ry="26" fill="#FFE4C4"/>
      {/* 刘海 */}
      <path d="M30 40 Q42 30 58 30 Q72 30 75 42 L70 45 Q58 35 42 35 Q32 38 30 45 Z" fill="#4A4A4A"/>
      {/* 眼睛 */}
      <ellipse cx="40" cy="52" rx="4" ry="5" fill="#4A4A4A"/>
      <ellipse cx="60" cy="52" rx="4" ry="5" fill="#4A4A4A"/>
      {/* 嘴巴 */}
      <path d="M44 68 Q50 72 56 68" stroke="#CD853F" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

export function Avatar({ role, gender, size = 48 }: AvatarProps) {
  if (role === 'user') {
    // 用户头像：与练习对象相反的性别
    // 选择女朋友 -> 用户是男朋友 -> 显示男朋友头像
    // 选择男朋友 -> 用户是女朋友 -> 显示女朋友头像
    if (gender === 'boyfriend') {
      return <GirlfriendAvatar size={size} />;
    }
    return <BoyfriendAvatar size={size} />;
  }
  
  // 对方头像根据性别显示
  if (gender === 'boyfriend') {
    return <BoyfriendAvatar size={size} />;
  }
  
  return <GirlfriendAvatar size={size} />;
}
