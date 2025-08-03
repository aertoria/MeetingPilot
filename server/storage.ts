import { 
  type Meeting, 
  type InsertMeeting,
  type TranscriptSegment,
  type InsertTranscriptSegment,
  type Speaker,
  type InsertSpeaker,
  type Topic,
  type InsertTopic,
  type ActionItem,
  type InsertActionItem,
  type MeetingStats,
  type InsertMeetingStats
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Meeting operations
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeeting(id: string): Promise<Meeting | undefined>;
  updateMeeting(id: string, updates: Partial<Meeting>): Promise<Meeting | undefined>;
  getActiveMeeting(): Promise<Meeting | undefined>;
  
  // Transcript operations
  addTranscriptSegment(segment: InsertTranscriptSegment): Promise<TranscriptSegment>;
  getTranscriptSegments(meetingId: string): Promise<TranscriptSegment[]>;
  
  // Speaker operations
  addSpeaker(speaker: InsertSpeaker): Promise<Speaker>;
  getSpeakers(meetingId: string): Promise<Speaker[]>;
  updateSpeaker(id: string, updates: Partial<Speaker>): Promise<Speaker | undefined>;
  setCurrentSpeaker(meetingId: string, speakerId: string): Promise<void>;
  
  // Topic operations
  addTopic(topic: InsertTopic): Promise<Topic>;
  getTopics(meetingId: string): Promise<Topic[]>;
  updateTopicFrequency(meetingId: string, topicName: string): Promise<void>;
  
  // Action item operations
  addActionItem(actionItem: InsertActionItem): Promise<ActionItem>;
  getActionItems(meetingId: string): Promise<ActionItem[]>;
  
  // Stats operations
  addMeetingStats(stats: InsertMeetingStats): Promise<MeetingStats>;
  getMeetingStats(meetingId: string, limit?: number): Promise<MeetingStats[]>;
}

export class MemStorage implements IStorage {
  private meetings: Map<string, Meeting> = new Map();
  private transcriptSegments: Map<string, TranscriptSegment> = new Map();
  private speakers: Map<string, Speaker> = new Map();
  private topics: Map<string, Topic> = new Map();
  private actionItems: Map<string, ActionItem> = new Map();
  private meetingStats: Map<string, MeetingStats> = new Map();

  async createMeeting(insertMeeting: InsertMeeting): Promise<Meeting> {
    const id = randomUUID();
    const meeting: Meeting = {
      id,
      title: insertMeeting.title,
      status: insertMeeting.status || 'active',
      startedAt: new Date(),
      endedAt: null,
      duration: insertMeeting.duration ?? 0,
      wordsSpoken: insertMeeting.wordsSpoken ?? 0,
      engagement: insertMeeting.engagement ?? 0,
      sentiment: insertMeeting.sentiment ?? 0,
      participantCount: insertMeeting.participantCount ?? 0,
    };
    this.meetings.set(id, meeting);
    return meeting;
  }

  async getMeeting(id: string): Promise<Meeting | undefined> {
    return this.meetings.get(id);
  }

  async updateMeeting(id: string, updates: Partial<Meeting>): Promise<Meeting | undefined> {
    const meeting = this.meetings.get(id);
    if (!meeting) return undefined;
    
    const updatedMeeting = { ...meeting, ...updates };
    this.meetings.set(id, updatedMeeting);
    return updatedMeeting;
  }

  async getActiveMeeting(): Promise<Meeting | undefined> {
    const meetings = Array.from(this.meetings.values());
    for (const meeting of meetings) {
      if (meeting.status === "active") {
        return meeting;
      }
    }
    return undefined;
  }

  async addTranscriptSegment(insertSegment: InsertTranscriptSegment): Promise<TranscriptSegment> {
    const id = randomUUID();
    const segment: TranscriptSegment = {
      id,
      meetingId: insertSegment.meetingId,
      speakerName: insertSegment.speakerName,
      speakerId: insertSegment.speakerId,
      text: insertSegment.text,
      startTime: insertSegment.startTime,
      endTime: insertSegment.endTime,
      confidence: insertSegment.confidence ?? null,
      sentiment: insertSegment.sentiment ?? null,
      timestamp: new Date(),
    };
    this.transcriptSegments.set(id, segment);
    return segment;
  }

