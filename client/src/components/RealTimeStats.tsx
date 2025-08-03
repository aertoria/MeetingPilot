import { useQuery } from "@tanstack/react-query";
import { getMeeting } from "@/api/meeting";
import { MessageSquare, TrendingUp, Smile, Tags } from "lucide-react";

interface RealTimeStatsProps {
  meetingId?: string;
}

export default function RealTimeStats({ meetingId }: RealTimeStatsProps) {
  const { data: meeting } = useQuery({
    queryKey: ["/api/meetings", meetingId],
    queryFn: () => meetingId ? getMeeting(meetingId) : Promise.resolve(null),
    enabled: !!meetingId,
    refetchInterval: 5000,
  });

  const stats = [
    {
      label: "Words Spoken",
      value: meeting?.wordsSpoken?.toLocaleString() || "0",
      change: "+12%",
      changeLabel: "vs avg",
      icon: MessageSquare,
      bgColor: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      label: "Engagement",
      value: `${Math.round((meeting?.engagement || 0) * 100)}%`,
      change: "High",
      changeLabel: "activity",
      icon: TrendingUp,
      bgColor: "bg-green-100",
      iconColor: "text-success",
    },
    {
      label: "Sentiment",
      value: meeting?.sentiment && meeting.sentiment > 0 ? "Positive" : 
             meeting?.sentiment && meeting.sentiment < 0 ? "Negative" : "Neutral",
      change: meeting?.sentiment ? `${meeting.sentiment > 0 ? '+' : ''}${meeting.sentiment.toFixed(1)}` : "0.0",
      changeLabel: "score",
      icon: Smile,
      bgColor: "bg-yellow-100",
      iconColor: "text-warning",
    },
    {
      label: "Key Topics",
      value: "7", // This would come from topics count in a real implementation
      change: "Identified",
      changeLabel: "so far",
      icon: Tags,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
  ];

  return null;
}
