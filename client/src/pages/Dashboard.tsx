import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getActiveMeeting } from "@/api/meeting";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import type { Meeting, WebSocketMessage } from "@/models/meeting";
import MeetingControls from "@/components/MeetingControls";
import LiveTranscription from "@/components/LiveTranscription";
import SpeakerActivity from "@/components/SpeakerActivity";
import RealTimeStats from "@/components/RealTimeStats";
import MeetingTimeline from "@/components/MeetingTimeline";
import TopicAnalysis from "@/components/TopicAnalysis";
import SentimentAnalysis from "@/components/SentimentAnalysis";
import ActionItems from "@/components/ActionItems";
import FloatingActions from "@/components/FloatingActions";
import { Mic, Users, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [duration, setDuration] = useState(0);

  const { data: activeMeeting, isLoading } = useQuery({
    queryKey: ["/api/meetings/active"],
    queryFn: () => getActiveMeeting(),
    refetchInterval: 5000,
  });

  const { isConnected, sendMessage, addMessageHandler } = useWebSocketContext();

  useEffect(() => {
    const handleWebSocketMessage = (message: WebSocketMessage) => {
      switch (message.type) {
        case 'meeting_started':
          setMeeting(message.meeting);
          break;
        case 'meeting_ended':
          if (meeting?.id === message.meetingId) {
            setMeeting(prev => prev ? { ...prev, status: 'ended' } : null);
          }
          break;
        case 'stats_updated':
          // Handle real-time stats updates
          break;
      }
    };

    const removeHandler = addMessageHandler(handleWebSocketMessage);
    return removeHandler;
  }, [meeting?.id, addMessageHandler]);

  useEffect(() => {
    if (activeMeeting) {
      setMeeting(activeMeeting);
    }
  }, [activeMeeting]);

  // Timer effect
  useEffect(() => {
    if (meeting?.status === 'active') {
      const interval = setInterval(() => {
        const startTime = new Date(meeting.startedAt).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setDuration(elapsed);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [meeting]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg font-medium text-gray-600">Loading meeting dashboard...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Mic className="text-white text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">MeetingFlow</h1>
              <p className="text-sm text-gray-500">Real-time Analytics</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-primary bg-blue-50 rounded-lg">
            <i className="fas fa-tachometer-alt mr-3"></i>
            Live Dashboard
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
            <i className="fas fa-calendar-alt mr-3"></i>
            Meeting History
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
            <i className="fas fa-file-alt mr-3"></i>
            Documents
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
            <i className="fas fa-chart-bar mr-3"></i>
            Analytics
          </a>
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
            <i className="fas fa-cog mr-3"></i>
            Settings
          </a>
        </nav>

        {/* Meeting Controls */}
        <MeetingControls 
          meeting={meeting} 
          duration={duration}
          isConnected={isConnected}
          onStartMeeting={(title) => sendMessage({ type: 'start_meeting', title })}
          onEndMeeting={() => meeting && sendMessage({ type: 'end_meeting', meetingId: meeting.id })}
        />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Live Meeting Dashboard</h2>
              <p className="text-sm text-gray-500">Real-time analytics and transcription</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-green-50 px-3 py-2 rounded-lg">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">
                  {meeting?.participantCount || 0} participants active
                </span>
              </div>
              <Button className="bg-primary text-white hover:bg-blue-700">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-12 gap-6 h-full">
            {/* Left Column - Transcription */}
            <div className="col-span-5 space-y-6">
              <LiveTranscription meetingId={meeting?.id} />
              <SpeakerActivity meetingId={meeting?.id} />
            </div>

            {/* Right Column - Analytics */}
            <div className="col-span-7 space-y-6">
              <RealTimeStats meetingId={meeting?.id} />
              <MeetingTimeline meetingId={meeting?.id} />
              
              <div className="grid grid-cols-2 gap-6">
                <TopicAnalysis meetingId={meeting?.id} />
                <SentimentAnalysis meetingId={meeting?.id} />
              </div>
              
              <ActionItems meetingId={meeting?.id} />
            </div>
          </div>
        </div>
      </main>

      {/* Floating Actions */}
      <FloatingActions meetingId={meeting?.id} />
    </div>
  );
}
