import { apiRequest } from "@/lib/queryClient";
import type { Meeting, TranscriptSegment, Speaker, Topic, ActionItem, MeetingStats } from "@/models/meeting";

export async function createMeeting(title: string): Promise<Meeting> {
  const response = await apiRequest("POST", "/api/meetings", { title, status: "active" });
  return response.json();
}

export async function getActiveMeeting(): Promise<Meeting> {
  const response = await apiRequest("GET", "/api/meetings/active");
  return response.json();
}

export async function getMeeting(id: string): Promise<Meeting> {
  const response = await apiRequest("GET", `/api/meetings/${id}`);
  return response.json();
}

export async function updateMeeting(id: string, updates: Partial<Meeting>): Promise<Meeting> {
  const response = await apiRequest("PUT", `/api/meetings/${id}`, updates);
  return response.json();
}

export async function addTranscriptSegment(meetingId: string, segment: Omit<TranscriptSegment, "id" | "meetingId" | "timestamp">): Promise<TranscriptSegment> {
  const response = await apiRequest("POST", `/api/meetings/${meetingId}/transcript`, segment);
  return response.json();
}

export async function getTranscriptSegments(meetingId: string): Promise<TranscriptSegment[]> {
  const response = await apiRequest("GET", `/api/meetings/${meetingId}/transcript`);
  return response.json();
}

export async function addSpeaker(meetingId: string, speaker: Omit<Speaker, "id" | "meetingId">): Promise<Speaker> {
  const response = await apiRequest("POST", `/api/meetings/${meetingId}/speakers`, speaker);
  return response.json();
}

export async function getSpeakers(meetingId: string): Promise<Speaker[]> {
  const response = await apiRequest("GET", `/api/meetings/${meetingId}/speakers`);
  return response.json();
}

export async function updateSpeaker(id: string, updates: Partial<Speaker>): Promise<Speaker> {
  const response = await apiRequest("PUT", `/api/speakers/${id}`, updates);
  return response.json();
}

export async function addTopic(meetingId: string, topic: Omit<Topic, "id" | "meetingId">): Promise<Topic> {
  const response = await apiRequest("POST", `/api/meetings/${meetingId}/topics`, topic);
  return response.json();
}

export async function getTopics(meetingId: string): Promise<Topic[]> {
  const response = await apiRequest("GET", `/api/meetings/${meetingId}/topics`);
  return response.json();
}

export async function addActionItem(meetingId: string, actionItem: Omit<ActionItem, "id" | "meetingId" | "extractedAt">): Promise<ActionItem> {
  const response = await apiRequest("POST", `/api/meetings/${meetingId}/action-items`, actionItem);
  return response.json();
}

export async function getActionItems(meetingId: string): Promise<ActionItem[]> {
  const response = await apiRequest("GET", `/api/meetings/${meetingId}/action-items`);
  return response.json();
}

export async function addMeetingStats(meetingId: string, stats: Omit<MeetingStats, "id" | "meetingId" | "timestamp">): Promise<MeetingStats> {
  const response = await apiRequest("POST", `/api/meetings/${meetingId}/stats`, stats);
  return response.json();
}

export async function getMeetingStats(meetingId: string, limit?: number): Promise<MeetingStats[]> {
  const url = `/api/meetings/${meetingId}/stats${limit ? `?limit=${limit}` : ''}`;
  const response = await apiRequest("GET", url);
  return response.json();
}
