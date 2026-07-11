import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";
import { EmptyState } from "@/components/EmptyState";
import { Search, MapPin, Briefcase, Code, Palette, LineChart, Users, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/utils/api";

const fetchStats = async () => {
  const { data } = await api.get('/stats');
  return data.data;
};

const fetchFeaturedJobs = async () => {
  const { data } = await api.get('/jobs?limit=3');
  return data?.data || [];
};

const Index = () => {
  const { user, isAuthenticated } = useAuthStore();
  const isEmployer = user?.role === 'employer';

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['systemStats'],
    queryFn: fetchStats,
  });

  const { data: featuredJobs = [], isLoading: jobsLoading, isError: jobsError } = useQuery({
    queryKey: ['featuredJobs'],
    queryFn: fetchFeaturedJobs,
  });

  const categories = [
    { icon: Code, name: "Development" },
    { icon: Palette, name: "Design" },
    { icon: LineChart, name: "Marketing" },
    { icon: Users, name: "Human Resources" },
    { icon: Briefcase, name: "Business" },
    { icon: Search, name: "Research" }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-24 sm:py-32">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="container mx-auto px-4 relative z-10"
        >
          <div className="max-w-4xl mx-auto text-center mb-12">
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-5xl md:text-7xl font-extrabold text-foreground mb-6 tracking-tight"
            >
              The Next Gen <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">AI Job Platform</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              {isEmployer 
                ? "Hire top talent faster using AI-powered recruitment." 
                : "Find your dream job with AI-powered career tools."}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex justify-center gap-4"
            >
              {isEmployer ? (
                <Link to="/post-job">
                  <Button size="lg" className="rounded-full px-8 py-6 text-lg shadow-xl hover:shadow-primary/25 transition-all">
                    Post a Job
                  </Button>
                </Link>
              ) : (
                <Link to="/jobs">
                  <Button size="lg" className="rounded-full px-8 py-6 text-lg shadow-xl hover:shadow-primary/25 transition-all">
                    Explore Jobs
                  </Button>
                </Link>
              )}
              
              {!isAuthenticated && (
                <Link to="/auth">
                  <Button variant="outline" size="lg" className="rounded-full px-8 py-6 text-lg bg-background/50 backdrop-blur-sm">
                    Join Lumora
                  </Button>
                </Link>
              )}
            </motion.div>
          </div>
        </motion.div>
        
        {/* Abstract Background Shapes */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y bg-muted/20">
        <div className="container mx-auto px-4">
          {statsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              <motion.div variants={itemVariants} className="text-center">
                <h3 className="text-4xl font-bold text-primary mb-2">{stats?.totalJobs || 0}+</h3>
                <p className="text-muted-foreground font-medium">Active Jobs</p>
              </motion.div>
              <motion.div variants={itemVariants} className="text-center">
                <h3 className="text-4xl font-bold text-primary mb-2">Top 1%</h3>
                <p className="text-muted-foreground font-medium">Companies</p>
              </motion.div>
              <motion.div variants={itemVariants} className="text-center">
                <h3 className="text-4xl font-bold text-primary mb-2">{stats?.totalUsers || 0}+</h3>
                <p className="text-muted-foreground font-medium">Candidates</p>
              </motion.div>
              <motion.div variants={itemVariants} className="text-center">
                <h3 className="text-4xl font-bold text-primary mb-2">{stats?.totalApplications || 0}+</h3>
                <p className="text-muted-foreground font-medium">Applications</p>
              </motion.div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Featured Opportunities</h2>
              <p className="text-muted-foreground text-lg">Hand-picked roles from top tech companies.</p>
            </div>
            <Link to="/jobs">
              <Button variant="ghost" className="hover:bg-primary/10">View All Jobs &rarr;</Button>
            </Link>
          </div>
          
          {jobsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted/50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : jobsError ? (
            <EmptyState 
              icon={Briefcase} 
              title="Unable to load jobs" 
              description="Something went wrong while fetching featured opportunities. Please try again." 
            />
          ) : !Array.isArray(featuredJobs) || featuredJobs.length === 0 ? (
            <EmptyState 
              icon={Briefcase} 
              title="No Jobs Found" 
              description="There are currently no active job listings. Please check back later!" 
            />
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="space-y-4"
            >
              {(featuredJobs || []).map((job: any) => (
                <motion.div key={job?._id || Math.random()} variants={itemVariants}>
                  <JobCard {...job} id={job?._id} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Explore by Category</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Find the perfect role in your specific domain.</p>
          </div>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6"
          >
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="p-8 text-center hover:shadow-xl hover:border-primary/50 transition-all duration-300 cursor-pointer group bg-background/50 backdrop-blur-sm">
                    <div className="flex justify-center mb-4">
                      <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                        <Icon className="h-7 w-7 text-primary group-hover:text-primary-foreground" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-sm">{category.name}</h3>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-primary/10 p-1.5 rounded-md">
              <Briefcase className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold text-foreground">Lumora</span>
          </div>
          <p>© 2026 Lumora SaaS. Built for the modern career.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
