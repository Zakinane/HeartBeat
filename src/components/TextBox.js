function TextBox({ title = "", text = "" }) {
  return (
    <div className="TextBox">
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  );
}

export default TextBox;
