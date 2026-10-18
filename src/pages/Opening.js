import "./Opening.css";

function Opening() {
  return (
    <div className="opening-screen">
      <div className="title-wrapper">
        <div className="title">Heart Beat</div>

        <div className="title-credit">
          by{" "}
          <a
            style={{ color: "green" }}
            href="https://github.com/Zakinane"
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Zak
          </a>
        </div>
      </div>
    </div>
  );
}

export default Opening;
