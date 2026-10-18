import TextBox from "./TextBox";

function Space({ heightSize }) {
  return (
    <div style={{ width: "100%", height: `${heightSize}vh` }}>
      <TextBox />
    </div>
  );
}

export default Space;
