import { useState } from "react";
import { createPortal } from "react-dom";

const TimeTable = () => {
  const days = [
    { full: "Saturday", short: "S" },
    { full: "Sunday", short: "S" },
    { full: "Monday", short: "M" },
    { full: "Tuesday", short: "T" },
    { full: "Wednesday", short: "W" },
    { full: "Thursday", short: "H" },
  ];

  const periods = [
    "08:30 - 10:00",
    "10:15 - 11:45",
    "12:00 - 01:30",
    "01:45 - 03:15",
    "03:30 - 05:00",
  ];

  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem("asu-compass-schedule");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDay, setSelectedDay] = useState(null);
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [tempContent, setTempContent] = useState("");

  const handleCellChange = (day, period, value) => {
    const newSchedule = {
      ...schedule,
      [`${day}-${period}`]: value,
    };
    setSchedule(newSchedule);
    localStorage.setItem("asu-compass-schedule", JSON.stringify(newSchedule));
  };

  const getDayNotes = (day) => {
    return periods.filter((period) => schedule[`${day}-${period}`]);
  };

  const hasDayNotes = (day) => getDayNotes(day).length > 0;

  const openDayPopup = (day) => {
    setSelectedDay(day);
    setEditingPeriod(null);
    setTempContent("");
  };

  const openPeriodEdit = (period, day) => {
    setEditingPeriod(period);
    setTempContent(schedule[`${day}-${period}`] || "");
  };

  const savePeriodEdit = (day) => {
    if (editingPeriod) {
      handleCellChange(day, editingPeriod, tempContent);
      setEditingPeriod(null);
      setTempContent("");
    }
  };

  const closePopup = () => {
    setSelectedDay(null);
    setEditingPeriod(null);
  };

  return (
    <div className="timetable-page">
      <header>
        <h1>Weekly Time Table</h1>
      </header>

      {/* Desktop Table View */}
      <div className="timetable-desktop">
        <div className="timetable-wrapper">
          <table className="timetable">
            <thead>
              <tr>
                <th>Period</th>
                {days.map((day) => (
                  <th key={day.full}>{day.full}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((period) => (
                <tr key={period}>
                  <td className="period-label">{period}</td>
                  {days.map((day) => (
                    <td
                      key={`${day.full}-${period}`}
                      className="timetable-cell"
                    >
                      <textarea
                        value={schedule[`${day.full}-${period}`] || ""}
                        onChange={(e) =>
                          handleCellChange(day.full, period, e.target.value)
                        }
                        placeholder="..."
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="timetable-mobile">
        <div className="timetable-grid-wrapper">
          <div className="timetable-grid">
            {days.map((day) => (
              <div
                key={day.full}
                className={`timetable-day-card ${hasDayNotes(day.full) ? "has-notes" : ""}`}
                onClick={() => openDayPopup(day.full)}
              >
                <div className="day-letter">{day.short}</div>
                <div className="day-name">{day.full}</div>
                {hasDayNotes(day.full) && <div className="day-dot">●</div>}
                <div className="day-note-count">
                  {getDayNotes(day.full).length > 0
                    ? `${getDayNotes(day.full).length} class${getDayNotes(day.full).length > 1 ? "es" : ""}`
                    : "No classes"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Day Details Popup (Mobile only) */}
      {selectedDay &&
        createPortal(
          <div className="modal-overlay" onClick={closePopup}>
            <div
              className="modal-content timetable-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>{selectedDay}</h2>
                <button className="modal-close" onClick={closePopup}>
                  ×
                </button>
              </div>

              <div className="day-schedule-list">
                {periods.map((period) => (
                  <div key={period} className="schedule-item">
                    <div className="period-time">{period}</div>
                    {editingPeriod === period ? (
                      <div className="edit-period">
                        <textarea
                          autoFocus
                          value={tempContent}
                          onChange={(e) => setTempContent(e.target.value)}
                          placeholder="Enter class details..."
                        />
                        <div className="edit-buttons">
                          <button
                            onClick={() => savePeriodEdit(selectedDay)}
                            className="save-btn"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingPeriod(null);
                              setTempContent("");
                            }}
                            className="cancel-btn"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="period-content"
                        onClick={() => openPeriodEdit(period, selectedDay)}
                      >
                        <p>
                          {schedule[`${selectedDay}-${period}`] ||
                            "Click to add..."}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default TimeTable;
