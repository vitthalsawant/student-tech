import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TopicsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error("Please enter a topic to search");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/topics/search`, {
        query: searchQuery
      });
      
      toast.success("Topic generated successfully!");
      navigate(`/topics/${response.data.id}`);
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to generate topic. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const popularTopics = [
    "Python Programming",
    "React.js",
    "Machine Learning",
    "SQL Databases",
    "Cloud Computing",
    "Cybersecurity",
    "Data Structures",
    "Docker & Kubernetes"
  ];

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <h1 
            className="text-4xl sm:text-5xl font-bold text-center mb-6"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Explore Tech Topics
          </h1>
          <p className="text-base sm:text-lg text-center text-gray-300 mb-12">
            Search any technology and get AI-generated learning content with subtopics and quizzes.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-12">
            <div className="relative">
              <input
                type="text"
                data-testid="topic-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for any tech topic (e.g., Python, React, AI)..."
                className="input pr-12 text-lg"
                disabled={loading}
              />
              <button
                type="submit"
                data-testid="topic-search-btn"
                disabled={loading}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>

          {/* Popular Topics */}
          <div>
            <h2 className="text-2xl font-semibold mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Popular Topics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {popularTopics.map((topic, index) => (
                <button
                  key={index}
                  data-testid={`popular-topic-${index}`}
                  onClick={() => {
                    setSearchQuery(topic);
                    handleSearch({ preventDefault: () => {} });
                  }}
                  disabled={loading}
                  className="card p-4 text-center hover:scale-105 transition-transform cursor-pointer disabled:opacity-50"
                >
                  <span className="font-medium">{topic}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}