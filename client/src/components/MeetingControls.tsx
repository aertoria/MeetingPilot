import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Square, Pause } from "lucide-react";
import type { Meeting } from "@/models/meeting";

interface MeetingControlsProps {
  meeting: Meeting | null;
  duration: number;
  isConnected: boolean;
  onStartMeeting: (title: string) => void;
  onEndMeeting: () => void;
}

export default function MeetingControls({ 
  meeting, 
  duration, 
  isConnected, 
  onStartMeeting, 
  onEndMeeting 
}: MeetingControlsProps) {
  const [newMeetingTitle, setNewMeetingTitle] = useState("Q1 Planning Session");

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartMeeting = () => {
    onStartMeeting(newMeetingTitle);
  };

  if (!meeting || meeting.status === 'ended') {
    return (
      <div className="p-4 border-t border-gray-200">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Meeting Title
          </label>
          <Input
            value={newMeetingTitle}
            onChange={(e) => setNewMeetingTitle(e.target.value)}
            placeholder="Enter meeting title"
            className="mb-3"
          />
        </div>
        <Button 
          onClick={handleStartMeeting}
          disabled={!isConnected}
          className="w-full bg-success text-white hover:bg-green-600"
        >
          <Play className="mr-2 h-4 w-4" />
          Start Meeting
        </Button>
        {!isConnected && (
          <p className="text-xs text-red-500 mt-2">Connecting to server...</p>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 border-t border-gray-200">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Current Meeting</span>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600">LIVE</span>
          </div>
        </div>
        <div className="text-xs text-gray-500 mb-3">{meeting.title}</div>
        <div className="text-lg font-mono text-gray-900">{formatDuration(duration)}</div>
      </div>
      <div className="flex space-x-2">
        <Button 
          onClick={onEndMeeting}
          className="flex-1 bg-error text-white hover:bg-red-600"
        >
          <Square className="mr-2 h-4 w-4" />
          End
        </Button>
        <Button className="bg-gray-200 text-gray-700 hover:bg-gray-300">
          <Pause className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
