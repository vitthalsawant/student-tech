import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  const fetchQuiz = async () => {
    try {
      const response = await axios.get(`${API}/topics/${id}/quiz`);
      setQuiz(response.data);
      setAnswers(new Array(response.data.questions.length).fill(-1));
    } catch (error) {
      console.error("Fetch quiz error:", error);
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (answers.includes(-1)) {
      toast.error("Please answer all questions");
      return;
    }

    try {
      const response = await axios.post(`${API}/quiz/submit`, {
        topic_id: id,
        answers: answers
      });
      
      setResults(response.data);
      setSubmitted(true);
      toast.success("Quiz submitted successfully!");
    } catch (error) {
      console.error("Submit quiz error:", error);
      toast.error("Failed to submit quiz");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-400">Quiz not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <h1 
            className="text-4xl sm:text-5xl font-bold text-center mb-12"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Quiz Time!
          </h1>

          {!submitted ? (
            <>
              {/* Questions */}
              <div className="space-y-8 mb-8">
                {quiz.questions.map((question, qIndex) => (
                  <div key={qIndex} data-testid={`question-${qIndex}`} className="card">
                    <p className="text-lg font-semibold mb-4">
                      {qIndex + 1}. {question.question}
                    </p>
                    <div className="space-y-3">
                      {question.options.map((option, oIndex) => (
                        <button
                          key={oIndex}
                          data-testid={`question-${qIndex}-option-${oIndex}`}
                          onClick={() => handleAnswerSelect(qIndex, oIndex)}
                          className={`w-full text-left p-4 rounded-lg border transition-all ${
                            answers[qIndex] === oIndex
                              ? "bg-blue-500/20 border-blue-500 text-white"
                              : "bg-white/5 border-white/10 hover:border-white/30 text-gray-300"
                          }`}
                        >
                          {String.fromCharCode(65 + oIndex)}. {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  data-testid="submit-quiz-btn"
                  onClick={handleSubmit}
                  className="btn btn-primary px-12 py-3 text-lg"
                >
                  Submit Quiz
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Results */}
              <div className="card text-center mb-8 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30 p-8">
                <h2 
                  className="text-3xl font-bold mb-4"
                  style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                >
                  Your Score
                </h2>
                <div className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {Math.round(results.score)}%
                </div>
                <p className="text-xl text-gray-300">
                  {results.correct} out of {results.total} correct
                </p>
              </div>

              {/* Detailed Results */}
              <div className="space-y-6 mb-8">
                <h3 
                  className="text-2xl font-semibold"
                  style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                >
                  Detailed Results
                </h3>
                {results.results.map((result, index) => (
                  <div key={index} className="card">
                    <div className="flex items-start gap-3 mb-3">
                      {result.is_correct ? (
                        <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold mb-2">{result.question}</p>
                        <p className={result.is_correct ? "text-green-400" : "text-red-400"}>
                          Your answer: {String.fromCharCode(65 + result.user_answer)}
                        </p>
                        {!result.is_correct && (
                          <p className="text-blue-400">
                            Correct answer: {String.fromCharCode(65 + result.correct_answer)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  data-testid="back-to-topic-btn"
                  onClick={() => navigate(`/topics/${id}`)}
                  className="btn btn-primary"
                >
                  Back to Topic
                </button>
                <button
                  data-testid="explore-more-btn"
                  onClick={() => navigate("/topics")}
                  className="btn btn-secondary"
                >
                  Explore More Topics
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}