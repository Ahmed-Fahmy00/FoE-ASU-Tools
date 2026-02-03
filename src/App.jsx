import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "./ThemeContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import GPACalculatorNormal from "./pages/GPACalculatorNormal";
import GPACalculatorAdvanced from "./pages/GPACalculatorAdvanced";
import AllCourses from "./pages/AllCourses";
import Tasks from "./pages/Tasks";
import TimeTable from "./pages/TimeTable";
import Settings from "./pages/Settings";
import About from "./pages/About";

function App() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Auto-collapse on medium screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1200 && window.innerWidth > 900) {
        setIsCollapsed(true);
      } else if (window.innerWidth > 1200) {
        setIsCollapsed(false);
      }
    };

    handleResize(); // Check on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <>
          <Navbar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
          <div className={`main_window ${isCollapsed ? "nav-collapsed" : ""}`}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/gpa-normal" element={<GPACalculatorNormal />} />
              <Route path="/gpa-advanced" element={<GPACalculatorAdvanced />} />
              <Route path="/courses" element={<AllCourses />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/timetable" element={<TimeTable />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </>
      </Router>
    </ThemeProvider>
  );
}

export default App;
