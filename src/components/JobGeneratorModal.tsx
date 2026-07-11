import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import api from "@/utils/api";

interface JobGeneratorModalProps {
  onSuccess: (jobData: any, originalFormData: any) => void;
}

export const JobGeneratorModal = ({ onSuccess }: JobGeneratorModalProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    skills: "",
    experienceLevel: "Mid-Level",
    employmentType: "Full-time",
    additionalDetails: ""
  });
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async (dataToSubmit: typeof formData) => {
      const { data } = await api.post("/ai/generate-job", dataToSubmit);
      return data.data;
    },
    onSuccess: (data) => {
      onSuccess(data, formData);
      toast({
        title: "Job Generated!",
        description: "AI has successfully drafted the job description.",
      });
      setOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.response?.data?.message || "Failed to generate job description.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!formData.title || !formData.company || !formData.skills) {
      toast({
        title: "Missing fields",
        description: "Please provide at least a Job Title, Company, and required Skills.",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 border-primary text-primary hover:bg-primary/10">
          <Sparkles className="h-4 w-4" />
          Generate with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Job Generator
          </DialogTitle>
          <DialogDescription>
            Tell our AI what kind of candidate you need, and we'll draft the perfect job description for you.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto px-1">
          <div className="space-y-2">
            <Label>Job Title <span className="text-destructive">*</span></Label>
            <Input 
              placeholder="e.g. Senior MERN Stack Developer" 
              value={formData.title} 
              onChange={e => handleInputChange('title', e.target.value)} 
            />
          </div>

          <div className="space-y-2">
            <Label>Company <span className="text-destructive">*</span></Label>
            <Input 
              placeholder="e.g. Acme Corp" 
              value={formData.company} 
              onChange={e => handleInputChange('company', e.target.value)} 
            />
          </div>

          <div className="space-y-2">
            <Label>Required Skills <span className="text-destructive">*</span></Label>
            <Input 
              placeholder="e.g. React, Node.js, MongoDB, TypeScript" 
              value={formData.skills} 
              onChange={e => handleInputChange('skills', e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Experience Level</Label>
              <Select value={formData.experienceLevel} onValueChange={val => handleInputChange('experienceLevel', val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Entry-Level">Entry-Level</SelectItem>
                  <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                  <SelectItem value="Senior">Senior</SelectItem>
                  <SelectItem value="Lead/Manager">Lead/Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Employment Type</Label>
              <Select value={formData.employmentType} onValueChange={val => handleInputChange('employmentType', val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Additional Details (Optional)</Label>
            <Textarea
              placeholder="Mention any specific tools, benefits, or cultural values..."
              value={formData.additionalDetails}
              onChange={(e) => handleInputChange('additionalDetails', e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
          
          <Button 
            className="w-full gap-2" 
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Description
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default JobGeneratorModal;
