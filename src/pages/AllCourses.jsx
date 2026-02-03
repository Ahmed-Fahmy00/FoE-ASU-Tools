import { useEffect, useState } from "react";

const AllCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [filterTerm, setFilterTerm] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await fetch("/courses.csv");
        const text = await response.text();
        const rows = text.split("\n").slice(1);

        const parsedCourses = rows
          .map((row) => {
            const [code, title, ch, prerequisites, year, term] = row.split(",");
            return {
              code: code?.trim(),
              title: title?.trim(),
              ch: parseInt(ch),
              prerequisites: prerequisites?.trim() || "None",
              year: parseInt(year),
              term: parseInt(term),
            };
          })
          .filter((course) => course.code && course.code !== "-");

        setCourses(parsedCourses);
        setLoading(false);
      } catch (error) {
        console.error("Error loading courses:", error);
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  // Filter courses based on search and filters
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      searchQuery === "" ||
      course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesYear =
      filterYear === "" || course.year === parseInt(filterYear);
    const matchesTerm =
      filterTerm === "" || course.term === parseInt(filterTerm);

    return matchesSearch && matchesYear && matchesTerm;
  });

  const groupedByYear = filteredCourses.reduce((acc, course) => {
    if (!acc[course.year]) acc[course.year] = {};
    if (!acc[course.year][course.term]) acc[course.year][course.term] = [];
    acc[course.year][course.term].push(course);
    return acc;
  }, {});

  const getPrerequisiteInfo = (code) => {
    const course = courses.find((c) => c.code.trim() === code.trim());
    if (course) {
      return `${course.code}: ${course.title} (${course.ch} CH)`;
    }
    return code;
  };

  const scrollToCourse = (code) => {
    const element = document.getElementById(`course-${code.trim()}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("highlight-flash");
      setTimeout(() => element.classList.remove("highlight-flash"), 2000);
    }
  };

  const allYears = [...new Set(courses.map((c) => c.year))].sort();
  const allTerms = [...new Set(courses.map((c) => c.term))].sort();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading ASU CAIE Course Data...</p>
      </div>
    );
  }

  return (
    <div className="all-courses-page">
      <header>
        <h1>All Courses in CAIE</h1>
      </header>

      {/* Search and Filter Section */}
      <div className="search-filter-section">
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by course code or title (e.g., CSE141, Algorithms)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-controls">
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="filter-select"
          >
            <option value="">All Years</option>
            {allYears.map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>

          <select
            value={filterTerm}
            onChange={(e) => setFilterTerm(e.target.value)}
            className="filter-select"
          >
            <option value="">All Semesters</option>
            {allTerms.map((term) => (
              <option key={term} value={term}>
                Semester {term}
              </option>
            ))}
          </select>

          <button
            className="filter-reset"
            onClick={() => {
              setSearchQuery("");
              setFilterYear("");
              setFilterTerm("");
            }}
          >
            <i className="fas fa-redo"></i> Reset
          </button>
        </div>

        <div className="search-results-info">
          Found <strong>{filteredCourses.length}</strong> course(s)
        </div>
      </div>

      <div className="containerT">
        {Object.keys(groupedByYear)
          .sort()
          .map((year) => (
            <div key={year} className="year-section">
              <h2 className="year-title">Year {year}</h2>
              {Object.keys(groupedByYear[year])
                .sort()
                .map((term) => (
                  <div key={term} className="term-container">
                    <h3 className="term-title">Semester {term}</h3>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th style={{ width: "15%" }}>Code</th>
                            <th style={{ width: "45%" }}>Course Title</th>
                            <th style={{ width: "10%" }}>CH</th>
                            <th style={{ width: "30%" }}>Prerequisites</th>
                          </tr>
                        </thead>
                        <tbody>
                          {groupedByYear[year][term].map((course, idx) => (
                            <tr key={idx} id={`course-${course.code}`}>
                              <td className="course-code">{course.code}</td>
                              <td className="course-title">{course.title}</td>
                              <td>{course.ch}</td>
                              <td className="prerequisites-cell">
                                {course.prerequisites &&
                                course.prerequisites !== "-" ? (
                                  <div className="prereq-boxes">
                                    {course.prerequisites
                                      .split(/;|\bAND\b|\bOR\b/i)
                                      .filter((p) => p.trim().length > 0)
                                      .map((pCode, pIdx) => (
                                        <span
                                          key={pIdx}
                                          className="prereq-box"
                                          data-tip={getPrerequisiteInfo(pCode)}
                                          onClick={() => scrollToCourse(pCode)}
                                        >
                                          {pCode.trim()}
                                        </span>
                                      ))}
                                  </div>
                                ) : (
                                  <span className="no-prereq">-</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
            </div>
          ))}
      </div>
    </div>
  );
};

export default AllCourses;
