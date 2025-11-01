import { Link, useLocation } from "react-router-dom";
import { BookOpen } from "lucide-react";

export default function Header() {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <BookOpen className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              LearnSphere
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              data-testid="nav-home"
              className={`nav-link ${isActive('/') ? 'text-white' : ''}`}
            >
              Home
            </Link>
            <Link 
              to="/topics" 
              data-testid="nav-topics"
              className={`nav-link ${isActive('/topics') ? 'text-white' : ''}`}
            >
              Topics
            </Link>
            <Link 
              to="/blogs" 
              data-testid="nav-blogs"
              className={`nav-link ${isActive('/blogs') ? 'text-white' : ''}`}
            >
              Blogs
            </Link>
            <Link 
              to="/projects" 
              data-testid="nav-projects"
              className={`nav-link ${isActive('/projects') ? 'text-white' : ''}`}
            >
              Projects
            </Link>
            <Link 
              to="/events" 
              data-testid="nav-events"
              className={`nav-link ${isActive('/events') ? 'text-white' : ''}`}
            >
              Events
            </Link>
          </nav>

          {/* Mobile Menu - Simplified */}
          <div className="md:hidden flex gap-4">
            <Link to="/topics" className="text-sm text-gray-300 hover:text-white">Topics</Link>
            <Link to="/blogs" className="text-sm text-gray-300 hover:text-white">Blogs</Link>
            <Link to="/projects" className="text-sm text-gray-300 hover:text-white">Projects</Link>
            <Link to="/events" className="text-sm text-gray-300 hover:text-white">Events</Link>
          </div>
        </div>
      </div>
    </header>
  );
}