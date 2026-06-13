import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Mail, Phone, MapPin, Briefcase } from "lucide-react";
import ResumeManager from "@/components/ResumeManager";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/utils/api";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const { user } = useAuthStore();
  const isJobseeker = user?.role === "jobseeker";
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: "",
    location: "San Francisco, CA",
    title: "Software Engineer",
    bio: "Passionate professional with experience building modern applications.",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSave = async () => {
    try {
      await api.put('/users/profile', {
        name: formData.name,
        profile: {
          bio: formData.bio,
          title: formData.title,
          location: formData.location,
        }
      });
      toast({ title: "Profile updated successfully!" });
    } catch (error) {
      toast({ title: "Failed to update profile", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Profile Form */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold mb-6">Profile Settings</h1>

            <Card className="p-8 mb-6">
              <div className="flex items-center gap-6 mb-8">
                <div className="h-24 w-24 rounded-full bg-primary flex items-center justify-center">
                  <User className="h-12 w-12 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold">{user?.name || "John Doe"}</h2>
                  <p className="text-muted-foreground">{user?.email || "john.doe@email.com"}</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Change Photo
                  </Button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="name" value={formData.name} onChange={handleChange} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="email" type="email" defaultValue={user?.email || ""} className="pl-10" disabled />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="phone" value={formData.phone} onChange={handleChange} className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="location" value={formData.location} onChange={handleChange} className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Professional Title</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="title" value={formData.title} onChange={handleChange} className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea 
                    id="bio" 
                    rows={4}
                    value={formData.bio}
                    onChange={handleChange}
                    className="resize-none"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button size="lg" onClick={handleSave}>Save Changes</Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Resume Manager Sidebar (Only for Jobseekers) */}
          <div className="lg:col-span-1 space-y-6">
            {isJobseeker && (
              <ResumeManager />
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Profile;
