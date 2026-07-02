import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext'; // Import DataContext

export default function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { currentUser, updateCurrentUser } = useAuth();
  const { quizzes } = useData(); // Access quizzes from context

  // Find the correct quiz from the list of all quizzes
  const quiz = quizzes.find(q => q.id === quizId);
  
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!quiz) return <div className="page-content">Quiz not found!</div>;

  const handleSubmit = () => {
    let score = 0;
    quiz.questions.forEach((q, index) => {
      // Compare user answer index with the 'correct' index saved in your admin quiz data
      if (answers[index] === q.correct) {
        score += (100 / quiz.questions.length);
      }
    });

    const finalScore = Math.round(score);
    
    // Save to student's record
    updateCurrentUser({
      quizScores: { ...currentUser.quizScores, [quizId]: finalScore }
    });
    
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="page-content">
        <h2>Quiz Completed! 🎉</h2>
        <p>Your score: <strong>{currentUser.quizScores[quizId]}%</strong></p>
        <button onClick={() => navigate('/student/dashboard')} className="btn btn-primary">Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="page-content">
      <h1>{quiz.title}</h1>
      <p>{quiz.description}</p>
      
      {quiz.questions.map((q, i) => (
        <div key={q.id} className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
          <p><strong>{i + 1}. {q.question}</strong></p>
          {q.options.map((opt, optIndex) => (
            <label key={optIndex} style={{ display: 'block', padding: '0.5rem', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name={`question-${q.id}`} 
                onChange={() => setAnswers({...answers, [i]: optIndex})} 
                style={{ marginRight: '0.5rem' }}
              />
              {opt}
            </label>
          ))}
        </div>
      ))}
      <button onClick={handleSubmit} className="btn btn-primary">Submit Quiz</button>
    </div>
  );
}