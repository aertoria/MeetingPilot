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

  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <stat.icon className={`${stat.iconColor} text-xl h-6 w-6`} />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className="text-green-600 font-medium">{stat.change}</span>
            <span className="text-gray-500 ml-1">{stat.changeLabel}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
