import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminFaculty from './pages/admin/Faculty';
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudent from './pages/admin/Student';
import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute'; // 1. Import it

// Layouts
import AdminLayout from './layouts/AdminLayout';
import ProfessorLayout from './layouts/ProfessorLayout';

// Placeholder Pages
const ProfDashboard = () => <h2>My Classes Overview</h2>;
const ProfGrades = () => <h2>Student Grades</h2>;

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        <Route path="/admin" element={<PrivateRoute><AdminLayout /></PrivateRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="faculty" element={<AdminFaculty />} />
             <Route path="students" element={<AdminStudent />} />
        </Route>

        <Route path="/professor" element={<PrivateRoute><ProfessorLayout /></PrivateRoute>}>
            <Route path="dashboard" element={<ProfDashboard />} />
            <Route path="grades" element={<ProfGrades />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;