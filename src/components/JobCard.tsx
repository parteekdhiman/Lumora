import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, DollarSign, Briefcase, Clock, Bookmark, BookmarkCheck } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import api from "@/utils/api";
import { cn } from "@/lib/utils";
import { useSaveJob, useUnsaveJob } from "@/hooks/useSavedJobs";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  tags?: string[];
  isSaved?: boolean;
  isApplied?: boolean;
  isActive?: boolean;
  onToggleStatus?: (id: string) => void;
}

const JobCard = ({ id, title, company, location, type, salary, tags = [], isSaved: initialIsSaved, isApplied, isActive = true, onToggleStatus }: JobCardProps) => {
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(initialIsSaved || false);
  const [isSaving, setIsSaving] = useState(false);

  const saveMutation = useSaveJob();
  const unsaveMutation = useUnsaveJob();

  const handleSaveJob = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You must be signed in to save jobs",
      });
      return;
    }

    if (user?.role !== "jobseeker") {
      toast({
        title: "Not allowed",
        description: "Only jobseekers can save jobs",
      });
      return;
    }

    setIsSaving(true);
    try {
      if (isSaved) {
        await unsaveMutation.mutateAsync(id);
        setIsSaved(false);
        toast({
          title: "Job removed",
          description: "Removed from your saved jobs",
        });
      } else {
        await saveMutation.mutateAsync(id);
        setIsSaved(true);
        toast({
          title: "Job saved",
          description: "Added to your saved jobs",
        });
      }
    } catch (error) {
      // Errors handled by the hook's toast
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-6 transition-all hover:shadow-lg border bg-card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-4 flex-1">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-muted flex-shrink-0">
            <Briefcase className="h-7 w-7 text-primary" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Link to={`/jobs/${id}`}>
                <h3 className="font-semibold text-lg text-foreground hover:text-primary transition-colors truncate">
                  {title}
                </h3>
              </Link>
              {!isActive && (
                <Badge variant="destructive" className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100 uppercase text-[10px] tracking-wider font-bold px-2 py-0.5">
                  Closed
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground font-medium mb-3">{company}</p>
            
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{location}</span>
              </div>
              <div className="flex items-center gap-1">
                <Briefcase className="h-4 w-4" />
                <span>{type}</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                <span>{salary}</span>
              </div>
            </div>
            
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9"
            onClick={handleSaveJob}
            aria-label={isSaved ? "Unsave job" : "Save job"}
            disabled={isSaving}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 fill-primary text-primary" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
          {(!isAuthenticated || user?.role === "jobseeker") ? (
            <Link to={`/jobs/${id}`}>
              <Button size="sm" variant={isApplied ? "outline" : "default"} className="whitespace-nowrap">
                {isApplied ? "View Details" : "Apply Now"}
              </Button>
            </Link>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to={`/jobs/${id}`}>
                <Button size="sm" variant="outline" className="w-full whitespace-nowrap">
                  View Details
                </Button>
              </Link>
              <Link to={`/jobs/${id}/applicants`}>
                <Button size="sm" className="w-full whitespace-nowrap">
                  View Applicants
                </Button>
              </Link>
              {onToggleStatus && (
                <Button 
                  size="sm" 
                  variant={isActive ? "destructive" : "secondary"} 
                  className="w-full whitespace-nowrap"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleStatus(id);
                  }}
                >
                  {isActive ? "Close Job" : "Reopen Job"}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default JobCard;