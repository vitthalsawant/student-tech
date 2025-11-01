import { Link } from "react-router-dom";
import { BookOpen, Zap, Users, Calendar, Code2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MouseFollowAnimation from "@/components/MouseFollowAnimation";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <MouseFollowAnimation />
        <div className="container mx-auto text-center relative z-10">
          <h1 
            data-testid="hero-title"
            className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-500 bg-clip-text text-transparent"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Master Tech Skills
            <br />
            Build Your Future
          </h1>
          <p 
            data-testid="hero-description"
            className="text-base sm:text-lg text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Explore technical topics, practice with AI-generated quizzes, connect with a vibrant community, and discover tech events near you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/topics" data-testid="get-started-btn">
              <button className="btn btn-primary px-8 py-3 text-lg">
                Get Started
              </button>
            </Link>
            <Link to="/events" data-testid="explore-events-btn">
              <button className="btn btn-secondary px-8 py-3 text-lg">
                Explore Events
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <h2 
            className="text-3xl sm:text-4xl font-bold text-center mb-16"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Everything You Need to Learn
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <FeatureCard
              icon={<BookOpen className="w-10 h-10 text-blue-400" />}
              title="Topic Explorer"
              description="Search and learn any tech topic with AI-generated content and progress tracking."
            />
            <FeatureCard
              icon={<Zap className="w-10 h-10 text-purple-400" />}
              title="Smart Quizzes"
              description="Test your knowledge with AI-generated quizzes and track your scores."
            />
            <FeatureCard
              icon={<Users className="w-10 h-10 text-blue-400" />}
              title="Community Blogs"
              description="Share knowledge, read tutorials, and engage with fellow learners."
            />
            <FeatureCard
              icon={<Code2 className="w-10 h-10 text-purple-400" />}
              title="Open Source Projects"
              description="Showcase your projects with live previews and discover amazing work from others."
            />
            <FeatureCard
              icon={<Calendar className="w-10 h-10 text-blue-400" />}
              title="Tech Events"
              description="Discover hackathons, meetups, and webinars happening in your city."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="card text-center max-w-3xl mx-auto p-12 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30">
            <h2 
              className="text-3xl sm:text-4xl font-bold mb-6"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Start Your Learning Journey Today
            </h2>
            <p className="text-base sm:text-lg text-gray-300 mb-8">
              Join thousands of students and graduates mastering tech skills.
            </p>
            <Link to="/topics" data-testid="cta-start-learning-btn">
              <button className="btn btn-primary px-10 py-4 text-lg">
                Start Learning
              </button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="card text-center p-8 hover:shadow-xl">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
        {title}
      </h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
}