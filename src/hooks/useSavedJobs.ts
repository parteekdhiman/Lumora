import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/utils/api";
import { useToast } from "@/hooks/use-toast";

export const useSavedJobs = () => {
  return useQuery({
    queryKey: ["savedJobs"],
    queryFn: async () => {
      const res = await api.get("/users/saved-jobs");
      return res.data.savedJobs;
    },
  });
};

export const useSaveJob = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (jobId: string) => {
      const res = await api.post(`/users/saved-jobs/${jobId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save job",
        variant: "destructive",
      });
    },
  });
};

export const useUnsaveJob = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (jobId: string) => {
      const res = await api.delete(`/users/saved-jobs/${jobId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to unsave job",
        variant: "destructive",
      });
    },
  });
};
