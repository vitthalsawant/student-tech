import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TopicDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    fetchTopic();
  }, [id]);

  const fetchTopic = async () => {
    try {
      const response = await axios.get(`${API}/topics/${id}`);
      setTopic(response.data);
    } catch (error) {
      console.error("Fetch topic error:", error);
      toast.error("Failed to load topic");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      await axios.post(`${API}/topics/${id}/complete`);
      setTopic({ ...topic, completed: true });
      toast.success("Topic marked as completed!");
    } catch (error) {
      console.error("Complete error:", error);
      toast.error("Failed to mark as completed");
    } finally {
      setCompleting(false);
    }
  };

  const handleTakeQuiz = () => {
    navigate(`/quiz/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-400">Topic not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl">
          {/* Topic Header */}
          <div className="mb-8">
            <h1 
              data-testid="topic-title"
              className="text-4xl sm:text-5xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {topic.title}
            </h1>
            <p data-testid="topic-description" className="text-base sm:text-lg text-gray-300 leading-relaxed">
              {topic.description}
            </p>
          </div>

          {/* Progress Status */}
          <div className="card mb-8 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                {topic.completed ? (
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                ) : (
                  <Circle className="w-8 h-8 text-gray-400" />
                )}
                <div>
                  <p className="text-lg font-semibold">
                    {topic.completed ? "Completed!" : "In Progress"}
                  </p>
                  <p className="text-sm text-gray-400">
                    {topic.completed ? "Keep learning!" : "Mark as complete when done"}
                  </p>
                </div>
              </div>
              {!topic.completed && (
                <button
                  data-testid="mark-complete-btn"
                  onClick={handleComplete}
                  disabled={completing}
                  className="btn btn-primary"
                >
                  {completing ? "Marking..." : "Mark as Completed"}
                </button>
              )}
            </div>
          </div>

          {/* Subtopics */}
          <div className="mb-8">
            <h2 
              className="text-2xl sm:text-3xl font-semibold mb-6"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Key Subtopics
            </h2>
            <div className="space-y-4">
              {topic.subtopics && topic.subtopics.length > 0 ? (
                topic.subtopics.map((subtopic, index) => (
                  <div key={index} data-testid={`subtopic-${index}`} className="card">
                    <h3 className="text-xl font-semibold mb-2 text-blue-300">
                      {subtopic.name}
                    </h3>
                    <p className="text-gray-300">{subtopic.explanation}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No subtopics available</p>
              )}
            </div>
          </div>

          {/* Quiz CTA */}
          <div className="card text-center p-8 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/30">
            <h2 
              className="text-2xl sm:text-3xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Test Your Knowledge
            </h2>
            <p className="text-gray-300 mb-6">
              Take an AI-generated quiz to practice what you've learned.
            </p>
            <button
              data-testid="take-quiz-btn"
              onClick={handleTakeQuiz}
              className="btn btn-primary px-8 py-3"
            >
              Take Quiz
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}