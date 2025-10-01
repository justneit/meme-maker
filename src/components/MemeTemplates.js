export const memeTemplates = [
  {
    id: 'drake_pointing',
    name: 'Drake Pointing',
    description: 'Classic Drake meme template',
    textAreas: [
      { id: 'top', x: 0.55, y: 0.25, width: 0.4, height: 0.2 },
      { id: 'bottom', x: 0.55, y: 0.75, width: 0.4, height: 0.2 }
    ]
  },
  {
    id: 'distracted_boyfriend',
    name: 'Distracted Boyfriend',
    description: 'Distracted boyfriend looking at another woman',
    textAreas: [
      { id: 'boyfriend', x: 0.1, y: 0.9, width: 0.25, height: 0.08 },
      { id: 'girlfriend', x: 0.75, y: 0.9, width: 0.25, height: 0.08 },
      { id: 'other_woman', x: 0.45, y: 0.9, width: 0.25, height: 0.08 }
    ]
  },
  {
    id: 'expanding_brain',
    name: 'Expanding Brain',
    description: 'Four-panel expanding brain meme',
    textAreas: [
      { id: 'brain1', x: 0.55, y: 0.125, width: 0.4, height: 0.15 },
      { id: 'brain2', x: 0.55, y: 0.375, width: 0.4, height: 0.15 },
      { id: 'brain3', x: 0.55, y: 0.625, width: 0.4, height: 0.15 },
      { id: 'brain4', x: 0.55, y: 0.875, width: 0.4, height: 0.15 }
    ]
  }
];

export const socialMediaPresets = {
  instagram_story: {
    width: 1080,
    height: 1920,
    name: 'Instagram Story',
    description: '9:16 aspect ratio for Instagram Stories'
  },
  instagram_post: {
    width: 1080,
    height: 1080,
    name: 'Instagram Post',
    description: '1:1 square format for Instagram posts'
  },
  facebook_post: {
    width: 1200,
    height: 630,
    name: 'Facebook Post',
    description: '1.91:1 aspect ratio for Facebook posts'
  },
  twitter_post: {
    width: 1024,
    height: 512,
    name: 'Twitter Post',
    description: '2:1 aspect ratio for Twitter posts'
  },
  tiktok: {
    width: 1080,
    height: 1920,
    name: 'TikTok',
    description: '9:16 vertical format for TikTok'
  },
  youtube_thumbnail: {
    width: 1280,
    height: 720,
    name: 'YouTube Thumbnail',
    description: '16:9 aspect ratio for YouTube thumbnails'
  }
};

export const imageFilters = {
  vintage: {
    name: 'Vintage',
    filter: 'sepia(60%) contrast(110%) brightness(110%) saturate(130%)'
  },
  cold: {
    name: 'Cold',
    filter: 'hue-rotate(180deg) contrast(110%) brightness(110%)'
  },
  warm: {
    name: 'Warm',
    filter: 'hue-rotate(45deg) contrast(110%) brightness(110%) saturate(120%)'
  },
  dramatic: {
    name: 'Dramatic',
    filter: 'contrast(150%) brightness(90%) saturate(150%)'
  },
  noir: {
    name: 'Noir',
    filter: 'grayscale(100%) contrast(150%) brightness(90%)'
  },
  neon: {
    name: 'Neon',
    filter: 'contrast(150%) brightness(120%) saturate(200%) hue-rotate(270deg)'
  }
};