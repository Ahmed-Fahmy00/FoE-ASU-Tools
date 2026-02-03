import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";

const GPACalculatorAdvanced = () => {
  // Initialize semesters from localStorage or create default semester
  const [semesters, setSemesters] = useState(() => {
    try {
      const saved = localStorage.getItem("asu-compass-gpa-semesters");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fall through to default
    }
    // Default: one semester with one empty course
    return [
      {
        id: 1,
        name: "Semester 1",
        courses: [{ id: 1, name: "", credits: 3, grade: 4.0 }],
      },
    ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSemesterId, setCurrentSemesterId] = useState(() => {
    // Initialize with the first semester's ID
    return semesters.length > 0 ? semesters[0].id : null;
  });
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState(new Set());
  const [draggedCourse, setDraggedCourse] = useState(null);
  const [draggedFromSemesterId, setDraggedFromSemesterId] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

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

  // Save semesters to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(
      "asu-compass-gpa-semesters",
      JSON.stringify(semesters),
    );
  }, [semesters]);

  const addSemester = useCallback(() => {
    const newId = Math.max(0, ...semesters.map((s) => s.id || 0)) + 1;
    const newSemesterName = `Semester ${newId}`;
    setSemesters((prev) => [
      ...prev,
      {
        id: newId,
        name: newSemesterName,
        courses: [{ id: 1, name: "", credits: 3, grade: 4.0 }],
      },
    ]);
  }, [semesters]);

  const addEmptyCourse = useCallback(() => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === currentSemesterId) {
          return {
            ...sem,
            courses: [
              ...sem.courses,
              { id: Date.now(), name: "", credits: 3, grade: 4.0 },
            ],
          };
        }
        return sem;
      }),
    );
  }, [currentSemesterId]);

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

    if ((selectedList.length === 0 && !hasEmpty) || !currentSemesterId) {
      if (!currentSemesterId) return;
      addEmptyCourse();
    } else {
      setSemesters((prev) =>
        prev.map((sem) => {
          if (sem.id === currentSemesterId) {
            return {
              ...sem,
              courses: [
                ...sem.courses,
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
              ],
            };
          }
          return sem;
        }),
      );
    }

    setSelectedCourses(new Set());
    setIsModalOpen(false);
  }, [selectedCourses, catalogCourses, addEmptyCourse, currentSemesterId]);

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
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === currentSemesterId && sem.courses.length > 1) {
          return {
            ...sem,
            courses: sem.courses.filter((c) => c.id !== id),
          };
        }
        return sem;
      }),
    );
  };

  const updateCourse = (id, field, value) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === currentSemesterId) {
          return {
            ...sem,
            courses: sem.courses.map((c) =>
              c.id === id ? { ...c, [field]: value } : c,
            ),
          };
        }
        return sem;
      }),
    );
  };

  const getCourseCode = (name) => {
    if (!name) return "";
    const match = name.match(/^([A-Z]{2,4}\d{2,3})/i);
    return match ? match[1].toUpperCase() : "";
  };

  const getCurrentSemester = () =>
    semesters.find((s) => s.id === currentSemesterId);

  const addedCourseCodes = new Set(
    (getCurrentSemester()?.courses || [])
      .map((c) => getCourseCode(c.name))
      .filter(Boolean),
  );

  // Get all courses by name to track highest grade (including empty courses)
  const getHighestGradePerCourse = () => {
    const courseMap = new Map(); // Map of course identifier -> { grade, credits, semesterIndex }

    semesters.forEach((semester, semesterIndex) => {
      if (!semester || !semester.courses) return;
      semester.courses.forEach((course) => {
        if (!course) return;

        // Use course name if available, otherwise create unique identifier for empty courses
        const courseName =
          course.name && course.name.trim()
            ? course.name.trim()
            : `__empty_course_${course.id}`;

        const existing = courseMap.get(courseName);
        const currentGrade = parseFloat(course.grade || 0);
        const currentCredits = parseFloat(course.credits || 0);

        // For named courses, use highest grade. For empty courses, treat each as unique
        if (course.name && course.name.trim()) {
          if (!existing || currentGrade > existing.grade) {
            courseMap.set(courseName, {
              grade: currentGrade,
              credits: currentCredits,
              semesterIndex,
            });
          }
        } else {
          // Empty courses are always added (each is unique)
          courseMap.set(courseName, {
            grade: currentGrade,
            credits: currentCredits,
            semesterIndex,
          });
        }
      });
    });
    return courseMap;
  };

  const getHighestGradePerCourseUpTo = (maxSemesterIndex) => {
    const courseMap = new Map();

    for (
      let semesterIndex = 0;
      semesterIndex <= maxSemesterIndex;
      semesterIndex++
    ) {
      const semester = semesters[semesterIndex];
      if (!semester || !semester.courses) continue;

      semester.courses.forEach((course) => {
        if (!course) return;

        // Use course name if available, otherwise create unique identifier for empty courses
        const courseName =
          course.name && course.name.trim()
            ? course.name.trim()
            : `__empty_course_${course.id}`;

        const existing = courseMap.get(courseName);
        const currentGrade = parseFloat(course.grade || 0);
        const currentCredits = parseFloat(course.credits || 0);

        // For named courses, use highest grade. For empty courses, treat each as unique
        if (course.name && course.name.trim()) {
          if (!existing || currentGrade > existing.grade) {
            courseMap.set(courseName, {
              grade: currentGrade,
              credits: currentCredits,
              semesterIndex,
            });
          }
        } else {
          // Empty courses are always added (each is unique)
          courseMap.set(courseName, {
            grade: currentGrade,
            credits: currentCredits,
            semesterIndex,
          });
        }
      });
    }
    return courseMap;
  };

  const calculateSemesterGpa = (courses) => {
    let points = 0;
    let credits = 0;

    courses.forEach((course) => {
      if (!course) return; // Only skip null/undefined courses

      const courseCredits = parseFloat(course.credits || 0);
      const courseGrade = parseFloat(course.grade || 0);

      points += courseGrade * courseCredits;
      credits += courseCredits;
    });

    return {
      gpa: credits > 0 ? (points / credits).toFixed(2) : "0.00",
      credits,
    };
  };

  const calculateOverallStats = () => {
    const highestGrades = getHighestGradePerCourse();
    let totalPoints = 0;
    let totalCredits = 0;

    // Use highest grade per named course and include all empty courses
    highestGrades.forEach((courseData) => {
      const credits = parseFloat(courseData.credits || 0);
      const grade = parseFloat(courseData.grade || 0);

      totalPoints += grade * credits;
      totalCredits += credits;
    });

    return {
      gpa: totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00",
      credits: totalCredits,
    };
  };

  const overallStats = calculateOverallStats();

  // Drag and drop handlers
  const handleDragStart = (course, semesterId) => {
    setDraggedCourse(course);
    setDraggedFromSemesterId(semesterId);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDropOnCourse = (targetIndex, targetSemesterId) => {
    if (!draggedCourse) return;

    setSemesters((prev) =>
      prev.map((sem) => {
        // Same semester reorder
        if (sem.id === draggedFromSemesterId && sem.id === targetSemesterId) {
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
          return {
            ...sem,
            courses: newCourses,
          };
        }

        // Remove from source semester (different semester)
        if (sem.id === draggedFromSemesterId) {
          return {
            ...sem,
            courses: sem.courses.filter((c) => c.id !== draggedCourse.id),
          };
        }

        // Add to target semester at correct position (different semester)
        if (sem.id === targetSemesterId) {
          const newCourses = [...sem.courses];
          newCourses.splice(targetIndex, 0, draggedCourse);
          return {
            ...sem,
            courses: newCourses,
          };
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

  return (
    <div className="gpa-page">
      <header>
        <h1>Advanced GPA Calculator</h1>
      </header>

      <div className="gpa-container">
        {/* Overall Stats */}
        <div className="overall-stats">
          <div className="stat-box">
            <h3>Overall GPA</h3>
            <p className="big-number">{overallStats.gpa}</p>
          </div>
          <div className="stat-box">
            <h3>Total Credits</h3>
            <p className="big-number">{overallStats.credits}</p>
          </div>
          <div className="stat-box">
            <h3>Total Semesters</h3>
            <p className="big-number">{semesters.length}</p>
          </div>
        </div>

        {/* Combined Semester Controls and Content */}
        {currentSemesterId && getCurrentSemester() && (
          <div className="semester-controls">
            {/* First Line: Semester Name (left) + Action Buttons (right) */}
            <div className="semester-header-row">
              <h2>{getCurrentSemester()?.name}</h2>

              <div className="semester-actions">
                <button
                  className="action-btn clear-btn"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Delete all semesters and keep only Semester 1 with empty courses? This cannot be undone.",
                      )
                    ) {
                      setSemesters([
                        {
                          id: 1,
                          name: "Semester 1",
                          courses: [],
                        },
                      ]);
                      setCurrentSemesterId(1);
                    }
                  }}
                  title="Delete all semesters and keep only Semester 1"
                >
                  <i className="fas fa-broom"></i> Clear All
                </button>
                {semesters.length > 1 && (
                  <button
                    className="action-btn delete-btn"
                    onClick={() => {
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
                    }}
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

            {/* Second Line: Semester Tabs */}
            <div className="semester-tabs-scroll">
              {semesters.map((semester) => (
                <button
                  key={semester.id}
                  className={`semester-tab ${
                    currentSemesterId === semester.id ? "active" : ""
                  }`}
                  onClick={() => setCurrentSemesterId(semester.id)}
                >
                  {semester.name}
                </button>
              ))}
            </div>

            {/* Third Line: Semester Stats */}
            <div className="semester-stats">
              <div className="stat-item">
                <span className="stat-label">Semester GPA</span>
                <p className="stat-value">
                  {
                    calculateSemesterGpa(getCurrentSemester()?.courses || [])
                      .gpa
                  }
                </p>
              </div>
              <div className="stat-item">
                <span className="stat-label">Credits This Semester</span>
                <p className="stat-value">
                  {
                    calculateSemesterGpa(getCurrentSemester()?.courses || [])
                      .credits
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Semester Content - Course Table */}
        {currentSemesterId && getCurrentSemester() && (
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
                  {getCurrentSemester()?.courses.map((course, index) => (
                    <tr
                      key={course.id}
                      draggable
                      className={`course-row ${dragOverIndex === index ? "drag-over" : ""}`}
                      onDragStart={() =>
                        handleDragStart(course, currentSemesterId)
                      }
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={() =>
                        handleDropOnCourse(index, currentSemesterId)
                      }
                      onDragEnd={handleDragEnd}
                    >
                      <td>
                        <div className="drag-handle">
                          <i className="fas fa-grip-vertical"></i>
                        </div>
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
        )}

        {/* Summary Table - All Semesters */}
        <div className="semester-summary-section">
          <h3>Semesters Progression </h3>
          <div className="semester-summary-wrapper">
            <table className="semester-summary-table">
              <thead>
                <tr>
                  <th style={{ width: "25%", textAlign: "left" }}>Semester</th>
                  <th style={{ width: "20%", textAlign: "center" }}>
                    Credit Hours
                  </th>
                  <th style={{ width: "27.5%", textAlign: "center" }}>
                    Semester GPA
                  </th>
                  <th style={{ width: "27.5%", textAlign: "center" }}>
                    Cumulative GPA
                  </th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const semesterRows = [];

                  semesters
                    .filter(
                      (semester) =>
                        semester.courses && semester.courses.length > 0,
                    )
                    .forEach((semester) => {
                      const semesterStats = calculateSemesterGpa(
                        semester.courses || [],
                      );

                      // Find actual index in original semesters array
                      const actualIdx = semesters.findIndex(
                        (s) => s.id === semester.id,
                      );

                      // Calculate cumulative GPA up to this semester using highest grades
                      const highestGradesUpTo =
                        getHighestGradePerCourseUpTo(actualIdx);
                      let tempCumulativePoints = 0;
                      let tempCumulativeCredits = 0;

                      // Calculate cumulative totals using only highest grades
                      highestGradesUpTo.forEach((courseData) => {
                        const credits = parseFloat(courseData.credits || 0);
                        const grade = parseFloat(courseData.grade || 0);

                        tempCumulativePoints += grade * credits;
                        tempCumulativeCredits += credits;
                      });

                      const cumulativeGpa =
                        tempCumulativeCredits > 0
                          ? (
                              tempCumulativePoints / tempCumulativeCredits
                            ).toFixed(2)
                          : "0.00";

                      semesterRows.push(
                        <tr
                          key={semester.id}
                          className={
                            currentSemesterId === semester.id
                              ? "active-row"
                              : ""
                          }
                        >
                          <td>{semester.name}</td>
                          <td>{semesterStats.credits}</td>
                          <td>{semesterStats.gpa}</td>
                          <td>{cumulativeGpa}</td>
                        </tr>,
                      );
                    });

                  return (
                    <>
                      {semesterRows}
                      <tr className="total-row">
                        <td>
                          <strong>Overall</strong>
                        </td>
                        <td>
                          <strong>{overallStats.credits}</strong>
                        </td>
                        <td>
                          <strong>{overallStats.gpa}</strong>
                        </td>
                        <td>
                          <strong>{overallStats.gpa}</strong>
                        </td>
                      </tr>
                    </>
                  );
                })()}
              </tbody>
            </table>
          </div>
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

export default GPACalculatorAdvanced;
