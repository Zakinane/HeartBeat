import "./App.css";
import Main from "./pages/Main";
import Opening from "./pages/Opening";
import TEST from "./pages/TEST";

function App() {
  const IS_TESTING = 0;

  return (
    <div className="App">
      {IS_TESTING ? (
        <TEST />
      ) : (
        <>
          <Opening />
          <Main />
        </>
      )}
    </div>
  );
}

export default App;
