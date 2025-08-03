import { useQuery } from "@tanstack/react-query";
import { getTopics } from "@/api/meeting";

interface TopicAnalysisProps {
  meetingId?: string;
}

export default function TopicAnalysis({ meetingId }: TopicAnalysisProps) {
  const { data: topics } = useQuery({
    queryKey: ["/api/meetings", meetingId, "topics"],
    queryFn: () => meetingId ? getTopics(meetingId) : Promise.resolve([]),
    enabled: !!meetingId,
    refetchInterval: 15000,
  });

  const getTopicSize = (frequency: number, maxFrequency: number) => {
    const minSize = 12;
    const maxSize = 18;
    const ratio = frequency / maxFrequency;
    return minSize + (maxSize - minSize) * ratio;
  };

  const getTopicColor = (index: number) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-yellow-100 text-yellow-800',
      'bg-red-100 text-red-800',
      'bg-indigo-100 text-indigo-800',
      'bg-pink-100 text-pink-800',
      'bg-orange-100 text-orange-800'
    ];
    return colors[index % colors.length];
  };

  const maxFrequency = topics ? Math.max(...topics.map(t => t.frequency)) : 1;

  if (!meetingId) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Key Topics</h3>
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
        <h3 className="text-lg font-semibold text-gray-900">Key Topics</h3>
      </div>
      <div className="p-4">
        {!topics || topics.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No topics identified yet</p>
            <p className="text-sm mt-1">Topics will appear as the meeting progresses</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {topics.map((topic, index) => (
              <span
                key={topic.id}
                className={`px-3 py-1 ${getTopicColor(index)} rounded-full text-sm font-medium`}
                style={{ fontSize: `${getTopicSize(topic.frequency, maxFrequency)}px` }}
              >
                {topic.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
