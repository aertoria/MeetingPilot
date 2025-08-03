import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTranscriptSegments } from "@/api/meeting";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import type { TranscriptSegment, WebSocketMessage } from "@/models/meeting";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LiveTranscriptionProps {
  meetingId?: string;
}

export default function LiveTranscription({ meetingId }: LiveTranscriptionProps) {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: initialSegments } = useQuery({
    queryKey: ["/api/meetings", meetingId, "transcript"],
    queryFn: () => meetingId ? getTranscriptSegments(meetingId) : Promise.resolve([]),
    enabled: !!meetingId,
  });

  const { addMessageHandler } = useWebSocketContext();

  useEffect(() => {
    const handleWebSocketMessage = (message: WebSocketMessage) => {
      if (message.type === 'transcript_segment') {
        setSegments(prev => [...prev, message.segment]);
      }
    };

    const removeHandler = addMessageHandler(handleWebSocketMessage);
    return removeHandler;
  }, [addMessageHandler]);

  useEffect(() => {
    if (initialSegments) {
      setSegments(initialSegments);
    }
  }, [initialSegments]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [segments]);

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
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-96">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Live Transcription</h3>
        </div>
        <div className="flex items-center justify-center h-80">
          <p className="text-gray-500">No active meeting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-96">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Live Transcription</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">Recording</span>
          </div>
        </div>
      </div>
      
      <ScrollArea className="h-80">
        <div ref={scrollRef} className="p-4 space-y-4">
          {segments.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              <p>Waiting for speech...</p>
            </div>
          ) : (
            segments.map((segment) => (
              <div 
                key={segment.id} 
                className={`p-3 rounded-lg ${
                  segment.speakerId === segments[segments.length - 1]?.speakerId && 
                  segment.id === segments[segments.length - 1]?.id
                    ? 'bg-blue-50 border-l-4 border-primary' 
                    : 'bg-gray-50'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${getSpeakerColor(segment.speakerId)} rounded-full flex items-center justify-center text-white text-sm font-medium relative`}>
                    {getSpeakerInitials(segment.speakerName)}
                    {segment.speakerId === segments[segments.length - 1]?.speakerId && 
                     segment.id === segments[segments.length - 1]?.id && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">{segment.speakerName}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(segment.timestamp).toLocaleTimeString()}
                      </span>
                      {segment.speakerId === segments[segments.length - 1]?.speakerId && 
                       segment.id === segments[segments.length - 1]?.id && (
                        <span className="text-xs bg-primary text-white px-2 py-1 rounded">Speaking</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{segment.text}</p>
                    {segment.confidence && (
                      <div className="mt-2 flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {[1, 2, 3, 4].map((i) => (
                            <div 
                              key={i}
                              className={`w-2 h-${Math.floor(Math.random() * 4) + 2} bg-primary rounded animate-pulse`}
                              style={{ animationDelay: `${i * 0.1}s` }}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-500">Audio waveform</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
