import React, { useState } from "react";
import Login from "./Login";
import Vote from "./Vote";
import Result from "./Result";
import "./App.css";

function App() {
  const [page, setPage] = useState("login");
  const [voter, setVoter] = useState(null);

  const handleLogin = (voterId) => {
    setVoter(voterId);
    setPage("vote");
  };

  const handleVoted = () => {
    setPage("result");
  };

  const handleLogout = () => {
    setVoter(null);
    setPage("login");
  };

  return (
    <div className="App">
      {page === "login" && <Login onLogin={handleLogin} />}
      {page === "vote" && (
        <Vote
          voterId={voter}
          onVoted={handleVoted}
          onLogout={handleLogout}
        />
      )}
      {page === "result" && (
        <Result onBack={handleLogout} />
      )}
    </div>
  );
}

export default App;
