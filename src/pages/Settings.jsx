import { useState } from "react";
import { useTheme } from "../ThemeContext";

const Settings = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [backupMessage, setBackupMessage] = useState("");
  const [restoreMessage, setRestoreMessage] = useState("");

  const handleBackup = () => {
    try {
      const backupData = {
        timestamp: new Date().toISOString(),
        theme: isDarkMode,
        schedule: localStorage.getItem("asu-compass-schedule"),
        tasks: localStorage.getItem("asu-compass-tasks"),
        gpaData: {
          courses: localStorage.getItem("asu-compass-courses"),
          prevGpa: localStorage.getItem("asu-compass-prev-gpa"),
          prevCredits: localStorage.getItem("asu-compass-prev-credits"),
        },
      };

      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `asu-compass-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setBackupMessage("✅ Backup downloaded successfully!");
      setTimeout(() => setBackupMessage(""), 3000);
    } catch (error) {
      setBackupMessage("❌ Error creating backup");
      console.error(error);
    }
  };

  const handleRestore = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target.result);

        // Restore all data
        if (backupData.schedule)
          localStorage.setItem("asu-compass-schedule", backupData.schedule);
        if (backupData.tasks)
          localStorage.setItem("asu-compass-tasks", backupData.tasks);
        if (backupData.gpaData.courses)
          localStorage.setItem(
            "asu-compass-courses",
            backupData.gpaData.courses,
          );
        if (backupData.gpaData.prevGpa)
          localStorage.setItem(
            "asu-compass-prev-gpa",
            backupData.gpaData.prevGpa,
          );
        if (backupData.gpaData.prevCredits)
          localStorage.setItem(
            "asu-compass-prev-credits",
            backupData.gpaData.prevCredits,
          );

        setRestoreMessage(
          "✅ Backup restored successfully! Refresh the page to see changes.",
        );
        setTimeout(() => setRestoreMessage(""), 4000);
      } catch (error) {
        setRestoreMessage("❌ Error restoring backup. Invalid file format.");
        console.error(error);
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <div className="settings-page">
      <header>
        <h1>Settings</h1>
      </header>

      <div className="settings-container">
        {/* Theme Toggle */}
        <section className="settings-section">
          <h2>Appearance</h2>
          <div className="setting-item">
            <div className="setting-info">
              <h3>Dark Mode</h3>
              <p>Toggle between light and dark theme</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={isDarkMode}
                onChange={toggleTheme}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="settings-section">
          <h2>Data Backup</h2>

          <div className="setting-item">
            <div className="setting-info">
              <h3>Download Backup</h3>
              <p>
                Export all your data (schedule, tasks, GPA, settings) as JSON
              </p>
            </div>
            <button className="btn-backup" onClick={handleBackup}>
              <i className="fas fa-download"></i> Download Backup
            </button>
          </div>

          {backupMessage && <p className="message">{backupMessage}</p>}

          <div className="setting-item">
            <div className="setting-info">
              <h3>Restore Backup</h3>
              <p>Import previously downloaded backup file</p>
            </div>
            <label className="btn-restore">
              <i className="fas fa-upload"></i> Choose File
              <input
                type="file"
                accept=".json"
                onChange={handleRestore}
                style={{ display: "none" }}
              />
            </label>
          </div>

          {restoreMessage && <p className="message">{restoreMessage}</p>}
        </section>

        {/* Info Box */}
        <section className="settings-section info-box">
          <h3>💾 Auto-Save Feature</h3>
          <p>
            All your data is automatically saved to your browser's local
            storage:
          </p>
          <ul>
            <li>✓ Course selections and grades</li>
            <li>✓ Schedule/Timetable entries</li>
            <li>✓ Tasks and reminders</li>
            <li>✓ GPA calculator data</li>
            <li>✓ Theme preference</li>
          </ul>
          <p className="note">
            Data is stored locally on your device. Regular backups are
            recommended for important data.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Settings;
