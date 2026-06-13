import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import JobCard from "@/components/JobCard";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import MessagePanel from "@/components/MessagePanel";
import { RecentMessagesWidget } from "@/components/RecentMessagesWidget";
import api from "@/utils/api";
import { 
  Plus, Briefcase, Users, FileText, BookmarkIcon, 
  TrendingUp, Calendar, CheckCircle, MessageSquare, Send, Loader2
} from "lucide-react";
import { motion } from "framer-motion";

// API Fetchers
const fetchEmployerJobs = async () => {
  try {
    const { data } = await api.get('/jobs/employer');
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    console.error("Failed to fetch employer jobs", error);
    throw error; // Let react-query catch it for isError
  }
};

const fetchMyApplications = async () => {
  try {
    const { data } = await api.get('/applications/me');
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    console.error("Failed to fetch applications", error);
    throw error;
  }
};

const fetchSavedJobs = async () => {
  try {
    const { data } = await api.get('/users/saved-jobs');
    return Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
  } catch (error) {
    console.error("Failed to fetch saved jobs", error);
    throw error;
  }
};

const Dashboard = () => {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
  const [messageRecipient, setMessageRecipient] = useState<{id: string, name: string} | null>(null);

  // Queries
  const { 
    data: employerJobs = [], 
    isLoading: employerJobsLoading, 
    isError: employerJobsError,
    refetch: refetchEmployerJobs
  } = useQuery({
    queryKey: ['employerJobs'],
    queryFn: fetchEmployerJobs,
    enabled: !!user && user.role === 'employer',
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 mins
  });

  const { 
    data: applications = [], 
    isLoading: appsLoading, 
    isError: appsError,
    refetch: refetchApps
  } = useQuery({
    queryKey: ['myApplications'],
    queryFn: fetchMyApplications,
    enabled: !!user && user.role === 'jobseeker',
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { data: savedJobs = [], isLoading: savedLoading } = useQuery({
    queryKey: ['savedJobs'],
    queryFn: fetchSavedJobs,
    enabled: !!user && user.role === 'jobseeker',
    retry: 1,
  });

  const handleContactEmployer = (employerId: string, employerName: string) => {
    setMessageRecipient({ id: employerId, name: employerName });
    setIsMessagePanelOpen(true);
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await api.patch(`/jobs/${id}/status`);
      toast({ title: "Success", description: res.data.message });
      refetchEmployerJobs();
    } catch (error: any) {
      toast({ 
        title: "Error", 
        description: error.response?.data?.message || "Failed to toggle job status", 
        variant: "destructive" 
      });
    }
  };

  if (!user) return null;

  // Real Dynamic Stats Calculation
  const isEmployer = user.role === 'employer';
  
  // Employer Stats
  const activeJobsCount = employerJobs?.length || 0;
  const totalApplicants = Array.isArray(employerJobs) 
    ? employerJobs.reduce((sum: number, job: any) => sum + (job?.applicants?.length || 0), 0) 
    : 0;

  // Jobseeker Stats
  const appliedCount = applications?.length || 0;
  const savedCount = savedJobs?.length || 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="w-full">
      <main className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-bold text-foreground mb-3 tracking-tight">
            Welcome back, {user.name}!
          </h1>
          <p className="text-lg text-muted-foreground">
            {isEmployer 
              ? "Manage your active job postings and review applications." 
              : "Track your career progress and discover new opportunities."}
          </p>
        </motion.div>

        {isEmployer ? (
          <motion.div variants={containerVariants} initial="hidden" animate="show">
            {/* Employer Stats */}
            <div className="grid md:grid-cols-2 gap-6 mb-12">
              <motion.div variants={itemVariants}>
                <StatCard title="Active Jobs" value={activeJobsCount} icon={<Briefcase className="h-4 w-4 text-muted-foreground" />} subtitle="Currently hiring" />
              </motion.div>
              <motion.div variants={itemVariants}>
                <StatCard title="Total Applicants" value={totalApplicants} icon={<Users className="h-4 w-4 text-muted-foreground" />} subtitle="Across all jobs" progressValue={totalApplicants} progressMax={100} progressColor="bg-primary" />
              </motion.div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <h2 className="text-2xl font-bold tracking-tight">Your Job Postings</h2>
              <Link to="/post-job">
                <Button className="rounded-full shadow-md"><Plus className="h-4 w-4 mr-2" /> Post New Job</Button>
              </Link>
            </div>

            {employerJobsError ? (
              <ErrorState 
                title="Failed to Load Jobs"
                message="We couldn't connect to the server to fetch your job postings."
                onRetry={refetchEmployerJobs} 
              />
            ) : employerJobsLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => <div key={i} className="h-48 bg-muted/50 rounded-xl animate-pulse" />)}
              </div>
            ) : !Array.isArray(employerJobs) || employerJobs.length === 0 ? (
              <EmptyState 
                icon={Briefcase} 
                title="No Active Jobs" 
                description="You haven't posted any jobs yet. Start hiring top talent today!"
                action={<Link to="/post-job"><Button className="rounded-full mt-4">Post a Job</Button></Link>}
              />
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {(employerJobs || []).map((job: any) => (
                  <motion.div key={job?._id || Math.random()} variants={itemVariants} className="relative">
                    <JobCard {...job} id={job?._id} isActive={job?.isActive} onToggleStatus={handleToggleStatus} />
                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                      {job?.applicants?.length || 0} applicants
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <div className="mt-12 mb-8">
              <RecentMessagesWidget onMessageClick={(id, name) => {
                setMessageRecipient({ id, name });
                setIsMessagePanelOpen(true);
              }} />
            </div>
          </motion.div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="show">
            {/* Jobseeker Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <motion.div variants={itemVariants}>
                <StatCard title="Applications" value={appliedCount} icon={<FileText className="h-4 w-4 text-muted-foreground" />} subtitle="Active submissions" progressValue={appliedCount} progressMax={20} progressColor="bg-primary" />
              </motion.div>
              <motion.div variants={itemVariants}>
                <StatCard title="Saved Jobs" value={savedCount} icon={<BookmarkIcon className="h-4 w-4 text-muted-foreground" />} subtitle="Bookmarked" progressValue={savedCount} progressMax={30} progressColor="bg-green-500" />
              </motion.div>
              <motion.div variants={itemVariants}>
                <StatCard title="Profile Views" value={user.profile?.views || 0} icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} subtitle="By employers" progressValue={user.profile?.views || 0} progressMax={50} progressColor="bg-purple-500" />
              </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold tracking-tight">Recent Applications</h2>
                  <Link to="/jobs"><Button variant="outline" size="sm" className="rounded-full">Browse Jobs</Button></Link>
                </div>

                {appsError ? (
                  <ErrorState 
                    title="Failed to Load Applications"
                    message="We encountered an error retrieving your application history."
                    onRetry={refetchApps} 
                  />
                ) : appsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map(i => <div key={i} className="h-32 bg-muted/50 rounded-xl animate-pulse" />)}
                  </div>
                ) : !Array.isArray(applications) || applications.length === 0 ? (
                  <EmptyState 
                    icon={FileText} 
                    title="No Applications Yet" 
                    description="You haven't applied to any jobs. Explore our listings to find your next role."
                    action={<Link to="/jobs"><Button className="rounded-full mt-4">Find Jobs</Button></Link>}
                  />
                ) : (
                  <div className="space-y-4">
                    {(applications || []).map((app: any) => (
                      <motion.div key={app?._id || Math.random()} variants={itemVariants} className="relative group">
                        <JobCard {...app?.jobId} id={app?.jobId?._id} isApplied={true} />
                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="secondary" className="h-8 px-3 rounded-full" onClick={() => handleContactEmployer(app?.jobId?.employerId, app?.jobId?.company)}>
                            <MessageSquare className="h-4 w-4 mr-2" /> Message
                          </Button>
                        </div>
                        <div className="absolute bottom-4 right-4 bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-bold border">
                          {app?.status || "Applied"}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="h-full">
                <RecentMessagesWidget onMessageClick={(id, name) => {
                  setMessageRecipient({ id, name });
                  setIsMessagePanelOpen(true);
                }} />
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Message Panel */}
      <Sheet open={isMessagePanelOpen} onOpenChange={setIsMessagePanelOpen}>
        <SheetContent side="right" className="w-full sm:w-[400px] p-0 border-l shadow-2xl flex flex-col">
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

export default Dashboard;