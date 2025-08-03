import { useQuery } from "@tanstack/react-query";
import { getActionItems } from "@/api/meeting";
import { CheckSquare, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ActionItemsProps {
  meetingId?: string;
}

export default function ActionItems({ meetingId }: ActionItemsProps) {
  const { data: actionItems } = useQuery({
    queryKey: ["/api/meetings", meetingId, "action-items"],
    queryFn: () => meetingId ? getActionItems(meetingId) : Promise.resolve([]),
    enabled: !!meetingId,
    refetchInterval: 15000,
  });

  const getConfidenceColor = (confidence?: number) => {
    if (!confidence) return 'text-gray-500';
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-orange-500';
  };

  const getConfidenceLabel = (confidence?: number) => {
    if (!confidence) return 'Unknown';
    return `${Math.round(confidence * 100)}% confidence`;
  };

  const getAssigneeInitials = (assignee?: string) => {
    if (!assignee) return '?';
    return assignee.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getAssigneeColor = (assignee?: string) => {
    if (!assignee) return 'bg-gray-500';
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 
      'bg-yellow-500', 'bg-indigo-500', 'bg-pink-500'
    ];
    const index = assignee.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  if (!meetingId) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Identified Action Items</h3>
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
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Identified Action Items</h3>
          <Badge variant="secondary" className="bg-blue-100 text-primary">
            {actionItems?.length || 0} detected
          </Badge>
        </div>
      </div>
      <div className="p-4">
        {!actionItems || actionItems.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <CheckSquare className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p>No action items detected yet</p>
            <p className="text-sm mt-1">Action items will be identified automatically</p>
          </div>
        ) : (
          <div className="space-y-3">
            {actionItems.map((item) => (
              <div 
                key={item.id}
                className={`flex items-start space-x-3 p-3 rounded-lg ${
                  (item.confidence || 0) < 0.7 ? 'bg-yellow-50 border-l-4 border-yellow-400' : 'bg-gray-50'
                }`}
              >
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs">
                  <CheckSquare className="h-3 w-3" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs text-gray-500">Assigned to:</span>
                    {item.assignee ? (
                      <div className="flex items-center space-x-1">
                        <div className={`w-5 h-5 ${getAssigneeColor(item.assignee)} rounded-full flex items-center justify-center text-white text-xs`}>
                          {getAssigneeInitials(item.assignee)}
                        </div>
                        <span className="text-xs text-gray-600">{item.assignee}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Unassigned</span>
                    )}
                    <span className="text-xs text-gray-400">•</span>
                    <span className={`text-xs ${getConfidenceColor(item.confidence)}`}>
                      {getConfidenceLabel(item.confidence)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
