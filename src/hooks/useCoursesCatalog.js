import { useState, useEffect } from "react";

export const useCoursesCatalog = () => {
  const [catalogCourses, setCatalogCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        setLoading(true);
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
      } catch (err) {
        console.error("Error loading courses:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  return { catalogCourses, loading, error };
};
