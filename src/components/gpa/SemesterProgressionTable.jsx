import {
  calculateSemesterGpa,
  getHighestGradePerCourseUpTo,
} from "../../utils/gpaCalculations";

const SemesterProgressionTable = ({
  semesters,
  currentSemesterId,
  overallStats,
}) => {
  const semesterRows = semesters
    .filter((semester) => semester.courses?.length > 0)
    .map((semester) => {
      const semesterStats = calculateSemesterGpa(semester.courses || []);
      const actualIdx = semesters.findIndex((s) => s.id === semester.id);

      const highestGradesUpTo = getHighestGradePerCourseUpTo(
        semesters,
        actualIdx,
      );
      let tempCumulativePoints = 0;
      let tempCumulativeCredits = 0;

      highestGradesUpTo.forEach((courseData) => {
        const credits = parseFloat(courseData.credits || 0);
        const grade = parseFloat(courseData.grade || 0);
        tempCumulativePoints += grade * credits;
        tempCumulativeCredits += credits;
      });

      const cumulativeGpa =
        tempCumulativeCredits > 0
          ? (tempCumulativePoints / tempCumulativeCredits).toFixed(2)
          : "0.00";

      return (
        <tr
          key={semester.id}
          className={currentSemesterId === semester.id ? "active-row" : ""}
        >
          <td>{semester.name}</td>
          <td>{semesterStats.credits}</td>
          <td>{semesterStats.gpa}</td>
          <td>{cumulativeGpa}</td>
        </tr>
      );
    });

  return (
    <div className="semester-summary-section">
      <h3>Semesters Progression</h3>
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
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SemesterProgressionTable;
