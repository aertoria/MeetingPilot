import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMeetingStats } from "@/api/meeting";
import type { MeetingStats } from "@/models/meeting";

interface MeetingTimelineProps {
  meetingId?: string;
}

export default function MeetingTimeline({ meetingId }: MeetingTimelineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [chart, setChart] = useState<any>(null);

  const { data: stats } = useQuery({
    queryKey: ["/api/meetings", meetingId, "stats"],
    queryFn: () => meetingId ? getMeetingStats(meetingId, 20) : Promise.resolve([]),
    enabled: !!meetingId,
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (!canvasRef.current || !stats?.length) return;

    // Dynamically import Chart.js to avoid SSR issues
    import('chart.js/auto').then((ChartJS) => {
      const ctx = canvasRef.current!.getContext('2d');
      if (!ctx) return;

      // Destroy existing chart
      if (chart) {
        chart.destroy();
      }

      const labels = stats.map((stat: MeetingStats) => 
        new Date(stat.timestamp).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        })
      ).reverse();

      const engagementData = stats.map((stat: MeetingStats) => 
        Math.round(stat.engagementScore * 100)
      ).reverse();

      const activityData = stats.map((stat: MeetingStats) => 
        Math.round(stat.speakingActivity * 100)
      ).reverse();

      const newChart = new ChartJS.default(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Engagement Level',
            data: engagementData,
            borderColor: 'hsl(207, 90%, 54%)',
            backgroundColor: 'hsla(207, 90%, 54%, 0.1)',
            tension: 0.4,
            fill: true
          }, {
            label: 'Speech Activity',
            data: activityData,
            borderColor: 'hsl(20, 95%, 60%)',
            backgroundColor: 'hsla(20, 95%, 60%, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom' as const
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100
            }
          }
        }
      });

      setChart(newChart);
    });

    return () => {
      if (chart) {
        chart.destroy();
      }
    };
  }, [stats, chart]);

  if (!meetingId) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Meeting Timeline & Engagement</h3>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-center h-48">
            <p className="text-gray-500">No active meeting</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Meeting Timeline & Engagement</h3>
      </div>
      <div className="p-4">
        <div className="relative h-48">
          <canvas ref={canvasRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