  async getTranscriptSegments(meetingId: string): Promise<TranscriptSegment[]> {
    return Array.from(this.transcriptSegments.values())
      .filter(segment => segment.meetingId === meetingId)
      .sort((a, b) => a.startTime - b.startTime);
  }

  async addSpeaker(insertSpeaker: InsertSpeaker): Promise<Speaker> {
    const id = randomUUID();
    const speaker: Speaker = {
      id,
      meetingId: insertSpeaker.meetingId,
      name: insertSpeaker.name,
      role: insertSpeaker.role ?? null,
      talkTime: insertSpeaker.talkTime ?? 0,
      talkPercentage: insertSpeaker.talkPercentage ?? 0,
      isCurrentlySpeaking: insertSpeaker.isCurrentlySpeaking ?? false,
      avatar: insertSpeaker.avatar ?? null,
    };
    this.speakers.set(id, speaker);
    return speaker;
  }

  async getSpeakers(meetingId: string): Promise<Speaker[]> {
    return Array.from(this.speakers.values())
      .filter(speaker => speaker.meetingId === meetingId);
  }

  async updateSpeaker(id: string, updates: Partial<Speaker>): Promise<Speaker | undefined> {
    const speaker = this.speakers.get(id);
    if (!speaker) return undefined;
    
    const updatedSpeaker = { ...speaker, ...updates };
    this.speakers.set(id, updatedSpeaker);
    return updatedSpeaker;
  }

  async setCurrentSpeaker(meetingId: string, speakerId: string): Promise<void> {
    // Set all speakers in meeting to not currently speaking
    const speakers = Array.from(this.speakers.values());
    for (const speaker of speakers) {
      if (speaker.meetingId === meetingId) {
        speaker.isCurrentlySpeaking = false;
      }
    }
    
    // Set the specified speaker as currently speaking
    const currentSpeaker = this.speakers.get(speakerId);
    if (currentSpeaker) {
      currentSpeaker.isCurrentlySpeaking = true;
    }
  }

  async addTopic(insertTopic: InsertTopic): Promise<Topic> {
    const id = randomUUID();
    const topic: Topic = {
      id,
      meetingId: insertTopic.meetingId,
      name: insertTopic.name,
      frequency: insertTopic.frequency ?? 1,
      confidence: insertTopic.confidence ?? null,
      category: insertTopic.category ?? null,
    };
    this.topics.set(id, topic);
    return topic;
  }

  async getTopics(meetingId: string): Promise<Topic[]> {
    return Array.from(this.topics.values())
      .filter(topic => topic.meetingId === meetingId)
      .sort((a, b) => (b.frequency || 0) - (a.frequency || 0));
  }

  async updateTopicFrequency(meetingId: string, topicName: string): Promise<void> {
    const existingTopic = Array.from(this.topics.values())
      .find(topic => topic.meetingId === meetingId && topic.name === topicName);
    
    if (existingTopic) {
      existingTopic.frequency = (existingTopic.frequency || 0) + 1;
    }
  }

  async addActionItem(insertActionItem: InsertActionItem): Promise<ActionItem> {
    const id = randomUUID();
    const actionItem: ActionItem = {
      id,
      meetingId: insertActionItem.meetingId,
      title: insertActionItem.title,
      assignee: insertActionItem.assignee ?? null,
      confidence: insertActionItem.confidence ?? null,
      status: insertActionItem.status ?? 'identified',
      extractedAt: new Date(),
    };
    this.actionItems.set(id, actionItem);
    return actionItem;
  }

  async getActionItems(meetingId: string): Promise<ActionItem[]> {
    return Array.from(this.actionItems.values())
      .filter(item => item.meetingId === meetingId)
      .sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
  }

  async addMeetingStats(insertStats: InsertMeetingStats): Promise<MeetingStats> {
    const id = randomUUID();
    const stats: MeetingStats = {
      id,
      meetingId: insertStats.meetingId,
      engagementScore: insertStats.engagementScore ?? 0,
      sentimentScore: insertStats.sentimentScore ?? 0,
      speakingActivity: insertStats.speakingActivity ?? 0,
      topicCount: insertStats.topicCount ?? 0,
      timestamp: new Date(),
    };
    this.meetingStats.set(id, stats);
    return stats;
  }

  async getMeetingStats(meetingId: string, limit = 50): Promise<MeetingStats[]> {
    return Array.from(this.meetingStats.values())
      .filter(stats => stats.meetingId === meetingId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
