import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SalaryComparison from "@/components/SalaryComparison";
import CompanyInsights from "@/components/CompanyInsights";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Briefcase, 
  Clock, 
  DollarSign, 
  BookmarkIcon, 
  Share2, 
  Building, 
  CheckCircle, 
  AlertCircle,
  MessageSquare,
  Send
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import MessagePanel from "@/components/MessagePanel";
import { 
  sanitizeInput, 
  validateEmail, 
  validatePhone, 
  validateUrl 
} from "@/utils/security";
import { getSafeLocalStorage, setSafeLocalStorage } from "@/utils/storage";
import { useQuery } from "@tanstack/react-query";
import api from "@/utils/api";

const JobDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated  } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applicationData, setApplicationData] = useState({
    fullName: "",
    email: "",
    phone: "",
    coverLetter: "",
    resume: "",
  });
  const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
  
  // Skill Gap State
  const [isSkillGapOpen, setIsSkillGapOpen] = useState(false);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState<any>(null);
  const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);
  
  const { data: myApplications = [], refetch: refetchApplications } = useQuery({
    queryKey: ['myApplications'],
    queryFn: async () => {
      const { data } = await api.get('/applications/me');
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!user && user.role === 'jobseeker',
  });

  const existingApplication = myApplications.find((app: any) => 
    (app.jobId?._id === id) || (app.jobId === id)
  );
  
  const isApplied = !!existingApplication;

  const handleApply = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to apply for jobs.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    if (user?.role !== "jobseeker") {
      toast({
        title: "Access Denied",
        description: "Only job seekers can apply for jobs.",
        variant: "destructive",
      });
      return;
    }

    // Pre-fill application data with user info
    setApplicationData({
      fullName: user.name || "",
      email: user.email || "",
      phone: "",
      coverLetter: "",
      resume: "",
    });
    
    setIsApplyOpen(true);
  };

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate application data
    if (!applicationData.fullName || !applicationData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Validate email format
    if (!validateEmail(applicationData.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    // Validate phone number if provided
    if (applicationData.phone && !validatePhone(applicationData.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number.",
        variant: "destructive",
      });
      return;
    }

    // Validate resume URL if provided
    if (applicationData.resume && !validateUrl(applicationData.resume)) {
      toast({
        title: "Invalid Resume URL",
        description: "Please enter a valid URL for your resume.",
        variant: "destructive",
      });
      return;
    }

    // Sanitize user input to prevent XSS attacks
    const sanitizedData = {
      fullName: sanitizeInput(applicationData.fullName),
      email: sanitizeInput(applicationData.email),
      phone: sanitizeInput(applicationData.phone),
      coverLetter: sanitizeInput(applicationData.coverLetter),
      resumeLink: sanitizeInput(applicationData.resume),
    };

    try {
      await api.post('/applications/apply', {
        jobId: id,
        ...sanitizedData,
      });
      await refetchApplications();

      toast({
        title: "Application Submitted!",
        description: "Your application has been sent successfully. We've sent a confirmation to your email.",
      });
    } catch (error: any) {
      console.error("Failed to submit application", error);
      toast({
        title: "Submission Failed",
        description: error.response?.data?.message || "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    }

    setIsApplyOpen(false);
    setApplicationData({ fullName: "", email: "", phone: "", coverLetter: "", resume: "" });
  };

  const { data: job, isLoading: isLoadingJob } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const response = await api.get(`/jobs/${id}`);
      return {
        ...response.data,
        id: response.data._id || response.data.id,
        // The company is nested in employerId if populated.
        // Looking at backend jobController.js getJobById: .populate('employerId', 'name companyName')
        company: response.data.employerId?.companyName || response.data.company
      };
    },
    enabled: !!id
  });

  const handleContactEmployer = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to contact the employer.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    
    setIsMessagePanelOpen(true);
  };

  const handleAnalyzeSkillGap = async () => {
    if (!isAuthenticated) {
      toast({ title: "Login Required", description: "Please login to use AI features.", variant: "destructive" });
      navigate("/auth");
      return;
    }
    if (user?.role !== "jobseeker") {
      toast({ title: "Access Denied", description: "Only job seekers can use this feature.", variant: "destructive" });
      return;
    }
    
    setIsSkillGapOpen(true);
    if (skillGapAnalysis) return; // already analyzed
    
    setIsAnalyzingGap(true);
    try {
      const { data } = await api.get(`/ai/skill-gap/${id}`);
      setSkillGapAnalysis(data.analysis);
    } catch (error: any) {
      toast({
        title: "Analysis Failed",
        description: error.response?.data?.message || "Failed to analyze skill gap.",
        variant: "destructive"
      });
      setIsSkillGapOpen(false);
    } finally {
      setIsAnalyzingGap(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/jobs" className="text-primary hover:underline text-sm">
            ← Back to Jobs
          </Link>
        </div>

        {isLoadingJob ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : !job ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-2">Job not found</h2>
            <p className="text-muted-foreground">The job you are looking for does not exist or has been removed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
            <Card className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                    <Building className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-3xl font-bold">{job.title}</h1>
                      {job.isActive === false && (
                        <Badge variant="destructive" className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100 uppercase text-xs tracking-wider font-bold">
                          Expired
                        </Badge>
                      )}
                    </div>
                    <p className="text-lg text-muted-foreground">{job.company}</p>
                  </div>
                </div>
                {isApplied && (
                  <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Applied</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>{job.type}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>{job.salary}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Posted {job.postedDate}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {job.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>

              <Separator className="my-6" />

              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold mb-3">Job Description</h2>
                  <p className="text-muted-foreground leading-relaxed">{job.description}</p>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-3">Responsibilities</h2>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {job.responsibilities.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-3">Requirements</h2>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {job.requirements.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xl font-semibold mb-3">Benefits</h2>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {job.benefits.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            {/* Salary Comparison Section */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Market Salary Insights</h2>
              <SalaryComparison jobTitle={job.title} />
            </Card>

            {/* Company Insights Section */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">About {job.company}</h2>
              <CompanyInsights company={job.company} />
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24 space-y-4">
              {(!isAuthenticated || user?.role === "jobseeker") && (
                <Dialog open={isApplyOpen} onOpenChange={setIsApplyOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      size="lg" 
                      className="w-full" 
                      onClick={(e) => {
                        if (job?.isActive === false) e.preventDefault();
                        else handleApply();
                      }}
                      disabled={isApplied || job?.isActive === false}
                      variant={job?.isActive === false ? "secondary" : "default"}
                    >
                      {job?.isActive === false ? (
                        "Job Expired"
                      ) : isApplied ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Applied
                        </>
                      ) : (
                        "Apply Now"
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Apply for {job.title}</DialogTitle>
                      <DialogDescription>
                        Fill in your details to submit your application.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitApplication} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input
                          id="fullName"
                          value={applicationData.fullName}
                          onChange={(e) => setApplicationData({ ...applicationData, fullName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={applicationData.email}
                          onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={applicationData.phone}
                          onChange={(e) => setApplicationData({ ...applicationData, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="resume">Resume/CV Link *</Label>
                        <Input
                          id="resume"
                          placeholder="https://drive.google.com/..."
                          value={applicationData.resume}
                          onChange={(e) => setApplicationData({ ...applicationData, resume: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="coverLetter">Cover Letter</Label>
                        <Textarea
                          id="coverLetter"
                          placeholder="Tell us why you're a great fit for this role..."
                          rows={6}
                          value={applicationData.coverLetter}
                          onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button type="submit" className="flex-1">Submit Application</Button>
                        <Button type="button" variant="outline" onClick={() => setIsApplyOpen(false)}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
              
              {(!isAuthenticated || user?.role === "jobseeker") && (
                <Dialog open={isSkillGapOpen} onOpenChange={setIsSkillGapOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="secondary" 
                      size="lg" 
                      className="w-full bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
                      onClick={handleAnalyzeSkillGap}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                      Analyze Skill Gap
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                        AI Skill Gap Analysis
                      </DialogTitle>
                      <DialogDescription>
                        We compared your uploaded resume against {job?.company}'s requirements.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      {isAnalyzingGap ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                          <p className="text-muted-foreground animate-pulse">Analyzing your fit for {job?.title}...</p>
                        </div>
                      ) : skillGapAnalysis ? (
                        <div className="space-y-6">
                          <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                            <h4 className="font-semibold text-primary mb-2">Overall Fit</h4>
                            <p className="text-sm">{skillGapAnalysis.overallFit}</p>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold mb-3 flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-orange-500" /> 
                              Missing Skills
                            </h4>
                            {skillGapAnalysis.missingSkills?.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {skillGapAnalysis.missingSkills.map((skill: string, idx: number) => (
                                  <Badge key={idx} variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-green-600">You seem to have all the required skills!</p>
                            )}
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">Actionable Recommendations</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{skillGapAnalysis.recommendations}</p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </DialogContent>
                </Dialog>
              )}

              <Button 
                variant="outline" 
                size="lg" 
                className="w-full"
                onClick={handleContactEmployer}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Contact Employer
              </Button>
              <Button variant="outline" size="lg" className="w-full">
                <BookmarkIcon className="h-4 w-4 mr-2" />
                Save Job
              </Button>
              <Button variant="outline" size="lg" className="w-full">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>

              <Separator className="my-4" />

              <div>
                <h3 className="font-semibold mb-4">About the Company</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  TechCorp Solutions is a leading technology company specializing in innovative software solutions.
                </p>
                <Button variant="link" className="p-0 h-auto">
                  View Company Profile →
                </Button>
              </div>
              
              {isApplied && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-800">Application Submitted</h4>
                      <p className="text-sm text-green-700 mt-1 mb-2">
                        You applied for this position.
                      </p>
                      
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-semibold text-green-800">Current Status:</span>
                        <Badge variant="outline" className="bg-white capitalize text-green-800 border-green-300">
                          {existingApplication?.status || "submitted"}
                        </Badge>
                      </div>

                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-green-700 mt-1"
                        onClick={() => setIsMessagePanelOpen(true)}
                      >
                        Contact Employer
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
        )}
      </div>

      {/* Message Panel */}
      <Sheet open={isMessagePanelOpen} onOpenChange={setIsMessagePanelOpen}>
        <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col">
          <MessagePanel 
            recipientId={job?.employerId?._id || "employer123"}
            recipientName={job?.company || "Employer"}
            jobId={id}
            onClose={() => setIsMessagePanelOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default JobDetail;