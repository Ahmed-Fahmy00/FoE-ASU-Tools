import { useEffect, useState, useCallback } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useCoursesCatalog } from "../hooks/useCoursesCatalog";
import {
  calculateSemesterGpa,
  calculateOverallStats,
  getCourseCode,
} from "../utils/gpaCalculations";
import { DEFAULT_GRADE, DEFAULT_CREDITS } from "../constants/grades";
import StatBox from "../components/gpa/StatBox";
import CourseRow from "../components/gpa/CourseRow";
import CourseSelectionModal from "../components/gpa/CourseSelectionModal";
import SemesterProgressionTable from "../components/gpa/SemesterProgressionTable";

const DEFAULT_SEMESTER = {
  id: 1,
  name: "Semester 1",
  courses: [
    { id: 1, name: "", credits: DEFAULT_CREDITS, grade: DEFAULT_GRADE },
  ],
};

const GPACalculatorAdvanced = () => {
  const [semesters, setSemesters] = useLocalStorage(
    "asu-compass-gpa-semesters",
    [DEFAULT_SEMESTER],
  );
  const [currentSemesterId, setCurrentSemesterId] = useState(
    semesters[0]?.id || null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState(new Set());
  const [draggedCourse, setDraggedCourse] = useState(null);
  const [draggedFromSemesterId, setDraggedFromSemesterId] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const { catalogCourses } = useCoursesCatalog();
  const overallStats = calculateOverallStats(semesters);
  const currentSemester = semesters.find((s) => s.id === currentSemesterId);

  const addedCourseCodes = new Set(
    (currentSemester?.courses || [])
      .map((c) => getCourseCode(c.name))
      .filter(Boolean),
  );

  const addSemester = useCallback(() => {
    const newId = Math.max(0, ...semesters.map((s) => s.id || 0)) + 1;
    setSemesters((prev) => [
      ...prev,
      {
        id: newId,
        name: `Semester ${newId}`,
        courses: [
          { id: 1, name: "", credits: DEFAULT_CREDITS, grade: DEFAULT_GRADE },
        ],
      },
    ]);
  }, [semesters, setSemesters]);

  const clearAllSemesters = () => {
    if (
      window.confirm(
        "Delete all semesters and keep only Semester 1 with empty courses? This cannot be undone.",
      )
    ) {
      setSemesters([{ id: 1, name: "Semester 1", courses: [] }]);
      setCurrentSemesterId(1);
    }
  };

  const deleteAllExceptFirst = () => {
    if (
      window.confirm(
        "Delete all semesters except the first one? This cannot be undone.",
      )
    ) {
      setSemesters((prev) => {
        setCurrentSemesterId(prev[0].id);
        return [prev[0]];
      });
    }
  };

  const addEmptyCourse = useCallback(() => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === currentSemesterId
          ? {
              ...sem,
              courses: [
                ...sem.courses,
                {
                  id: Date.now(),
                  name: "",
                  credits: DEFAULT_CREDITS,
                  grade: DEFAULT_GRADE,
                },
              ],
            }
          : sem,
      ),
    );
  }, [currentSemesterId, setSemesters]);

  const toggleCourseSelection = (code) => {
    setSelectedCourses((prev) => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });
  };

  const handleAddSelectedCourses = useCallback(() => {
    const hasEmpty = selectedCourses.has("__empty__");
    const selectedList = catalogCourses.filter((c) =>
      selectedCourses.has(c.code),
    );

    if ((selectedList.length === 0 && !hasEmpty) || !currentSemesterId) {
      if (currentSemesterId) addEmptyCourse();
      return;
    }

    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === currentSemesterId
          ? {
              ...sem,
              courses: [
                ...sem.courses,
                ...(hasEmpty
                  ? [
                      {
                        id: Date.now() + Math.random(),
                        name: "",
                        credits: DEFAULT_CREDITS,
                        grade: DEFAULT_GRADE,
                      },
                    ]
                  : []),
                ...selectedList.map((c) => ({
                  id: Date.now() + Math.random(),
                  name: `${c.code} - ${c.title}`,
                  credits: Number.isNaN(c.ch) ? DEFAULT_CREDITS : c.ch,
                  grade: DEFAULT_GRADE,
                })),
              ],
            }
          : sem,
      ),
    );

    setSelectedCourses(new Set());
    setIsModalOpen(false);
  }, [
    selectedCourses,
    catalogCourses,
    addEmptyCourse,
    currentSemesterId,
    setSemesters,
  ]);

  useEffect(() => {
    document.body.classList.toggle("modal-open", isModalOpen);
    if (!isModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleAddSelectedCourses();
      }
      if (event.key === "Escape") setIsModalOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, handleAddSelectedCourses]);

  const removeCourse = (id) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === currentSemesterId && sem.courses.length > 1
          ? { ...sem, courses: sem.courses.filter((c) => c.id !== id) }
          : sem,
      ),
    );
  };

  const updateCourse = (id, field, value) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === currentSemesterId
          ? {
              ...sem,
              courses: sem.courses.map((c) =>
                c.id === id ? { ...c, [field]: value } : c,
              ),
            }
          : sem,
      ),
    );
  };

  const handleDragStart = (course) => {
    setDraggedCourse(course);
    setDraggedFromSemesterId(currentSemesterId);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDropOnCourse = (targetIndex) => {
    if (!draggedCourse) return;

    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === draggedFromSemesterId && sem.id === currentSemesterId) {
          const currentIndex = sem.courses.findIndex(
            (c) => c.id === draggedCourse.id,
          );
          if (currentIndex === -1) return sem;

          const newCourses = sem.courses.filter(
            (c) => c.id !== draggedCourse.id,
          );
          const insertIndex =
            targetIndex > currentIndex ? targetIndex - 1 : targetIndex;
          newCourses.splice(insertIndex, 0, draggedCourse);
          return { ...sem, courses: newCourses };
        }

        if (sem.id === draggedFromSemesterId) {
          return {
            ...sem,
            courses: sem.courses.filter((c) => c.id !== draggedCourse.id),
          };
        }

        if (sem.id === currentSemesterId) {
          const newCourses = [...sem.courses];
          newCourses.splice(targetIndex, 0, draggedCourse);
          return { ...sem, courses: newCourses };
        }

        return sem;
      }),
    );

    setDraggedCourse(null);
    setDraggedFromSemesterId(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedCourse(null);
    setDraggedFromSemesterId(null);
    setDragOverIndex(null);
  };

  if (!currentSemester) return null;

  const semesterStats = calculateSemesterGpa(currentSemester.courses || []);

  return (
    <div className="gpa-page">
      <header>
        <h1>Advanced GPA Calculator</h1>
      </header>

      <div className="gpa-container">
        {/* Overall Stats */}
        <div className="overall-stats">
          <StatBox title="Overall GPA" value={overallStats.gpa} />
          <StatBox title="Total Credits" value={overallStats.credits} />
          <StatBox title="Total Semesters" value={semesters.length} />
        </div>

        {/* Semester Controls */}
        <div className="semester-controls">
          <div className="semester-header-row">
            <h2>{currentSemester.name}</h2>
            <div className="semester-actions">
              <button
                className="action-btn clear-btn"
                onClick={clearAllSemesters}
                title="Delete all semesters and keep only Semester 1"
              >
                <i className="fas fa-broom"></i> Clear All
              </button>
              {semesters.length > 1 && (
                <button
                  className="action-btn delete-btn"
                  onClick={deleteAllExceptFirst}
                  title="Delete all semesters except the first"
                >
                  <i className="fas fa-trash"></i> Delete All
                </button>
              )}
              <button
                className="action-btn add-semester-btn"
                onClick={addSemester}
                title="Add a new semester"
              >
                <i className="fas fa-plus"></i> Add Semester
              </button>
            </div>
          </div>

          <div className="semester-tabs-scroll">
            {semesters.map((semester) => (
              <button
                key={semester.id}
                className={`semester-tab ${currentSemesterId === semester.id ? "active" : ""}`}
                onClick={() => setCurrentSemesterId(semester.id)}
              >
                {semester.name}
              </button>
            ))}
          </div>

          <div className="semester-stats">
            <div className="stat-item">
              <span className="stat-label">Semester GPA</span>
              <p className="stat-value">{semesterStats.gpa}</p>
            </div>
            <div className="stat-item">
              <span className="stat-label">Credits This Semester</span>
              <p className="stat-value">{semesterStats.credits}</p>
            </div>
          </div>
        </div>

        {/* Course Table */}
        <div className="semester-content">
          <div className="gpa-table-wrapper">
            <table className="gpa-table">
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Course Name (Optional)</th>
                  <th style={{ width: "12%" }}>Credits</th>
                  <th style={{ width: "12%" }}>Grade</th>
                  <th style={{ width: "15%" }}>
                    <button
                      className="add-course-btn"
                      onClick={() => setIsModalOpen(true)}
                    >
                      <i className="fas fa-plus"></i> Add Course
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentSemester.courses.map((course, index) => (
                  <CourseRow
                    key={course.id}
                    course={course}
                    index={index}
                    dragOverIndex={dragOverIndex}
                    onDragStart={() => handleDragStart(course)}
                    onDragOver={handleDragOver}
                    onDragLeave={() => setDragOverIndex(null)}
                    onDrop={handleDropOnCourse}
                    onDragEnd={handleDragEnd}
                    onUpdate={updateCourse}
                    onRemove={removeCourse}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Progression Table */}
        <SemesterProgressionTable
          semesters={semesters}
          currentSemesterId={currentSemesterId}
          overallStats={overallStats}
        />
      </div>

      {/* Course Selection Modal */}
      <CourseSelectionModal
        isOpen={isModalOpen}
        catalogCourses={catalogCourses}
        selectedCourses={selectedCourses}
        addedCourseCodes={addedCourseCodes}
        onToggleSelection={toggleCourseSelection}
        onAdd={handleAddSelectedCourses}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default GPACalculatorAdvanced;
