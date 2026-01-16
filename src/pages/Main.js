import Line from "../components/Line";
import Warning from "../components/Warning";
import Space from "../components/Space";

function Main() {
  return (
    <div>
      <Warning />
      <Space heightSize={50}/>
      <Line />
      <Space heightSize={1000}/>
    </div>
  );
}

export default Main;
