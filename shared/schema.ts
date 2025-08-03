import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const meetings = pgTable("meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  status: text("status").notNull().default("active"), // active, paused, ended
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
  duration: integer("duration").default(0), // in seconds
  wordsSpoken: integer("words_spoken").default(0),
  engagement: real("engagement").default(0),
  sentiment: real("sentiment").default(0),
  participantCount: integer("participant_count").default(0),
});

export const transcriptSegments = pgTable("transcript_segments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().references(() => meetings.id),
  speakerName: text("speaker_name").notNull(),
  speakerId: text("speaker_id").notNull(),
  text: text("text").notNull(),
  startTime: integer("start_time").notNull(), // milliseconds
  endTime: integer("end_time").notNull(), // milliseconds
  confidence: real("confidence").default(0),
  sentiment: real("sentiment").default(0),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const speakers = pgTable("speakers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().references(() => meetings.id),
  name: text("name").notNull(),
  role: text("role"),
  talkTime: integer("talk_time").default(0), // in seconds
  talkPercentage: real("talk_percentage").default(0),
  isCurrentlySpeaking: boolean("is_currently_speaking").default(false),
  avatar: text("avatar"), // color for avatar
});

export const topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().references(() => meetings.id),
  name: text("name").notNull(),
  frequency: integer("frequency").default(1),
  confidence: real("confidence").default(0),
  category: text("category"),
});

export const actionItems = pgTable("action_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().references(() => meetings.id),
  title: text("title").notNull(),
  assignee: text("assignee"),
  confidence: real("confidence").default(0),
  status: text("status").default("identified"), // identified, confirmed, completed
  extractedAt: timestamp("extracted_at").notNull().defaultNow(),
});

export const meetingStats = pgTable("meeting_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull().references(() => meetings.id),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  engagementScore: real("engagement_score").default(0),
  sentimentScore: real("sentiment_score").default(0),
  speakingActivity: real("speaking_activity").default(0),
  topicCount: integer("topic_count").default(0),
});

// Insert schemas
export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  startedAt: true,
});

export const insertTranscriptSegmentSchema = createInsertSchema(transcriptSegments).omit({
  id: true,
  timestamp: true,
});

export const insertSpeakerSchema = createInsertSchema(speakers).omit({
  id: true,
});

export const insertTopicSchema = createInsertSchema(topics).omit({
  id: true,
});

export const insertActionItemSchema = createInsertSchema(actionItems).omit({
  id: true,
  extractedAt: true,
});

export const insertMeetingStatsSchema = createInsertSchema(meetingStats).omit({
  id: true,
  timestamp: true,
});

// Types
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type Meeting = typeof meetings.$inferSelect;

export type InsertTranscriptSegment = z.infer<typeof insertTranscriptSegmentSchema>;
export type TranscriptSegment = typeof transcriptSegments.$inferSelect;

export type InsertSpeaker = z.infer<typeof insertSpeakerSchema>;
export type Speaker = typeof speakers.$inferSelect;

export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type Topic = typeof topics.$inferSelect;

export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
export type ActionItem = typeof actionItems.$inferSelect;

export type InsertMeetingStats = z.infer<typeof insertMeetingStatsSchema>;
export type MeetingStats = typeof meetingStats.$inferSelect;
