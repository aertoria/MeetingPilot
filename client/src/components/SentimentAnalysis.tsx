import { useQuery } from "@tanstack/react-query";
import { getMeetingStats } from "@/api/meeting";

interface SentimentAnalysisProps {
  meetingId?: string;
}

export default function SentimentAnalysis({ meetingId }: SentimentAnalysisProps) {
  const { data: stats } = useQuery({
    queryKey: ["/api/meetings", meetingId, "stats"],
    queryFn: () => meetingId ? getMeetingStats(meetingId, 10) : Promise.resolve([]),
    enabled: !!meetingId,
    refetchInterval: 10000,
  });

  // Calculate sentiment percentages from recent stats
  const calculateSentiment = () => {
    if (!stats || stats.length === 0) {
      return { positive: 50, neutral: 40, negative: 10, score: 0 };
    }

    const avgSentiment = stats.reduce((sum, stat) => sum + stat.sentimentScore, 0) / stats.length;
    
    // Convert sentiment score (-1 to 1) to percentages
    let positive = 50;
    let negative = 10;
    let neutral = 40;

    if (avgSentiment > 0) {
      positive = 50 + (avgSentiment * 30);
      negative = Math.max(5, 10 - (avgSentiment * 5));
      neutral = 100 - positive - negative;
    } else if (avgSentiment < 0) {
      negative = 10 + (Math.abs(avgSentiment) * 30);
      positive = Math.max(20, 50 - (Math.abs(avgSentiment) * 20));
      neutral = 100 - positive - negative;
    }

    return {
      positive: Math.round(positive),
      neutral: Math.round(neutral),
      negative: Math.round(negative),
      score: avgSentiment
    };
  };

  const sentiment = calculateSentiment();

  if (!meetingId) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Sentiment Analysis</h3>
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
        <h3 className="text-lg font-semibold text-gray-900">Sentiment Analysis</h3>
      </div>
      <div className="p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Overall Sentiment</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${sentiment.score >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${Math.abs(sentiment.score) * 100}%` }}
                />
              </div>
              <span className={`text-sm font-medium ${sentiment.score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {sentiment.score >= 0 ? '+' : ''}{sentiment.score.toFixed(2)}
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-600">Positive</span>
              <span className="font-medium">{sentiment.positive}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Neutral</span>
              <span className="font-medium">{sentiment.neutral}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-red-600">Negative</span>
              <span className="font-medium">{sentiment.negative}%</span>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-200">
            <div className="text-xs text-gray-500 mb-2">Recent trends</div>
            <div className="flex items-center space-x-1">
              {stats?.slice(0, 7).reverse().map((stat, index) => {
                const height = Math.max(20, Math.abs(stat.sentimentScore) * 40);
                const color = stat.sentimentScore >= 0 ? 'bg-green-400' : 'bg-red-400';
                return (
                  <div 
                    key={index}
                    className={`w-2 ${color} rounded`}
                    style={{ height: `${height}px` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
