import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getActiveMeeting } from "@/api/meeting";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import { Link, useLocation } from "wouter";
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
  const [location] = useLocation();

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
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="h-16 px-4 border-b border-gray-200 flex items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Mic className="text-white h-5 w-5" />
            </div>
            <h1 className="text-lg font-medium text-gray-900">Meeting Intelligence</h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link href="/" className={`flex items-center px-3 py-2 text-sm font-medium rounded ${location === '/' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
            <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            Meeting Recording
          </Link>
          <Link href="/history" className={`flex items-center px-3 py-2 text-sm font-medium rounded ${location === '/history' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
            <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            History
          </Link>
          <Link href="/documents" className={`flex items-center px-3 py-2 text-sm font-medium rounded ${location === '/documents' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
            <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Documents
          </Link>
          <Link href="/analytics" className={`flex items-center px-3 py-2 text-sm font-medium rounded ${location === '/analytics' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
            <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analytics
          </Link>
          <Link href="/settings" className={`flex items-center px-3 py-2 text-sm font-medium rounded ${location === '/settings' ? 'text-gray-900 bg-gray-100' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
            <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </Link>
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
        <header className="bg-white border-b border-gray-200">
          <div className="h-16 px-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-medium text-gray-900">Meeting Dashboard</h2>
            </div>
            <div className="flex items-center space-x-3">
              {meeting?.status === 'active' && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>{meeting?.participantCount || 0} participants</span>
                </div>
              )}
              <Button variant="outline" size="sm" className="text-sm">
                <Share2 className="h-4 w-4" />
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
