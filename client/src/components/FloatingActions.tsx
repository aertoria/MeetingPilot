import { Button } from "@/components/ui/button";
import { Download, FileText, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FloatingActionsProps {
  meetingId?: string;
}

export default function FloatingActions({ meetingId }: FloatingActionsProps) {
  const { toast } = useToast();

  const handleExport = () => {
    if (!meetingId) {
      toast({
        title: "No Active Meeting",
        description: "Please start a meeting to export notes.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Exporting Meeting Notes",
      description: "Your meeting notes are being prepared for download.",
    });
    // TODO: Implement actual export functionality
  };

  const handleGeneratePRD = () => {
    if (!meetingId) {
      toast({
        title: "No Active Meeting",
        description: "Please start a meeting to generate a PRD.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Generating PRD",
      description: "Creating a Product Requirements Document from meeting content.",
    });
    // TODO: Implement PRD generation
  };

  const handleQuickActions = () => {
    toast({
      title: "Quick Actions",
      description: "Additional features coming soon!",
    });
  };

  return (
    <div className="fixed bottom-6 right-6 flex items-center space-x-2">
      <Button 
        size="default"
        variant="outline"
        className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm"
        onClick={handleExport}
      >
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>
      
      <Button 
        size="default"
        variant="outline"
        className="bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm"
        onClick={handleGeneratePRD}
      >
        <FileText className="h-4 w-4 mr-2" />
        Generate PRD
      </Button>
    </div>
  );
}
