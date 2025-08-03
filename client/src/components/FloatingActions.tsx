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
    <div className="fixed bottom-6 right-6 flex flex-col space-y-3">
      <Button 
        size="icon"
        className="w-12 h-12 bg-accent text-white hover:bg-orange-600 shadow-lg hover:shadow-xl transition-shadow"
        onClick={handleExport}
        title="Export Meeting Notes"
      >
        <Download className="h-5 w-5" />
      </Button>
      
      <Button 
        size="icon"
        className="w-12 h-12 bg-success text-white hover:bg-green-600 shadow-lg hover:shadow-xl transition-shadow"
        onClick={handleGeneratePRD}
        title="Generate PRD"
      >
        <FileText className="h-5 w-5" />
      </Button>
      
      <Button 
        size="icon"
        className="w-14 h-14 bg-primary text-white hover:bg-blue-700 shadow-lg hover:shadow-xl transition-shadow"
        onClick={handleQuickActions}
        title="Quick Actions"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
