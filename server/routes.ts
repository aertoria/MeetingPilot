import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertMeetingSchema, insertTranscriptSegmentSchema, insertSpeakerSchema, insertTopicSchema, insertActionItemSchema, insertMeetingStatsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active connections
  const activeConnections = new Set<WebSocket>();
  
  wss.on('connection', (ws) => {
    console.log('New WebSocket connection established');
    activeConnections.add(ws);
    
    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        await handleWebSocketMessage(ws, data);
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket connection closed');
      activeConnections.delete(ws);
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      activeConnections.delete(ws);
    });
  });

  async function handleWebSocketMessage(ws: WebSocket, data: any) {
    switch (data.type) {
      case 'audio_chunk':
        // Process audio chunk and potentially trigger transcription
        broadcastToClients({ type: 'audio_processed', timestamp: Date.now() });
        break;
        
      case 'start_meeting':
        const meeting = await storage.createMeeting({
          title: data.title || 'New Meeting',
          status: 'active'
        });
        broadcastToClients({ type: 'meeting_started', meeting });
        break;
        
      case 'end_meeting':
        if (data.meetingId) {
          await storage.updateMeeting(data.meetingId, { 
            status: 'ended', 
            endedAt: new Date() 
          });
          broadcastToClients({ type: 'meeting_ended', meetingId: data.meetingId });
        }
        break;
        
      case 'speaker_change':
        if (data.meetingId && data.speakerId) {
          await storage.setCurrentSpeaker(data.meetingId, data.speakerId);
          broadcastToClients({ type: 'speaker_changed', meetingId: data.meetingId, speakerId: data.speakerId });
        }
        break;
    }
  }

  function broadcastToClients(message: any) {
    const messageStr = JSON.stringify(message);
    activeConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(messageStr);
      }
    });
  }

  // REST API routes
  app.post("/api/meetings", async (req, res) => {
    try {
      const meetingData = insertMeetingSchema.parse(req.body);
      const meeting = await storage.createMeeting(meetingData);
      res.json(meeting);
    } catch (error) {
      res.status(400).json({ error: 'Invalid meeting data' });
    }
  });

  app.get("/api/meetings/active", async (req, res) => {
    try {
      const meeting = await storage.getActiveMeeting();
      if (!meeting) {
        return res.status(404).json({ error: 'No active meeting found' });
      }
      res.json(meeting);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get active meeting' });
    }
  });

  app.get("/api/meetings/:id", async (req, res) => {
    try {
      const meeting = await storage.getMeeting(req.params.id);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      res.json(meeting);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get meeting' });
    }
  });

  app.put("/api/meetings/:id", async (req, res) => {
    try {
      const meeting = await storage.updateMeeting(req.params.id, req.body);
      if (!meeting) {
        return res.status(404).json({ error: 'Meeting not found' });
      }
      res.json(meeting);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update meeting' });
    }
  });

  app.post("/api/meetings/:id/transcript", async (req, res) => {
    try {
      const segmentData = insertTranscriptSegmentSchema.parse({
        ...req.body,
        meetingId: req.params.id
      });
      const segment = await storage.addTranscriptSegment(segmentData);
      
      // Broadcast new transcript segment to all clients
      broadcastToClients({ type: 'transcript_segment', segment });
      
      res.json(segment);
    } catch (error) {
      res.status(400).json({ error: 'Invalid transcript data' });
    }
  });

  app.get("/api/meetings/:id/transcript", async (req, res) => {
    try {
      const segments = await storage.getTranscriptSegments(req.params.id);
      res.json(segments);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get transcript' });
    }
  });

  app.post("/api/meetings/:id/speakers", async (req, res) => {
    try {
      const speakerData = insertSpeakerSchema.parse({
        ...req.body,
        meetingId: req.params.id
      });
      const speaker = await storage.addSpeaker(speakerData);
      broadcastToClients({ type: 'speaker_added', speaker });
      res.json(speaker);
    } catch (error) {
      res.status(400).json({ error: 'Invalid speaker data' });
    }
  });

  app.get("/api/meetings/:id/speakers", async (req, res) => {
    try {
      const speakers = await storage.getSpeakers(req.params.id);
      res.json(speakers);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get speakers' });
    }
  });

  app.put("/api/speakers/:id", async (req, res) => {
    try {
      const speaker = await storage.updateSpeaker(req.params.id, req.body);
      if (!speaker) {
        return res.status(404).json({ error: 'Speaker not found' });
      }
      broadcastToClients({ type: 'speaker_updated', speaker });
      res.json(speaker);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update speaker' });
    }
  });

  app.post("/api/meetings/:id/topics", async (req, res) => {
    try {
      const topicData = insertTopicSchema.parse({
        ...req.body,
        meetingId: req.params.id
      });
      const topic = await storage.addTopic(topicData);
      broadcastToClients({ type: 'topic_added', topic });
      res.json(topic);
    } catch (error) {
      res.status(400).json({ error: 'Invalid topic data' });
    }
  });

  app.get("/api/meetings/:id/topics", async (req, res) => {
    try {
      const topics = await storage.getTopics(req.params.id);
      res.json(topics);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get topics' });
    }
  });

  app.post("/api/meetings/:id/action-items", async (req, res) => {
    try {
      const actionItemData = insertActionItemSchema.parse({
        ...req.body,
        meetingId: req.params.id
      });
      const actionItem = await storage.addActionItem(actionItemData);
      broadcastToClients({ type: 'action_item_added', actionItem });
      res.json(actionItem);
    } catch (error) {
      res.status(400).json({ error: 'Invalid action item data' });
    }
  });

  app.get("/api/meetings/:id/action-items", async (req, res) => {
    try {
      const actionItems = await storage.getActionItems(req.params.id);
      res.json(actionItems);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get action items' });
    }
  });

  app.post("/api/meetings/:id/stats", async (req, res) => {
    try {
      const statsData = insertMeetingStatsSchema.parse({
        ...req.body,
        meetingId: req.params.id
      });
      const stats = await storage.addMeetingStats(statsData);
      broadcastToClients({ type: 'stats_updated', stats });
      res.json(stats);
    } catch (error) {
      res.status(400).json({ error: 'Invalid stats data' });
    }
  });

  app.get("/api/meetings/:id/stats", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const stats = await storage.getMeetingStats(req.params.id, limit);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get meeting stats' });
    }
  });

  return httpServer;
}
