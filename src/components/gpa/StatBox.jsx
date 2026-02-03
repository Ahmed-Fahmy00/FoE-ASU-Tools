const StatBox = ({ title, value }) => (
  <div className="stat-box">
    <h3>{title}</h3>
    <p className="big-number">{value}</p>
  </div>
);

export default StatBox;
