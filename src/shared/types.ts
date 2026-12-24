/**
 * Shared types for Coffee Sommelier application
 */

export interface KnowledgeRow {
  rowNumber: number;
  category: string;
  question: string;
  answer: string;
  tags: string;
}

export interface KnowledgeStatus {
  status: 'ok' | 'error' | 'loading';
  rowCount: number;
  lastFetched: string | null;
  categories: { name: string; count: number }[];
  viewUrl: string;
  csvUrl: string;
  errorMessage?: string | null;
}

export interface ChatSource {
  rowNumber: number;
  question: string;
  category: string;
}

export interface ProductRecommendation {
  type: 'variety' | 'equipment' | 'subscription';
  title: string;
  features: string[];
  reason: string;
  imageUrl?: string;
  price?: string;
  weightOrInterval?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'sommelier';
  text: string;
  timestamp: string;
  sources?: ChatSource[];
  recommendation?: ProductRecommendation | null;
  category?: string;
  error?: boolean;
}

export interface ChatRequest {
  message: string;
  selectedCategory?: string;
  history?: { sender: 'user' | 'sommelier'; text: string }[];
}

export interface ChatResponse {
  reply: string;
  sources: ChatSource[];
  recommendation: ProductRecommendation | null;
}
