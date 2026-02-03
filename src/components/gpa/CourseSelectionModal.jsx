import { createPortal } from "react-dom";

const CourseSelectionModal = ({
  isOpen,
  catalogCourses,
  selectedCourses,
  addedCourseCodes,
  onToggleSelection,
  onAdd,
  onClose,
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Select Courses</h2>
          <button className="modal-close" onClick={onClose}>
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
                onClick={() => onToggleSelection("__empty__")}
              >
                <td>
                  <input
                    type="checkbox"
                    checked={selectedCourses.has("__empty__")}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleSelection("__empty__")}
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
                    onClick={() => onToggleSelection(course.code)}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedCourses.has(course.code)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => onToggleSelection(course.code)}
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
          <button className="modal-btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="modal-btn" onClick={onAdd}>
            Add
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CourseSelectionModal;
