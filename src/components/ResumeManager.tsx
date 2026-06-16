import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  FileText, UploadCloud, Trash2, Eye, Download, Sparkles, Loader2, RefreshCw 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import api from "@/utils/api";

export const ResumeManager = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  // Fetch Resume Data
  const { data, isLoading } = useQuery({
    queryKey: ["resume"],
    queryFn: async () => {
      try {
        const res = await api.get("/resumes/me");
        return res.data;
      } catch (err: any) {
        if (err.response?.status === 404) return null; // No resume yet
        throw err;
      }
    },
  });

  // Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await api.post("/resumes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onMutate: () => setUploading(true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume"] });
      toast({ title: "Resume Uploaded", description: "Your resume has been saved securely." });
    },
    onError: () => {
      toast({ title: "Upload Failed", description: "Failed to upload resume. Please try again.", variant: "destructive" });
    },
    onSettled: () => setUploading(false),
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete("/resumes/delete");
    },
    onSuccess: () => {
      queryClient.setQueryData(["resume"], null);
      toast({ title: "Resume Deleted", description: "Your resume was removed successfully." });
    },
    onError: () => {
      toast({ title: "Delete Failed", description: "Failed to delete resume.", variant: "destructive" });
    }
  });

  // Analyze Mutation
  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/resumes/analyze");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume"] });
      toast({ title: "Analysis Complete", description: "AI has finished reviewing your resume." });
    },
    onError: (error: any) => {
      toast({ 
        title: "Analysis Failed", 
        description: error.response?.data?.message || "AI could not process your resume at this time.", 
        variant: "destructive" 
      });
    }
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({ title: "Invalid File", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File Too Large", description: "Max file size is 5MB.", variant: "destructive" });
      return;
    }
    uploadMutation.mutate(file);
    e.target.value = ''; // Reset input
  };

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="h-48 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  const resume = data;
  const analysis = resume?.resumeAnalysis;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="bg-muted/30 pb-4 border-b">
          <CardTitle className="text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> 
            Resume Status
          </CardTitle>
          <CardDescription>Manage your persistent resume profile</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {!resume ? (
            // Empty State
            <div className="text-center py-8 border-2 border-dashed rounded-lg border-muted">
              <UploadCloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Resume Uploaded</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Upload your PDF resume to unlock AI analysis and one-click applications. (Max 5MB)
              </p>
              <div className="relative inline-block">
                <Input 
                  type="file" 
                  accept=".pdf" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <Button disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <UploadCloud className="h-4 w-4 mr-2" />}
                  {uploading ? "Uploading..." : "Upload Resume"}
                </Button>
              </div>
            </div>
          ) : (
            // Uploaded State
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-green-600 bg-green-50 px-4 py-3 rounded-md border border-green-200">
                <FileText className="h-5 w-5" />
                <span className="font-semibold">✔ Resume Uploaded</span>
              </div>
              
              <div className="bg-muted/30 p-4 rounded-lg space-y-1">
                <p className="text-sm"><strong>Filename:</strong> {resume.resumeFileName}</p>
                <p className="text-sm text-muted-foreground">
                  <strong>Uploaded:</strong> {new Date(resume.resumeUploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" size="sm" onClick={() => window.open(resume.resumeUrl, "_blank")}>
                  <Eye className="h-4 w-4 mr-2" /> View
                </Button>
                
                {/* Download uses an invisible anchor */}
                <a href={resume.resumeUrl} download={resume.resumeFileName} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" /> Download
                  </Button>
                </a>
                
                <div className="relative inline-block">
                  <Input 
                    type="file" 
                    accept=".pdf" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                  <Button variant="outline" size="sm" disabled={uploading}>
                    {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                    Replace
                  </Button>
                </div>
                
                <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending}>
                  {deleteMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                  Delete
                </Button>
              </div>

              <div className="pt-4 border-t">
                <Button 
                  className="w-full gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  onClick={() => analyzeMutation.mutate()}
                  disabled={analyzeMutation.isPending}
                >
                  {analyzeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {analyzeMutation.isPending ? "Analyzing with OpenRouter AI..." : "Analyze Resume"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Analysis Result UI */}
      {analysis && (
        <Card className="border-t-4 border-t-purple-500 shadow-md">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Resume Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4 bg-muted/30 p-4 rounded-lg">
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="font-medium">ATS Match Score</span>
                  <span className="font-bold text-purple-600">{analysis.atsScore}/100</span>
                </div>
                <Progress value={analysis.atsScore} className="h-2" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-green-600 mb-2">Strengths</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {analysis.strengths?.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-amber-600 mb-2">Missing Skills</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {analysis.missingSkills?.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              
              <div className="md:col-span-2">
                <h4 className="font-semibold text-blue-600 mb-2">Suggested Improvements</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {analysis.improvements?.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {analysis.recommendation && (
                <div className="md:col-span-2 bg-blue-50 border border-blue-100 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-1">Hiring Recommendation</h4>
                  <p className="text-sm text-blue-900 leading-relaxed">{analysis.recommendation}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ResumeManager;
