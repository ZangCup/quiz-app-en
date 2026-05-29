import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CreateQuiz from './pages/organizer/CreateQuiz';
import ManageQuizzes from './pages/organizer/ManageQuizzes';
import EditQuiz from './pages/organizer/EditQuiz';
import ManageQuestions from './pages/organizer/ManageQuestions';
import QuizSessionControl from './pages/organizer/QuizSessionControl';
import JoinQuiz from './pages/participant/JoinQuiz';
import QuizLobby from './pages/participant/QuizLobby';
import QuizPlay from './pages/participant/QuizPlay';
import QuizResult from './pages/participant/QuizResult';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="auth/login" element={<Login />} />
        <Route path="auth/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />

          <Route element={<ProtectedRoute allowedRoles={['organizer']} />}>
            <Route path="organizer/quizzes" element={<ManageQuizzes />} />
            <Route path="organizer/quiz/create" element={<CreateQuiz />} />
            <Route path="organizer/quiz/:id/edit" element={<EditQuiz />} />
            <Route path="organizer/quiz/:id/questions" element={<ManageQuestions />} />
            <Route path="organizer/quiz/:id/session" element={<QuizSessionControl />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['participant']} />}>
            <Route path="join" element={<JoinQuiz />} />
            <Route path="quiz/:id/lobby" element={<QuizLobby />} />
            <Route path="quiz/:id/play" element={<QuizPlay />} />
            <Route path="quiz/:id/result" element={<QuizResult />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
