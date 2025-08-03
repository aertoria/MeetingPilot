import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSpeakers } from "@/api/meeting";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import type { Speaker, WebSocketMessage } from "@/models/meeting";

interface SpeakerActivityProps {
  meetingId?: string;
}

export default function SpeakerActivity({ meetingId }: SpeakerActivityProps) {
  const [speakers, setSpeakers] = useState<Speaker[]>([]);

  const { data: initialSpeakers } = useQuery({
    queryKey: ["/api/meetings", meetingId, "speakers"],
    queryFn: () => meetingId ? getSpeakers(meetingId) : Promise.resolve([]),
    enabled: !!meetingId,
  });

  const { addMessageHandler } = useWebSocketContext();

  useEffect(() => {
    const handleWebSocketMessage = (message: WebSocketMessage) => {
      switch (message.type) {
        case 'speaker_added':
          setSpeakers(prev => [...prev, message.speaker]);
          break;
        case 'speaker_updated':
          setSpeakers(prev => prev.map(s => s.id === message.speaker.id ? message.speaker : s));
          break;
        case 'speaker_changed':
          setSpeakers(prev => prev.map(s => ({
            ...s,
            isCurrentlySpeaking: s.id === message.speakerId
          })));
          break;
      }
    };

    const removeHandler = addMessageHandler(handleWebSocketMessage);
    return removeHandler;
  }, [addMessageHandler]);

  useEffect(() => {
    if (initialSpeakers) {
      setSpeakers(initialSpeakers);
    }
  }, [initialSpeakers]);

  const getSpeakerInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getSpeakerColor = (speakerId: string) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 
      'bg-yellow-500', 'bg-indigo-500', 'bg-pink-500', 'bg-orange-500'
    ];
    const index = speakerId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  if (!meetingId) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Speaker Activity</h3>
        </div>
        <div className="p-4">
          <p className="text-gray-500 text-center">No active meeting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Speaker Activity</h3>
      </div>
      <div className="p-4">
        <div className="space-y-3">
          {speakers.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No speakers detected yet</p>
          ) : (
            speakers.map((speaker) => (
              <div 
                key={speaker.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  speaker.isCurrentlySpeaking 
                    ? 'bg-blue-50 border-l-4 border-primary' 
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${getSpeakerColor(speaker.id)} rounded-full flex items-center justify-center text-white text-sm font-medium relative`}>
                    {getSpeakerInitials(speaker.name)}
                    {speaker.isCurrentlySpeaking && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">{speaker.name}</div>
                    <div className={`text-xs ${speaker.isCurrentlySpeaking ? 'text-primary font-medium' : 'text-gray-500'}`}>
                      {speaker.isCurrentlySpeaking ? 'Currently Speaking' : (speaker.role || 'Participant')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${getSpeakerColor(speaker.id)} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${Math.min(speaker.talkPercentage * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-600 min-w-[3rem] text-right">
                    {Math.round(speaker.talkPercentage * 100)}%
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
