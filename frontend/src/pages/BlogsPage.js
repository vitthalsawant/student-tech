import { useState, useEffect } from "react";
import { Heart, MessageCircle, Plus } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newBlog, setNewBlog] = useState({
    title: "",
    content: "",
    author_name: "",
    tags: ""
  });

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(`${API}/blogs`);
      setBlogs(response.data);
    } catch (error) {
      console.error("Fetch blogs error:", error);
      toast.error("Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();
    try {
      const blogData = {
        ...newBlog,
        tags: newBlog.tags.split(",").map(tag => tag.trim()).filter(tag => tag)
      };
      
      const response = await axios.post(`${API}/blogs`, blogData);
      setBlogs([response.data, ...blogs]);
      setShowCreateDialog(false);
      setNewBlog({ title: "", content: "", author_name: "", tags: "" });
      toast.success("Blog created successfully!");
    } catch (error) {
      console.error("Create blog error:", error);
      toast.error("Failed to create blog");
    }
  };

  const handleLike = async (blogId) => {
    try {
      const response = await axios.post(`${API}/blogs/${blogId}/like`);
      setBlogs(blogs.map(blog => 
        blog.id === blogId ? { ...blog, likes: response.data.likes } : blog
      ));
    } catch (error) {
      console.error("Like error:", error);
      toast.error("Failed to like blog");
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
            <div>
              <h1 
                className="text-4xl sm:text-5xl font-bold mb-2"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              >
                Community Blogs
              </h1>
              <p className="text-base sm:text-lg text-gray-300">
                Share knowledge and learn from the community
              </p>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <button data-testid="create-blog-btn" className="btn btn-primary flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create Blog
                </button>
              </DialogTrigger>
              <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Create New Blog
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateBlog} className="space-y-4 mt-4">
                  <input
                    type="text"
                    data-testid="blog-title-input"
                    placeholder="Blog Title"
                    value={newBlog.title}
                    onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="text"
                    data-testid="blog-author-input"
                    placeholder="Your Name"
                    value={newBlog.author_name}
                    onChange={(e) => setNewBlog({ ...newBlog, author_name: e.target.value })}
                    className="input"
                    required
                  />
                  <textarea
                    data-testid="blog-content-input"
                    placeholder="Write your blog content..."
                    value={newBlog.content}
                    onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                    className="textarea"
                    rows={8}
                    required
                  />
                  <input
                    type="text"
                    data-testid="blog-tags-input"
                    placeholder="Tags (comma-separated, e.g., React, Tutorial, Career)"
                    value={newBlog.tags}
                    onChange={(e) => setNewBlog({ ...newBlog, tags: e.target.value })}
                    className="input"
                  />
                  <button type="submit" data-testid="submit-blog-btn" className="btn btn-primary w-full">
                    Publish Blog
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Blogs List */}
          {loading ? (
            <div className="text-center py-20">
              <p className="text-gray-400">Loading blogs...</p>
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No blogs yet. Be the first to create one!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {blogs.map((blog, index) => (
                <BlogCard key={blog.id} blog={blog} onLike={handleLike} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function BlogCard({ blog, onLike, index }) {
  return (
    <div data-testid={`blog-card-${index}`} className="card">
      <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
        {blog.title}
      </h3>
      <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
        <span>By {blog.author_name}</span>
        <span>•</span>
        <span>{new Date(blog.created_at).toLocaleDateString()}</span>
      </div>
      <p className="text-gray-300 mb-4 line-clamp-3">{blog.content}</p>
      <div className="flex items-center gap-4 mb-4">
        {blog.tags && blog.tags.map((tag, i) => (
          <span key={i} className="badge text-xs">{tag}</span>
        ))}
      </div>
      <div className="flex items-center gap-6 pt-4 border-t border-white/10">
        <button
          data-testid={`like-blog-${index}-btn`}
          onClick={() => onLike(blog.id)}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors"
        >
          <Heart className="w-5 h-5" />
          <span>{blog.likes || 0}</span>
        </button>
        <div className="flex items-center gap-2 text-gray-400">
          <MessageCircle className="w-5 h-5" />
          <span>{blog.comments?.length || 0}</span>
        </div>
      </div>
    </div>
  );
}