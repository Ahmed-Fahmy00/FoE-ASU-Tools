// GPA calculation utilities

export const calculateSemesterGpa = (courses) => {
  let points = 0;
  let credits = 0;

  courses.forEach((course) => {
    if (!course) return;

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

export const getHighestGradePerCourse = (semesters) => {
  const courseMap = new Map();

  semesters.forEach((semester, semesterIndex) => {
    if (!semester?.courses) return;

    semester.courses.forEach((course) => {
      if (!course) return;

      const courseName = course.name?.trim()
        ? course.name.trim()
        : `__empty_course_${course.id}`;

      const currentGrade = parseFloat(course.grade || 0);
      const currentCredits = parseFloat(course.credits || 0);

      if (course.name?.trim()) {
        const existing = courseMap.get(courseName);
        if (!existing || currentGrade > existing.grade) {
          courseMap.set(courseName, {
            grade: currentGrade,
            credits: currentCredits,
            semesterIndex,
          });
        }
      } else {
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

export const getHighestGradePerCourseUpTo = (semesters, maxSemesterIndex) => {
  const courseMap = new Map();

  for (
    let semesterIndex = 0;
    semesterIndex <= maxSemesterIndex;
    semesterIndex++
  ) {
    const semester = semesters[semesterIndex];
    if (!semester?.courses) continue;

    semester.courses.forEach((course) => {
      if (!course) return;

      const courseName = course.name?.trim()
        ? course.name.trim()
        : `__empty_course_${course.id}`;

      const currentGrade = parseFloat(course.grade || 0);
      const currentCredits = parseFloat(course.credits || 0);

      if (course.name?.trim()) {
        const existing = courseMap.get(courseName);
        if (!existing || currentGrade > existing.grade) {
          courseMap.set(courseName, {
            grade: currentGrade,
            credits: currentCredits,
            semesterIndex,
          });
        }
      } else {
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

export const calculateOverallStats = (semesters) => {
  const highestGrades = getHighestGradePerCourse(semesters);
  let totalPoints = 0;
  let totalCredits = 0;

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

export const getCourseCode = (name) => {
  if (!name) return "";
  const match = name.match(/^([A-Z]{2,4}\d{2,3})/i);
  return match ? match[1].toUpperCase() : "";
};
