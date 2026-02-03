const About = () => {
  return (
    <div className="about-page">
      <header>
        <h1>About ASU Compass</h1>
      </header>

      <div className="about-container">
        <section className="about-section">
          <div className="about-hero">
            <i className="fas fa-compass"></i>
            <h2>Welcome to ASU Compass</h2>
            <p>Your personal academic planning and GPA tracking companion</p>
          </div>
        </section>

        <section className="about-section">
          <h3>What is ASU Compass?</h3>
          <p>
            ASU Compass is a comprehensive academic management tool designed
            specifically for ASU (Ain Shams University) Computer and Information
            Engineering students. It helps you track your GPA, manage your
            schedule, organize your tasks, and plan your academic journey.
          </p>
        </section>

        <section className="about-section">
          <h3>Features</h3>
          <div className="features-list">
            <div className="feature-item">
              <i className="fas fa-calculator"></i>
              <h4>GPA Calculator</h4>
              <p>
                Calculate your semester and cumulative GPA with support for
                previous GPA and credits
              </p>
            </div>
            <div className="feature-item">
              <i className="fas fa-calendar"></i>
              <h4>Timetable Manager</h4>
              <p>
                Organize your class schedule with desktop table view and mobile
                card view
              </p>
            </div>
            <div className="feature-item">
              <i className="fas fa-tasks"></i>
              <h4>Task Tracker</h4>
              <p>Keep track of assignments, projects, and deadlines</p>
            </div>
            <div className="feature-item">
              <i className="fas fa-book"></i>
              <h4>Course Database</h4>
              <p>
                Browse and search all CAIE courses with credit hours and
                prerequisites
              </p>
            </div>
            <div className="feature-item">
              <i className="fas fa-moon"></i>
              <h4>Theme Toggle</h4>
              <p>
                Switch between dark and light modes for comfortable studying
              </p>
            </div>
            <div className="feature-item">
              <i className="fas fa-download"></i>
              <h4>Data Backup</h4>
              <p>Export and restore your data to keep your information safe</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h3>How It Works</h3>
          <ol className="how-it-works">
            <li>
              <strong>Add Courses:</strong> Use the "Add Course" button to
              select from the database or add custom courses
            </li>
            <li>
              <strong>Enter Grades:</strong> Input your credit hours and
              achieved grades for each course
            </li>
            <li>
              <strong>Track GPA:</strong> Watch your semester and cumulative GPA
              update in real-time
            </li>
            <li>
              <strong>Manage Schedule:</strong> Organize your weekly timetable
              and track your sessions
            </li>
            <li>
              <strong>Stay Organized:</strong> Use tasks to keep track of
              deadlines and assignments
            </li>
            <li>
              <strong>Backup Data:</strong> Download your data regularly from
              Settings
            </li>
          </ol>
        </section>

        <section className="about-section">
          <h3>Data Storage</h3>
          <p>
            All your data is stored securely in your browser's local storage.
            This means:
          </p>
          <ul className="storage-info">
            <li>📱 Works on both mobile and desktop browsers</li>
            <li>🔒 Your data stays private on your device</li>
            <li>⚡ Fast access and instant loading</li>
            <li>💾 Automatic saving as you update information</li>
            <li>📦 Download backups anytime from Settings</li>
          </ul>
        </section>

        <section className="about-section">
          <h3>Tips & Tricks</h3>
          <div className="tips-list">
            <div className="tip">
              <h4>💡 Use Previous GPA</h4>
              <p>
                Enter your previous GPA and credits to automatically calculate
                your cumulative GPA including past semesters
              </p>
            </div>
            <div className="tip">
              <h4>📊 Plan Ahead</h4>
              <p>
                Use the advanced calculator to set target GPAs and see what
                grades you need in future courses
              </p>
            </div>
            <div className="tip">
              <h4>🔄 Regular Backups</h4>
              <p>
                Download a backup every semester to ensure your important
                academic data is never lost
              </p>
            </div>
            <div className="tip">
              <h4>🌙 Night Mode</h4>
              <p>
                Enable dark mode in settings for comfortable viewing during
                late-night study sessions
              </p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h3>Technical Details</h3>
          <p>
            <strong>Built with:</strong> React + React Router + Modern CSS
            <br />
            <strong>Storage:</strong> Browser LocalStorage
            <br />
            <strong>Responsive:</strong> Optimized for mobile and desktop
            <br />
            <strong>Version:</strong> 1.0.0
          </p>
        </section>

        <section className="about-section feedback">
          <h3>Feedback & Support</h3>
          <p>
            We'd love to hear your feedback! If you encounter any issues or have
            suggestions for improvements, please feel free to reach out.
          </p>
          <p className="contact-info">
            Have questions? Check the settings page for backup and restore
            options.
          </p>
        </section>
      </div>
    </div>
  );
};

export default About;
