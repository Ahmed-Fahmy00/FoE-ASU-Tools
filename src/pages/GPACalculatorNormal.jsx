import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";

const GPACalculatorNormal = () => {
  // Initialize courses from localStorage or default empty course
  const [courses, setCourses] = useState(() => {
    try {
      const saved = localStorage.getItem("asu-compass-gpa-courses");
      return saved
        ? JSON.parse(saved)
        : [{ id: 1, name: "", credits: 3, grade: 4.0 }];
    } catch {
      return [{ id: 1, name: "", credits: 3, grade: 4.0 }];
    }
  });

  // Initialize prevGpa from localStorage or default 0
  const [prevGpa, setPrevGpa] = useState(() => {
    try {
      const saved = localStorage.getItem("asu-compass-prev-gpa");
      return saved ? JSON.parse(saved) : 0;
    } catch {
      return 0;
    }
  });

  // Initialize prevCredits from localStorage or default 0
  const [prevCredits, setPrevCredits] = useState(() => {
    try {
      const saved = localStorage.getItem("asu-compass-prev-credits");
      return saved ? JSON.parse(saved) : 0;
    } catch {
      return 0;
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState(new Set());

  const grades = [
    { label: "A (4.0)", value: 4.0 },
    { label: "A- (3.7)", value: 3.7 },
    { label: "B+ (3.3)", value: 3.3 },
    { label: "B (3.0)", value: 3.0 },
    { label: "B- (2.7)", value: 2.7 },
    { label: "C+ (2.3)", value: 2.3 },
    { label: "C (2.0)", value: 2.0 },
    { label: "C- (1.7)", value: 1.7 },
    { label: "D+ (1.3)", value: 1.3 },
    { label: "D (1.0)", value: 1.0 },
    { label: "F (0.0)", value: 0.0 },
  ];

  const addEmptyCourse = useCallback(() => {
    setCourses((prev) => [
      ...prev,
      { id: Date.now(), name: "", credits: 3, grade: 4.0 },
    ]);
  }, []);

  // Save courses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("asu-compass-gpa-courses", JSON.stringify(courses));
  }, [courses]);

  // Save previous GPA to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("asu-compass-prev-gpa", JSON.stringify(prevGpa));
  }, [prevGpa]);

  // Save previous credits to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "asu-compass-prev-credits",
      JSON.stringify(prevCredits),
    );
  }, [prevCredits]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await fetch("/courses.csv");
        const text = await response.text();
        const rows = text.split("\n").slice(1);
        const parsedCourses = rows
          .map((row) => {
            const [code, title, ch] = row.split(",");
            return {
              code: code?.trim(),
              title: title?.trim(),
              ch: parseInt(ch, 10),
            };
          })
          .filter((course) => course.code && course.code !== "-");

        setCatalogCourses(parsedCourses);
      } catch (error) {
        console.error("Error loading courses:", error);
      }
    };

    loadCourses();
  }, []);

  const toggleCourseSelection = (code) => {
    setSelectedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  const handleAddSelectedCourses = useCallback(() => {
    const hasEmpty = selectedCourses.has("__empty__");
    const selectedList = catalogCourses.filter((c) =>
      selectedCourses.has(c.code),
    );

    if (selectedList.length === 0 && !hasEmpty) {
      addEmptyCourse();
    } else {
      setCourses((prev) => [
        ...prev,
        ...(hasEmpty
          ? [
              {
                id: Date.now() + Math.random(),
                name: "",
                credits: 3,
                grade: 4.0,
              },
            ]
          : []),
        ...selectedList.map((c) => ({
          id: Date.now() + Math.random(),
          name: `${c.code} - ${c.title}`,
          credits: Number.isNaN(c.ch) ? 3 : c.ch,
          grade: 4.0,
        })),
      ]);
    }

    setSelectedCourses(new Set());
    setIsModalOpen(false);
  }, [selectedCourses, catalogCourses, addEmptyCourse]);

  useEffect(() => {
    document.body.classList.toggle("modal-open", isModalOpen);

    if (!isModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleAddSelectedCourses();
      }
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, handleAddSelectedCourses]);

  const removeCourse = (id) => {
    if (courses.length > 1) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  };

  const updateCourse = (id, field, value) => {
    setCourses(
      courses.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  };

  const getCourseCode = (name) => {
    if (!name) return "";
    const match = name.match(/^([A-Z]{2,4}\d{2,3})/i);
    return match ? match[1].toUpperCase() : "";
  };

  const addedCourseCodes = new Set(
    courses.map((c) => getCourseCode(c.name)).filter(Boolean),
  );

  const calculateGpa = () => {
    let currentPoints = 0;
    let currentCredits = 0;

    courses.forEach((c) => {
      currentPoints += c.grade * parseFloat(c.credits || 0);
      currentCredits += parseFloat(c.credits || 0);
    });

    const semesterGpa = currentCredits > 0 ? currentPoints / currentCredits : 0;

    const pGpa = parseFloat(prevGpa) || 0;
    const pCredits = parseFloat(prevCredits) || 0;

    const totalPoints = currentPoints + pGpa * pCredits;
    const totalCredits = currentCredits + pCredits;
    const cumulativeGpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

    return {
      semester: semesterGpa.toFixed(2),
      cumulative: cumulativeGpa.toFixed(2),
      totalCredits,
    };
  };

  const results = calculateGpa();

  return (
    <div className="gpa-page">
      <header>
        <h1>GPA Calculator</h1>
      </header>

      <div className="gpa-container">
        {/* GPA Bar and Stats Row - Side by Side */}
        <div className="gpa-top-section">
          {/* GPA Gauge Container */}
          <div className="gpa-gauge-container">
            <div
              role="progressbar"
              aria-valuenow={results.cumulative}
              aria-valuemin="0"
              aria-valuemax="4"
              style={{ "--value": results.cumulative }}
              className="gpa-bar-animated"
            ></div>
            <div className="gpa-display">
              <p className="gpa-label">Cumulative GPA</p>
            </div>
          </div>

          {/* Results row - Semester GPA and Total Credits */}
          <div className="gpa-stats-row">
            <div className="stat-item">
              <span className="stat-label">Semester GPA</span>
              <p className="stat-value">{results.semester}</p>

              <div className="input-group">
                <label>Previous GPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={prevGpa}
                  onChange={(e) => setPrevGpa(e.target.value)}
                />
              </div>
            </div>
            <div className="stat-item">
              <span className="stat-label">Total Credits</span>
              <p className="stat-value">{results.totalCredits}</p>

              <div className="input-group">
                <label>Previous Credits</label>
                <input
                  type="number"
                  min="0"
                  max="188"
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Course table */}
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
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <input
                      type="text"
                      placeholder="Course Name"
                      value={course.name}
                      onChange={(e) =>
                        updateCourse(course.id, "name", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      value={course.credits}
                      onChange={(e) =>
                        updateCourse(course.id, "credits", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <select
                      value={course.grade}
                      onChange={(e) =>
                        updateCourse(
                          course.id,
                          "grade",
                          parseFloat(e.target.value),
                        )
                      }
                    >
                      {grades.map((g) => (
                        <option key={g.label} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => removeCourse(course.id)}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen &&
        createPortal(
          <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Select Courses</h2>
                <button
                  className="modal-close"
                  onClick={() => setIsModalOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="modal-table-wrapper">
                <table className="modal-table">
                  <thead>
                    <tr>
                      <th style={{ width: "10%" }}></th>
                      <th style={{ width: "20%" }}>Code</th>
                      <th style={{ width: "55%" }}>Title</th>
                      <th style={{ width: "15%" }}>CH</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      className={
                        selectedCourses.has("__empty__")
                          ? "modal-row selected"
                          : "modal-row"
                      }
                      onClick={() => toggleCourseSelection("__empty__")}
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedCourses.has("__empty__")}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleCourseSelection("__empty__")}
                        />
                      </td>
                      <td colSpan={3}>Empty course (I will fill later)</td>
                    </tr>
                    {catalogCourses
                      .filter((course) => !addedCourseCodes.has(course.code))
                      .map((course) => (
                        <tr
                          key={course.code}
                          className={
                            selectedCourses.has(course.code)
                              ? "modal-row selected"
                              : "modal-row"
                          }
                          onClick={() => toggleCourseSelection(course.code)}
                        >
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedCourses.has(course.code)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() =>
                                toggleCourseSelection(course.code)
                              }
                            />
                          </td>
                          <td>{course.code}</td>
                          <td>{course.title}</td>
                          <td>{course.ch}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <div className="modal-actions">
                <button
                  className="modal-btn secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="modal-btn"
                  onClick={handleAddSelectedCourses}
                >
                  Add
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default GPACalculatorNormal;
