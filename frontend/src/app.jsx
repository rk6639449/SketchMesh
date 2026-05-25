import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/authPage.jsx";
import RoomPage
  from "./pages/RoomPage";
   import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<LoginPage />}
      />
      <Route
        path="/room/:roomId"
        element={<RoomPage />}
      />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;