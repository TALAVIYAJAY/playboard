import { LanguageCode } from "@/types/storyboard";

export const UI_STRINGS: Record<
  LanguageCode,
  {
    tagline: string;
    studio: string;
    pricing: string;
    status: string;
    askPlaceholder: string;
    generateBtn: string;
    generating: string;
    play: string;
    pause: string;
    prev: string;
    next: string;
    voiceOn: string;
    voiceOff: string;
    playCardsTitle: string;
    exercisesTitle: string;
    submitQuiz: string;
    viewReport: string;
    stepOf: (cur: number, total: number) => string;
    cachedBadge: string;
    seededBadge: string;
  }
> = {
  en: {
    tagline: "Animated AI Whiteboard · Tutor Avatar · Play Cards",
    studio: "Studio",
    pricing: "Pricing",
    status: "Status",
    askPlaceholder: "Ask any topic (e.g. Recursion, Photosynthesis, JWT Auth)...",
    generateBtn: "Animate Lesson",
    generating: "Drawing...",
    play: "Auto-Play",
    pause: "Pause",
    prev: "Prev",
    next: "Next",
    voiceOn: "Voice On",
    voiceOff: "Voice Off",
    playCardsTitle: "Interactive Play Cards",
    exercisesTitle: "Quick Mastery Check",
    submitQuiz: "Save Mastery Report",
    viewReport: "Open Shareable Report",
    stepOf: (c, t) => `Step ${c} of ${t}`,
    cachedBadge: "Cached · 0 API calls",
    seededBadge: "Hero Demo",
  },
  vi: {
    tagline: "Bảng Trắng AI · Gia Sư Avatar · Thẻ Học Tương Tác",
    studio: "Bảng học",
    pricing: "Bảng giá",
    status: "Hệ thống",
    askPlaceholder: "Nhập chủ đề bất kỳ (vd: Đệ quy, Quang hợp, JWT)...",
    generateBtn: "Tạo bài học",
    generating: "Đang vẽ...",
    play: "Tự động chạy",
    pause: "Tạm dừng",
    prev: "Trước",
    next: "Tiếp",
    voiceOn: "Bật giọng",
    voiceOff: "Tắt giọng",
    playCardsTitle: "Thẻ Học Tương Tác",
    exercisesTitle: "Kiểm Tra Nhanh",
    submitQuiz: "Lưu Báo Cáo",
    viewReport: "Xem Báo Cáo Chia Sẻ",
    stepOf: (c, t) => `Bước ${c} / ${t}`,
    cachedBadge: "Đã lưu · 0 gọi API",
    seededBadge: "Demo mẫu",
  },
  hi: {
    tagline: "एनिमेटेड AI व्हाइटबोर्ड · ट्यूटर अवतार · प्ले कार्ड्स",
    studio: "स्टूडियो",
    pricing: "प्राइसिंग",
    status: "स्टेटस",
    askPlaceholder: "कोई भी टॉपिक लिखें (जैसे: Recursion, प्रकाश संश्लेषण)...",
    generateBtn: "लेसन बनाएं",
    generating: "बन रहा है...",
    play: "ऑटो-प्ले",
    pause: "रोकें",
    prev: "पिछला",
    next: "अगला",
    voiceOn: "आवाज़ चालू",
    voiceOff: "आवाज़ बंद",
    playCardsTitle: "इंटरएक्टिव प्ले कार्ड्स",
    exercisesTitle: "क्विक मास्टरी क्विज़",
    submitQuiz: "रिपोर्ट सेव करें",
    viewReport: "शेयरेबल रिपोर्ट देखें",
    stepOf: (c, t) => `स्टेप ${c} / ${t}`,
    cachedBadge: "कैश्ड · 0 API कॉल",
    seededBadge: "हीरो डेमो",
  },
};

export const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: "en-US",
  vi: "vi-VN",
  hi: "hi-IN",
};
