import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import JobCard from "@/components/JobCard";
import { Card } from "@/components/ui/card";
import { BookmarkIcon, Loader2 } from "lucide-react";
import { useSavedJobs } from "@/hooks/useSavedJobs";

const SavedJobs = () => {
  const { data: savedJobs = [], isLoading, isError } = useSavedJobs();

  return (
    <div className="w-full">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <BookmarkIcon className="h-8 w-8 text-primary" />
            Saved Jobs
          </h1>
          <p className="text-muted-foreground">
            You have {savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : savedJobs.length > 0 ? (
          <div className="space-y-4">
            {savedJobs.map((job: any) => (
              <JobCard 
                key={job._id} 
                id={job._id}
                title={job.title}
                company={job.companyName}
                location={job.location}
                type={job.jobType}
                salary={`$${job.salaryRange.min.toLocaleString()} - $${job.salaryRange.max.toLocaleString()}`}
                tags={job.skills}
                isSaved={true} 
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <BookmarkIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No saved jobs yet</h2>
            <p className="text-muted-foreground mb-4">
              Start exploring jobs and save the ones you're interested in!
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;