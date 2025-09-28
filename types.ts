// FIX: Removed circular import of 'Stage' to resolve a name conflict.

// Basic types for workflow stages
export interface Stage {
  stage_name: string;
  description: string;
}

// Stage 1: Niche Selection
export interface NicheInfo {
  name: string;
  original_name: string;
  description: string;
  rpm: string;
  view_potential: string;
  cross_country_potential: string;
  competition_level: string;
}

// Stage 2: Competitor Analysis
export interface CompetitorInfo {
  title: string;
  summary: string;
  success_factors: string[];
  monetization_strategies: string[];
}

// Stage 3: Content Format
export type VideoType = 'long_videos_only' | 'short_videos_only' | 'both';

// Stage 3.5: Video Template
export type VideoTemplate = 'tutorial' | 'review' | 'vlog' | 'listicle';


// Stage 4: Idea Generation
export type IdeaMethod = 'deep_search' | 'manual_input';
export interface IdeaInfo {
  title: string;
  reason: string;
}

// Stage 5: Script Writing
export type ScriptMode = 'standard' | 'style_cloning' | 'manual_entry';

// Stage 6: Script to Scenes
export interface Scene {
  scene_number: number;
  timestamp_start: string;
  timestamp_end: string;
  scene_description: string;
  image_prompt: string;
}

// Stage 7: Visual Effects
export interface VisualEffect {
  scene_number: number;
  timestamp: string;
  effect_type: string;
  description: string;
}

// Stage 8: Sound Effects
export interface SoundEffect {
  effect_name: string;
  placement_timestamp: string;
  duration_seconds: number;
  instruction: string;
}

// Stage 10: SEO Optimization
export interface SEOData {
  title: string;
  description: string;
  keywords: string[];
  targetAudience: string;
}

// Pexels API Types
export interface PexelsPhotoSource {
  original: string;
  large2x: string;
  large: string;
  medium: string;
  small: string;
  portrait: string;
  landscape: string;
  tiny: string;
}

export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: PexelsPhotoSource;
  liked: boolean;
  alt: string;
}

export interface PexelsVideoFile {
    id: number;
    quality: 'hd' | 'sd';
    file_type: string;
    width: number;
    height: number;
    link: string;
}

export interface PexelsVideoPicture {
    id: number;
    picture: string;
    nr: number;
}

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  url: string;
  image: string;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: PexelsVideoFile[];
  video_pictures: PexelsVideoPicture[];
}


// The main data structure that holds all project information
export interface ProjectData {
  // Niche Selection
  saved_niche?: NicheInfo;
  target_country?: string;
  channelDescription?: string;
  channelKeywords?: string[];
  channelLogoUrl?: string;
  channelBannerUrl?: string;
  // Competitor Analysis
  competitor_analysis?: CompetitorInfo[];
  // Content Format
  video_type?: VideoType;
  // Video Template
  video_template?: VideoTemplate;
  // Idea Generation
  idea_method?: IdeaMethod;
  selected_idea?: string;
  manual_input_idea?: string;
  golden_ideas?: IdeaInfo[];
  idea_language?: string;
  // Script Writing
  script_mode?: ScriptMode;
  generated_script?: string;
  script_duration_seconds?: number;
  script_tone?: string;
  script_style?: string;
  source_scripts?: string[];
  cloned_style_script?: string;
  script_language?: string;
  // Script to Scenes
  scenes?: Scene[];
  // FIX: Added missing properties to the ProjectData interface to resolve type errors.
  // Visual Effects
  visual_effects?: VisualEffect[];
  // Sound Effects
  sound_effects?: SoundEffect[];
  // Voice Over Guidance
  recommended_voice_tone?: string;
  // SEO Optimization
  seo?: SEOData;
  seo_language?: string;
  // Thumbnail Generation
  thumbnail_style_id?: string;
  thumbnail_url?: string;
  thumbnail_generation_prompt?: string;
  thumbnail_custom_text?: string;
}