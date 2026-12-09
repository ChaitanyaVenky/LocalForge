export type CategoryId =
  | 'images'
  | 'pdf'
  | 'data'
  | 'developer'
  | 'text'
  | 'design'
  | 'files'
  | 'utilities'
  | 'business'
  | 'social'
  | 'security'
  | 'media';

export type EngineId =
  | 'image'
  | 'pdf'
  | 'data'
  | 'developer'
  | 'text'
  | 'design'
  | 'file'
  | 'utility'
  | 'security'
  | 'media';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortDesc: string;
  accent: string;
  bgTint: string;
  borderTint: string;
  iconName: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  category: CategoryId;
  engine: EngineId;
  mode: string;
  description: string;
  keywords: string[];
  featured?: boolean;
  acceptsFiles?: string[];
}

export interface DroppedPayload {
  files: File[];
  text?: string;
  detectedType: 'image' | 'pdf' | 'csv' | 'json' | 'zip' | 'audio' | 'video' | 'svg' | 'text' | 'unknown';
}
