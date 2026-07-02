import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Mock Data
const courses = [
  { id: 1, title: "Introduction to React", description: "Learn the basics of components, props, and state.", duration: "4 weeks" },
  { id: 2, title: "Node.js & Express Essentials", description: "Build scalable backends and APIs.", duration: "5 weeks" },
  { id: 3, title: "Full-Stack Web Development", description: "Master both frontend and backend development.", duration: "12 weeks" }
];

const assignments = [
  { id: 101, courseId: 1, title: "Build a Todo App", dueDate: "2026-07-10" },
  { id: 102, courseId: 2, title: "Create a REST API", dueDate: "2026-07-15" }
];

// API Routes
app.get('/api/courses', (req, res) => {
  res.json(courses);
});

app.get('/api/assignments', (req, res) => {
  res.json(assignments);
});

// Mock Route to handle assignment submission
app.post('/api/submissions', (req, res) => {
  const { studentName, assignmentId } = req.body;
  if (!studentName || !assignmentId) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  res.json({ message: `Assignment ${assignmentId} successfully submitted by ${studentName}!` });
});

// Mock Route to generate a certification certificate
app.post('/api/certifications', (req, res) => {
  const { studentName, courseTitle } = req.body;
  if (!studentName || !courseTitle) {
    return res.status(400).json({ error: "Student name and course title are required." });
  }
  
  // Returning mock certification details
  res.json({
    certificateId: `CERT-${Math.floor(100000 + Math.random() * 900000)}`,
    studentName,
    courseTitle,
    issueDate: new Date().toLocaleDateString(),
    status: "Verified ✅"
  });
});

app.listen(PORT, () => {
  console.log(`LMS Backend running on http://localhost:${PORT}`);
});