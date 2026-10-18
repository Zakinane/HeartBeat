import "./App.css";
import HeartScrollbar from "./components/HeartScrollbar";
import Warning from "./pages/Warning";
import Main from "./pages/Main";
import Opening from "./pages/Opening";
import TEST from "./pages/TEST";
import Enable from "./pages/Enable";

function App() {
  const IS_TESTING = 0;

  return (
    <div className="App">
      {IS_TESTING ? (
        <TEST />
      ) : (
        <>
          <HeartScrollbar />
          <Opening />
          <Enable />
          <Warning />

          <Main />
        </>
      )}
    </div>
  );
}

export default App;
