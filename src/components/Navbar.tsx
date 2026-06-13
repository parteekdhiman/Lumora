import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/useAuthStore";
import { ThemeToggle } from "@/components/ThemeToggle";
import { 
  Menu, 
  X, 
  Briefcase, 
  Search, 
  User as UserIcon, 
  Bookmark,
  LogOut,
  LayoutDashboard,
  MessageSquare
} from "lucide-react";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isEmployer = user?.role === "employer";

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Lumora
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex md:items-center md:gap-6">
          <nav className="flex items-center gap-6 text-sm font-medium">
            {(!isAuthenticated || !isEmployer) && (
              <>
                <Link to="/jobs" className="transition-colors hover:text-primary text-foreground/80">
                  Find Jobs
                </Link>
                <Link to="/advanced-search" className="flex items-center gap-1 transition-colors hover:text-primary text-foreground/80">
                  <Search className="h-4 w-4" />
                  Advanced Search
                </Link>
              </>
            )}
            
            {isAuthenticated && isEmployer && (
              <>
                <Link to="/post-job" className="transition-colors hover:text-primary text-foreground/80">
                  Post a Job
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-4 border-l pl-6">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                
                <Link to="/inbox">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Inbox
                  </Button>
                </Link>
                
                {!isEmployer && (
                  <Link to="/saved">
                    <Button variant="ghost" size="icon" className="relative">
                      <Bookmark className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                
                <Link to="/profile">
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <UserIcon className="h-5 w-5" />
                  </Button>
                </Link>
                
                <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm">Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="inline-flex items-center justify-center p-2 rounded-md md:hidden text-foreground hover:bg-muted"
          onClick={toggleMenu}
        >
          {isMenuOpen ? (
            <X className="h-6 w-6 block" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6 block" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t">
          <div className="space-y-1 px-4 pb-3 pt-2">
            {(!isAuthenticated || !isEmployer) && (
              <>
                <Link
                  to="/jobs"
                  className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                  onClick={toggleMenu}
                >
                  Find Jobs
                </Link>
                <Link
                  to="/advanced-search"
                  className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                  onClick={toggleMenu}
                >
                  Advanced Search
                </Link>
              </>
            )}
            
            {isAuthenticated ? (
              <>
                {isEmployer && (
                  <Link
                    to="/post-job"
                    className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                    onClick={toggleMenu}
                  >
                    Post a Job
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                  onClick={toggleMenu}
                >
                  Dashboard
                </Link>
                <Link
                  to="/inbox"
                  className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                  onClick={toggleMenu}
                >
                  Inbox
                </Link>
                {!isEmployer && (
                  <Link
                    to="/saved"
                    className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                    onClick={toggleMenu}
                  >
                    Saved Jobs
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                  onClick={toggleMenu}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    toggleMenu();
                  }}
                  className="block w-full text-left rounded-md px-3 py-2 text-base font-medium text-destructive hover:bg-muted"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-4 flex flex-col gap-2 p-3">
                <Link to="/auth" onClick={toggleMenu}>
                  <Button variant="outline" className="w-full">Log in</Button>
                </Link>
                <Link to="/auth" onClick={toggleMenu}>
                  <Button className="w-full">Sign up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;