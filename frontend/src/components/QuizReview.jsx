import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "./api";

export default function QuizReview() {
  const { quizId } = useParams();
  const [review, setReview] = useState([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReview();
  }, [quizId]);

  const fetchReview = async () => {
    try {
      const res = await api.get(`/api/quizzes/${quizId}/review`);
      setReview(res.data.review);
      setQuizTitle(res.data.quizTitle);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-6 text-center">{quizTitle} - Review</h1>
      {review.map((q, idx) => (
        <div key={idx} className="mb-4 p-4 border rounded">
          <p className="font-semibold">{idx + 1}. {q.question}</p>

          {q.type === "mcq" && (
            <ul className="list-disc ml-5">
              {q.options.map((opt, i) => (
                <li
                  key={i}
                  className={`${
                    opt === q.studentAnswer
                      ? q.isCorrect
                        ? "text-green-600 font-bold"
                        : "text-red-600 font-bold"
                      : ""
                  }`}
                >
                  {opt} {opt === q.correctAnswer && !q.isCorrect ? "(Correct Answer)" : ""}
                </li>
              ))}
            </ul>
          )}

          {q.type === "fill_blank" && (
            <p>
              Your answer: <span className={q.isCorrect ? "text-green-600" : "text-red-600"}>{q.studentAnswer}</span>
              {!q.isCorrect && (
                <span className="block text-blue-600">Correct answer: {q.correctAnswer}</span>
              )}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
