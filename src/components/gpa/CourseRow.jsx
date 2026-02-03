import { GRADES } from "../../constants/grades";

const CourseRow = ({
  course,
  index,
  dragOverIndex,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onUpdate,
  onRemove,
}) => (
  <tr
    draggable
    className={`course-row ${dragOverIndex === index ? "drag-over" : ""}`}
    onDragStart={onDragStart}
    onDragOver={(e) => onDragOver(e, index)}
    onDragLeave={onDragLeave}
    onDrop={() => onDrop(index)}
    onDragEnd={onDragEnd}
  >
    <td>
      <div className="drag-handle">
        <i className="fas fa-grip-vertical"></i>
      </div>
      <input
        type="text"
        placeholder="Course Name"
        value={course.name}
        onChange={(e) => onUpdate(course.id, "name", e.target.value)}
      />
    </td>
    <td>
      <input
        type="number"
        min="1"
        max="6"
        value={course.credits}
        onChange={(e) => onUpdate(course.id, "credits", e.target.value)}
      />
    </td>
    <td>
      <select
        value={course.grade}
        onChange={(e) =>
          onUpdate(course.id, "grade", parseFloat(e.target.value))
        }
      >
        {GRADES.map((g) => (
          <option key={g.label} value={g.value}>
            {g.label}
          </option>
        ))}
      </select>
    </td>
    <td>
      <button className="delete-btn" onClick={() => onRemove(course.id)}>
        <i className="fas fa-trash"></i>
      </button>
    </td>
  </tr>
);

export default CourseRow;
