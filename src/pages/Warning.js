import "./Warning.css";

function Warning() {
  return (
    <div className="warning">
      <div className="title" style={{ textDecoration: "underline" }}>
        Warning
      </div>
      <div className="title-credit">
        This website contains flashing, moving, or otherwise intense content
        that may be anxiety-inducing or trigger discomfort.
        <br />   Viewer discretion is
        advised.
      </div>
    </div>
  );
}

export default Warning;
