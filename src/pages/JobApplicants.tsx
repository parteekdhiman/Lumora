import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/utils/api";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import MessagePanel from "@/components/MessagePanel";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Mail,
  Phone,
  FileText,
  MessageSquare,
  ArrowLeft,
  UserCircle2,
  Calendar,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const fetchJobApplicants = async (jobId: string) => {
  const { data } = await api.get(`/applications/job/${jobId}`);
  return data;
};

const JobApplicants = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const { toast } = useToast();
  
  const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState<{id: string, name: string} | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['jobApplicants', id],
    queryFn: () => fetchJobApplicants(id as string),
    enabled: !!id && user?.role === 'employer',
  });

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      toast({
        title: "Status updated",
        description: `Applicant status has been changed to ${newStatus}.`,
      });
      refetch();
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Failed to update application status.",
        variant: "destructive"
      });
    }
  };

  const handleMessage = (applicantId: string, applicantName: string) => {
    setMessageRecipient({ id: applicantId, name: applicantName });
    setIsMessagePanelOpen(true);
  };

  if (!user || user.role !== 'employer') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  const applications = data?.data || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link to="/dashboard" className="text-primary hover:underline flex items-center text-sm font-medium mb-4">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Job Applicants
            </h1>
            <p className="text-muted-foreground mt-1">
              Review and manage candidates for this position.
            </p>
          </div>
          <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg font-semibold">
            {data?.pagination?.total || 0} Total Applicants
          </div>
        </div>

        {isError ? (
          <ErrorState 
            title="Failed to load applicants"
            message="We encountered an error retrieving the applicant list."
            onRetry={refetch} 
          />
        ) : isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-muted/50 rounded-xl animate-pulse" />)}
          </div>
        ) : applications.length === 0 ? (
          <EmptyState 
            icon={UserCircle2} 
            title="No Applicants Yet" 
            description="There are currently no applications for this job posting."
            action={<Link to="/dashboard"><Button className="rounded-full mt-4">Go to Dashboard</Button></Link>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {applications.map((app: any) => (
              <Card key={app._id} className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  {/* Applicant Details */}
                  <div className="flex-1 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{app.fullName}</h3>
                        <p className="text-muted-foreground font-medium mt-1 text-sm">Applied on {new Date(app.createdAt).toLocaleDateString()}</p>
                      </div>
                      <Badge variant={
                        app.status === 'hired' ? 'default' : 
                        app.status === 'rejected' ? 'destructive' : 
                        (app.status === 'interview' || app.status === 'shortlisted') ? 'secondary' : 'outline'
                      } className="ml-4 capitalize">
                        {app.status}
                      </Badge>
                    </div>

                    {app.aiScore !== undefined && (
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 my-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${app.aiScore >= 80 ? 'bg-green-100 text-green-700' : app.aiScore >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                            {app.aiScore}
                          </div>
                          <h4 className="font-semibold text-primary">AI Match Score</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">{app.aiScreeningSummary || 'AI evaluation complete.'}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Mail className="h-4 w-4 mr-2" />
                        <a href={`mailto:${app.email}`} className="hover:text-primary hover:underline">{app.email}</a>
                      </div>
                      {app.phone && (
                        <div className="flex items-center text-muted-foreground">
                          <Phone className="h-4 w-4 mr-2" />
                          <a href={`tel:${app.phone}`} className="hover:text-primary hover:underline">{app.phone}</a>
                        </div>
                      )}
                      {app.resumeLink && (
                        <div className="flex items-center text-muted-foreground sm:col-span-2">
                          <FileText className="h-4 w-4 mr-2" />
                          <a href={app.resumeLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center">
                            View Resume <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </div>
                      )}
                    </div>

                    {app.coverLetter && (
                      <div className="mt-4">
                        <h4 className="font-semibold text-sm mb-2 text-foreground">Cover Letter</h4>
                        <div className="bg-muted/30 p-4 rounded-md text-sm text-muted-foreground whitespace-pre-wrap">
                          {app.coverLetter}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Sidebar */}
                  <div className="md:w-64 flex flex-col gap-4 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                        Update Status
                      </label>
                      <Select defaultValue={app.status} onValueChange={(val) => handleStatusChange(app._id, val)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="submitted">Submitted</SelectItem>
                          <SelectItem value="viewed">Viewed</SelectItem>
                          <SelectItem value="shortlisted">Shortlisted</SelectItem>
                          <SelectItem value="interview">Interview</SelectItem>
                          <SelectItem value="hired">Hired</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

                    <Button 
                      className="w-full" 
                      onClick={() => handleMessage(app.jobseekerId._id, app.fullName)}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Message Candidate
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Message Panel */}
      <Sheet open={isMessagePanelOpen} onOpenChange={setIsMessagePanelOpen}>
        <SheetContent side="right" className="w-full sm:w-[400px] p-0 border-l shadow-2xl">
          <SheetHeader className="p-4 border-b bg-muted/30 backdrop-blur-sm">
            <SheetTitle className="text-lg">Contact {messageRecipient?.name}</SheetTitle>
          </SheetHeader>
          {messageRecipient && (
            <MessagePanel 
              recipientId={messageRecipient.id}
              recipientName={messageRecipient.name}
              onClose={() => setIsMessagePanelOpen(false)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default JobApplicants;
