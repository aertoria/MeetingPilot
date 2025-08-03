export interface TranscriptSegment {
  id: string;
  meetingId: string;
  speakerName: string;
  speakerId: string;
  text: string;
  startTime: number;
  endTime: number;
  confidence?: number;
  sentiment?: number;
  timestamp: string;
}

export interface Speaker {
  id: string;
  meetingId: string;
  name: string;
  role?: string;
  talkTime: number;
  talkPercentage: number;
  isCurrentlySpeaking: boolean;
  avatar?: string;
}

export interface Topic {
  id: string;
  meetingId: string;
  name: string;
  frequency: number;
  confidence?: number;
  category?: string;
}

export interface ActionItem {
  id: string;
  meetingId: string;
  title: string;
  assignee?: string;
  confidence?: number;
  status: string;
  extractedAt: string;
}

export interface MeetingStats {
  id: string;
  meetingId: string;
  timestamp: string;
  engagementScore: number;
  sentimentScore: number;
  speakingActivity: number;
  topicCount: number;
}

export interface Meeting {
  id: string;
  title: string;
  status: "active" | "paused" | "ended";
  startedAt: string;
  endedAt?: string;
  duration: number;
  wordsSpoken: number;
  engagement: number;
  sentiment: number;
  participantCount: number;
}

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}
