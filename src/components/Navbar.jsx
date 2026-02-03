import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
//import logo from '../assets/logo.svg';

const Navbar = ({ isCollapsed, setIsCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [gpaDropdownOpen, setGpaDropdownOpen] = useState(
    location.pathname.startsWith("/gpa"),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [navHidden, setNavHidden] = useState(false);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => !prev);
  };

  const isActive = (path) => location.pathname === path;

  // Handle scroll visibility on mobile
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 60) {
        // Scrolling down - hide navbar
        setNavHidden(true);
      } else {
        // Scrolling up - show navbar
        setNavHidden(false);
      }
      setLastScrollY(currentScrollY);
    };

    let timeoutId;
    const debouncedHandleScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleScroll, 10);
    };

    window.addEventListener("scroll", debouncedHandleScroll);
    return () => window.removeEventListener("scroll", debouncedHandleScroll);
  }, [lastScrollY]);

  // Close mobile menu when location changes (navigating)
  useEffect(() => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleMenuItemClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="mobile-menu-overlay"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      )}

      {/* Main Navbar */}
      <div
        className={`navbar ${isCollapsed ? "collapsed" : ""} ${navHidden ? "hidden" : ""}`}
      >
        <header>
          <div className="Htitle">
            <i
              className="fas fa-compass logo-icon"
              onClick={() => {
                const isMobile = window.innerWidth <= 900;
                if (isMobile) {
                  setMobileMenuOpen(!mobileMenuOpen);
                } else {
                  toggleCollapse();
                }
              }}
              style={{ cursor: "pointer" }}
            ></i>

            {!isCollapsed && (
              <Link to="/" className="brand-link">
                <h2>ASU Tools</h2>
              </Link>
            )}
          </div>
        </header>
        <ul>
          <li>
            <Link
              to="/"
              className={`nav-link ${isActive("/") ? "selected" : ""}`}
              title="Home"
            >
              <i className="fas fa-home"></i>
              <span className="nav-label">Home</span>
            </Link>
          </li>
          <li className="dropdown">
            <button
              className={`nav-link dropdown-toggle ${location.pathname.startsWith("/gpa") ? "selected" : ""}`}
              onClick={() => {
                if (isCollapsed) {
                  navigate("/gpa-normal");
                } else {
                  setGpaDropdownOpen((prev) => !prev);
                }
              }}
              title="GPA Calc"
            >
              <i className="fas fa-calculator"></i>
              <span className="nav-label">GPA Calc</span>
              {!isCollapsed && <span className="arrow">&#9660;</span>}
            </button>
            {(!isCollapsed || gpaDropdownOpen) && (
              <ul className={`submenu ${gpaDropdownOpen ? "open" : ""}`}>
                <li>
                  <Link
                    to="/gpa-normal"
                    className={`nav-link sm-link ${isActive("/gpa-normal") ? "selected" : ""}`}
                  >
                    <i
                      className="fas fa-dot-circle"
                      style={{ fontSize: "8px" }}
                    ></i>
                    <span className="nav-label">Normal</span>
                  </Link>
                </li>
                <li className="advanced-item">
                  <Link
                    to="/gpa-advanced"
                    className={`nav-link sm-link ${isActive("/gpa-advanced") ? "selected" : ""}`}
                  >
                    <i
                      className="fas fa-dot-circle"
                      style={{ fontSize: "8px" }}
                    ></i>
                    <span className="nav-label">Advanced</span>
                  </Link>
                </li>
              </ul>
            )}
          </li>
          <li>
            <Link
              to="/tasks"
              className={`nav-link ${isActive("/tasks") ? "selected" : ""}`}
              title="Task"
            >
              <i className="fas fa-tasks"></i>
              <span className="nav-label">Task</span>
            </Link>
          </li>
          <li>
            <Link
              to="/timetable"
              className={`nav-link ${isActive("/timetable") ? "selected" : ""}`}
              title="Time Table"
            >
              <i className="fas fa-calendar-alt"></i>
              <span className="nav-label">Time Table</span>
            </Link>
          </li>
          <li>
            <Link
              to="/courses"
              className={`nav-link ${isActive("/courses") ? "selected" : ""}`}
              title="All Courses"
            >
              <i className="fas fa-book"></i>
              <span className="nav-label">Courses</span>
            </Link>
          </li>

          <li className="nav-separator"></li>
          <li>
            <Link
              to="/settings"
              className={`nav-link ${isActive("/settings") ? "selected" : ""}`}
              title="Settings"
            >
              <i className="fas fa-cog"></i>
              <span className="nav-label">Settings</span>
            </Link>
          </li>
          <li>
            <Link
              to="/about"
              className={`nav-link ${isActive("/about") ? "selected" : ""}`}
              title="About"
            >
              <i className="fas fa-info-circle"></i>
              <span className="nav-label">About</span>
            </Link>
          </li>
        </ul>
      </div>

      {/* Mobile Side Menu Drawer */}
      <div className={`mobile-menu-drawer ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-menu-header">
          <h3>Menu</h3>
          <button
            className="close-btn"
            onClick={() => setMobileMenuOpen(false)}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        <ul className="mobile-menu-list">
          <li>
            <Link
              to="/"
              className={`mobile-menu-item ${isActive("/") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/")}
            >
              <i className="fas fa-home"></i>
              <span>Home</span>
            </Link>
          </li>
          <li>
            <Link
              to="/gpa-normal"
              className={`mobile-menu-item ${isActive("/gpa-normal") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/gpa-normal")}
            >
              <i className="fas fa-calculator"></i>
              <span>GPA Calc</span>
            </Link>
          </li>
          <li>
            <Link
              to="/tasks"
              className={`mobile-menu-item ${isActive("/tasks") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/tasks")}
            >
              <i className="fas fa-tasks"></i>
              <span>Tasks</span>
            </Link>
          </li>
          <li>
            <Link
              to="/timetable"
              className={`mobile-menu-item ${isActive("/timetable") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/timetable")}
            >
              <i className="fas fa-calendar-alt"></i>
              <span>Time Table</span>
            </Link>
          </li>
          <li>
            <Link
              to="/courses"
              className={`mobile-menu-item ${isActive("/courses") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/courses")}
            >
              <i className="fas fa-book"></i>
              <span>Courses</span>
            </Link>
          </li>
          <li style={{ borderTop: "1px solid #2c3a64", marginTop: "10px" }}>
            <Link
              to="/settings"
              className={`mobile-menu-item ${isActive("/settings") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/settings")}
            >
              <i className="fas fa-cog"></i>
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <Link
              to="/about"
              className={`mobile-menu-item ${isActive("/about") ? "active" : ""}`}
              onClick={() => handleMenuItemClick("/about")}
            >
              <i className="fas fa-info-circle"></i>
              <span>About</span>
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
};

export default Navbar;
