import { useState, useEffect } from "react";
import { Github, ExternalLink, Heart, Plus, Eye, Code } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    github_link: "",
    live_preview_link: "",
    tech_stack: "",
    author_name: "",
    project_type: "web"
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error("Fetch projects error:", error);
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const projectData = {
        ...newProject,
        tech_stack: newProject.tech_stack.split(",").map(tech => tech.trim()).filter(tech => tech)
      };
      
      const response = await axios.post(`${API}/projects`, projectData);
      setProjects([response.data, ...projects]);
      setShowCreateDialog(false);
      setNewProject({
        title: "",
        description: "",
        github_link: "",
        live_preview_link: "",
        tech_stack: "",
        author_name: "",
        project_type: "web"
      });
      toast.success("Project shared successfully!");
    } catch (error) {
      console.error("Create project error:", error);
      toast.error("Failed to share project");
    }
  };

  const handleLike = async (projectId) => {
    try {
      const response = await axios.post(`${API}/projects/${projectId}/like`);
      setProjects(projects.map(project => 
        project.id === projectId ? { ...project, likes: response.data.likes } : project
      ));
    } catch (error) {
      console.error("Like error:", error);
      toast.error("Failed to like project");
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 
                className="text-4xl sm:text-5xl font-bold mb-2"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              >
                Open Source Projects
              </h1>
              <p className="text-base text-gray-300">
                Showcase your work and discover amazing projects
              </p>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <button data-testid="share-project-btn" className="btn btn-primary flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Share Project
                </button>
              </DialogTrigger>
              <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Share Your Project
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateProject} className="space-y-4 mt-4">
                  <input
                    type="text"
                    data-testid="project-title-input"
                    placeholder="Project Title"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="text"
                    data-testid="project-author-input"
                    placeholder="Your Name"
                    value={newProject.author_name}
                    onChange={(e) => setNewProject({ ...newProject, author_name: e.target.value })}
                    className="input"
                    required
                  />
                  <textarea
                    data-testid="project-description-input"
                    placeholder="Project Description"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="textarea"
                    rows={5}
                    required
                  />
                  <input
                    type="url"
                    data-testid="project-github-input"
                    placeholder="GitHub Link (https://github.com/...)"
                    value={newProject.github_link}
                    onChange={(e) => setNewProject({ ...newProject, github_link: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="url"
                    data-testid="project-preview-input"
                    placeholder="Live Preview Link (optional)"
                    value={newProject.live_preview_link}
                    onChange={(e) => setNewProject({ ...newProject, live_preview_link: e.target.value })}
                    className="input"
                  />
                  <input
                    type="text"
                    data-testid="project-tech-input"
                    placeholder="Tech Stack (comma-separated, e.g., React, Node.js, MongoDB)"
                    value={newProject.tech_stack}
                    onChange={(e) => setNewProject({ ...newProject, tech_stack: e.target.value })}
                    className="input"
                    required
                  />
                  <select
                    data-testid="project-type-select"
                    value={newProject.project_type}
                    onChange={(e) => setNewProject({ ...newProject, project_type: e.target.value })}
                    className="input"
                  >
                    <option value="web">Web Application</option>
                    <option value="mobile">Mobile App</option>
                    <option value="library">Library/Package</option>
                    <option value="tool">Developer Tool</option>
                    <option value="other">Other</option>
                  </select>
                  <button type="submit" data-testid="submit-project-btn" className="btn btn-primary w-full">
                    Share Project
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Projects List */}
          {loading ? (
            <div className="text-center py-20">
              <p className="text-gray-400">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No projects yet. Be the first to share one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project, index) => (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  onLike={handleLike}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function ProjectCard({ project, onLike, index }) {
  return (
    <div data-testid={`project-card-${index}`} className="card overflow-hidden">
      {/* Live Preview Box */}
      {project.live_preview_link && (
        <div className="w-full h-64 bg-gray-950 border-b border-white/10 relative overflow-hidden">
          <iframe
            src={project.live_preview_link}
            className="w-full h-full"
            title={`${project.title} preview`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            loading="lazy"
          />
          <div className="absolute top-2 right-2">
            <a
              href={project.live_preview_link}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 hover:bg-black/90 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Open
            </a>
          </div>
        </div>
      )}

      {/* Project Info */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-bold flex-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {project.title}
          </h3>
          <span className="badge text-xs ml-2">{project.project_type}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
          <span>By {project.author_name}</span>
        </div>

        <p className="text-gray-300 mb-3 text-sm line-clamp-2">{project.description}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          {project.tech_stack && project.tech_stack.slice(0, 4).map((tech, i) => (
            <span key={i} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <Code className="w-3 h-3" />
              {tech}
            </span>
          ))}
          {project.tech_stack && project.tech_stack.length > 4 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-500/20 text-gray-300">
              +{project.tech_stack.length - 4} more
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <div className="flex items-center gap-4">
            <button
              data-testid={`like-project-${index}-btn`}
              onClick={() => onLike(project.id)}
              className="flex items-center gap-1 text-gray-400 hover:text-red-400 transition-colors"
            >
              <Heart className="w-4 h-4" />
              <span className="text-sm">{project.likes || 0}</span>
            </button>
            <div className="flex items-center gap-1 text-gray-400">
              <Eye className="w-4 h-4" />
              <span className="text-sm">{project.views || 0}</span>
            </div>
          </div>

          <a
            href={project.github_link}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`project-${index}-github-link`}
            className="btn btn-secondary py-1.5 px-4 text-sm flex items-center gap-2"
          >
            <Github className="w-4 h-4" />
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}