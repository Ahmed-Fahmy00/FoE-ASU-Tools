const Home = () => {
  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Welcome to ASU Compass</h1>
        <p>
          ASU Compass is designed specifically for ASU CAIE students to manage
          their academic journey efficiently. Calculate your GPA, track your
          courses, and manage your time all in one place.
        </p>
      </div>

      <div className="home-content">
        <div className="features-grid">
          <div className="feature-card">
            <i className="fas fa-calculator"></i>
            <h3>GPA Calculator</h3>
            <p>
              Calculate your semester and cumulative GPA with ease. Supports
              both Normal and Advanced modes.
            </p>
          </div>
          <div className="feature-card">
            <i className="fas fa-book"></i>
            <h3>Course Library</h3>
            <p>
              Browse all available CAIE courses, credits, and prerequisites
              updated for the current year.
            </p>
          </div>
          <div className="feature-card">
            <i className="fas fa-tasks"></i>
            <h3>Task Manager</h3>
            <p>Keep track of your assignments, projects, and study sessions.</p>
          </div>
          <div className="feature-card">
            <i className="fas fa-calendar-alt"></i>
            <h3>Time Table</h3>
            <p>Organize your weekly schedule and never miss a lecture.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
