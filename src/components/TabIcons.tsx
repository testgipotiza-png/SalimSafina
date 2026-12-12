import React from 'react';

export interface TabIconProps {
  className?: string;
}

export const WorldGlobeIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="16" cy="16" r="12.5" fill="#4BA3E3" stroke="#1E4E79" strokeWidth="2" />
    <path
      d="M9 11C11 9.5 13.5 9 15 10.5C16.5 12 14.5 14 16 15.5C17.5 17 20 15.5 21.5 17.5C22.8 19.2 21 22.5 18 24.5C15 26 11 24 9.5 20.5C8 17 7 12.5 9 11Z"
      fill="#6CC457"
      stroke="#2E6B27"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M19.5 6.5C22.5 7.5 24.8 10 25.5 12.5C24 13.2 21.5 13 20.5 11.2C19.5 9.5 18.2 8 19.5 6.5Z"
      fill="#7ED968"
      stroke="#2E6B27"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <circle cx="11.5" cy="9.5" r="2" fill="#FFFFFF" fillOpacity="0.45" />
  </svg>
);

export const BlocksCubeIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 4L27 10V22L16 28L5 22V10L16 4Z"
      fill="#F59E0B"
      stroke="#78350F"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M16 4L27 10L16 16L5 10L16 4Z" fill="#7ED968" stroke="#2E6B27" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M16 16L27 10V22L16 28V16Z" fill="#D97706" stroke="#78350F" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M16 16L5 10V22L16 28V16Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const HeroesStarIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="11" cy="12" r="4.5" fill="#FCD5B5" stroke="#5C3A21" strokeWidth="1.8" />
    <path d="M6.5 11.5C6.5 8 9 6 11 6C13.5 6 15.5 8 15.5 11.5" stroke="#3B2314" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="7" cy="9" r="1.8" fill="#F97316" />
    <circle cx="15" cy="9" r="1.8" fill="#F97316" />
    <path d="M5.5 25C5.5 20.5 8 18 11 18C14 18 16.5 20.5 16.5 25H5.5Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="1.8" strokeLinejoin="round" />

    <circle cx="21.5" cy="11.5" r="4.8" fill="#FCD5B5" stroke="#5C3A21" strokeWidth="1.8" />
    <path d="M17 10C17.5 6.8 20 5.5 22 5.5C24.5 5.5 26 7.5 26 10.5" stroke="#3B2314" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M16 26C16 21 18.5 18 21.5 18C24.5 18 27 21 27 26H16Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M19.8 18.5L21.5 20.2L23.2 18.5" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FactoryTruckIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="9.5" width="16.5" height="12" rx="2.5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
    <path d="M20 12.5H25.5L28.5 16.5V21.5H20V12.5Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" strokeLinejoin="round" />
    <rect x="21.5" y="14" width="4.5" height="3.2" rx="0.8" fill="#E0F2FE" />
    <circle cx="9.5" cy="23" r="3.2" fill="#334155" stroke="#0F172A" strokeWidth="1.8" />
    <circle cx="9.5" cy="23" r="1.2" fill="#E2E8F0" />
    <circle cx="24" cy="23" r="3.2" fill="#334155" stroke="#0F172A" strokeWidth="1.8" />
    <circle cx="24" cy="23" r="1.2" fill="#E2E8F0" />
    <path d="M7 14H16M7 17H13" stroke="#FEF3C7" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const AnimalsPawIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <ellipse cx="9" cy="11.5" rx="2.5" ry="3.3" transform="rotate(-15 9 11.5)" fill="#F97316" stroke="#7C2D12" strokeWidth="1.7" />
    <ellipse cx="14" cy="8.2" rx="2.4" ry="3.3" transform="rotate(-5 14 8.2)" fill="#F97316" stroke="#7C2D12" strokeWidth="1.7" />
    <ellipse cx="19.5" cy="8.5" rx="2.4" ry="3.3" transform="rotate(8 19.5 8.5)" fill="#F97316" stroke="#7C2D12" strokeWidth="1.7" />
    <ellipse cx="24" cy="12.2" rx="2.4" ry="3.1" transform="rotate(20 24 12.2)" fill="#F97316" stroke="#7C2D12" strokeWidth="1.7" />
    <path
      d="M9.5 21.5C9.5 17.8 12.5 14.8 16.2 14.8C19.9 14.8 22.8 17.8 22.8 21.5C22.8 24.4 20.5 26 18.2 25.5C17 25.2 15.4 25.2 14.2 25.5C11.8 26 9.5 24.4 9.5 21.5Z"
      fill="#FB923C"
      stroke="#7C2D12"
      strokeWidth="1.8"
    />
    <circle cx="14.5" cy="19.5" r="1.4" fill="#FFEDD5" />
  </svg>
);

export const AdventureCompassIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="16" cy="16" r="12" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
    <circle cx="16" cy="16" r="8.8" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.4" />
    <path d="M20.8 11.2L17.8 17.8L11.2 20.8L14.2 14.2L20.8 11.2Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M17.8 17.8L11.2 20.8L14.2 14.2L17.8 17.8Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="1.6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.2" />
  </svg>
);

export const MoreGridIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect x="5" y="5" width="9" height="9" rx="2.8" fill="#60A5FA" stroke="#1E40AF" strokeWidth="1.8" />
    <rect x="18" y="5" width="9" height="9" rx="2.8" fill="#34D399" stroke="#065F46" strokeWidth="1.8" />
    <rect x="5" y="18" width="9" height="9" rx="2.8" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
    <rect x="18" y="18" width="9" height="9" rx="2.8" fill="#F472B6" stroke="#9D174D" strokeWidth="1.8" />
  </svg>
);

export const RobotBotIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M16 4V8" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="16" cy="4" r="2" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
    <rect x="6" y="8.5" width="20" height="17" rx="4.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
    <rect x="9.5" y="12.5" width="13" height="6.5" rx="2.5" fill="#0F172A" />
    <circle cx="13" cy="15.8" r="1.7" fill="#38BDF8" />
    <circle cx="19" cy="15.8" r="1.7" fill="#38BDF8" />
    <path d="M12 22H20" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const VetStethoscopeIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M8.5 7V14C8.5 18.1 11.9 21.5 16 21.5C20.1 21.5 23.5 18.1 23.5 14V7" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="8.5" cy="7" r="2" fill="#14B8A6" />
    <circle cx="23.5" cy="7" r="2" fill="#14B8A6" />
    <path d="M16 21.5V24.5C16 26.4 17.6 28 19.5 28C21.4 28 23 26.4 23 24.5V22" stroke="#0F766E" strokeWidth="2.3" strokeLinecap="round" />
    <circle cx="24" cy="20.5" r="3.4" fill="#F43F5E" stroke="#881337" strokeWidth="1.8" />
    <path d="M24 19V22M22.5 20.5H25.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const InsectLadybugIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M13 7L10.5 4.5M19 7L21.5 4.5" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    <circle cx="16" cy="9.5" r="4" fill="#1E293B" />
    <ellipse cx="16" cy="18.5" rx="8.5" ry="9" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
    <path d="M16 10V27.5" stroke="#1E293B" strokeWidth="2" />
    <circle cx="12" cy="16" r="1.6" fill="#1E293B" />
    <circle cx="20" cy="16" r="1.6" fill="#1E293B" />
    <circle cx="12.5" cy="21.5" r="1.5" fill="#1E293B" />
    <circle cx="19.5" cy="21.5" r="1.5" fill="#1E293B" />
  </svg>
);

export const PuzzlePieceIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 9.5H12.5C12.5 7.5 14 6 16 6C18 6 19.5 7.5 19.5 9.5H25V15C27 15 28.5 16.5 28.5 18.5C28.5 20.5 27 22 25 22V27H7V21.5C5 21.5 3.5 20 3.5 18C3.5 16 5 14.5 7 14.5V9.5Z"
      fill="#A855F7"
      stroke="#581C87"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="15" cy="16.5" r="2.2" fill="#F3E8FF" fillOpacity="0.55" />
  </svg>
);

export const LearningBookIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M16 8C12 6.5 7.5 6.8 5 8.5V24.5C7.5 23 12 22.8 16 24.5V8Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M16 8C20 6.5 24.5 6.8 27 8.5V24.5C24.5 23 20 22.8 16 24.5V8Z" fill="#FDE047" stroke="#A16207" strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M8.5 12.5H13M8.5 16.5H12.5M19 12.5H23.5M19 16.5H23" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const CreativeBrushIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 5C9.5 5 4.5 9.8 4.5 15.8C4.5 21.5 9 26 14.5 26C16.5 26 17.5 24.7 17.5 23.3C17.5 22.1 18.4 21.2 19.6 21.2H22.2C25.3 21.2 27.5 18.8 27.5 15.6C27.5 9.6 22.4 5 16 5Z"
      fill="#FDE68A"
      stroke="#92400E"
      strokeWidth="2"
    />
    <circle cx="10.5" cy="14" r="2.1" fill="#EF4444" />
    <circle cx="14.5" cy="10" r="2.1" fill="#3B82F6" />
    <circle cx="20.5" cy="11" r="2.1" fill="#22C55E" />
    <circle cx="22.5" cy="16" r="2.1" fill="#EC4899" />
  </svg>
);

export const DinoFootprintIcon: React.FC<TabIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M9 12L7 6.5L11.5 9.5L15 5.5L17.5 9.5L22 6.5L20.5 12" fill="#4ADE80" stroke="#166534" strokeWidth="1.8" strokeLinejoin="round" />
    <path
      d="M9 12C7.5 15 8 21.5 11.5 24.8C13.5 26.6 18.5 26.6 20.5 24.8C24 21.5 24.5 15 20.5 12C17.5 10.8 12 10.8 9 12Z"
      fill="#22C55E"
      stroke="#14532D"
      strokeWidth="2"
    />
    <circle cx="15" cy="18.5" r="2.2" fill="#BBF7D0" />
  </svg>
);
