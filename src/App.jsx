import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import CreatePaste from "./pages/CreatePaste";
import ViewPaste from "./pages/ViewPaste";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<CreatePaste />} />
          <Route path="/p/:id" element={<ViewPaste />} />
        </Routes>
        <footer className="footer">
          SnapPaste — Encrypted snippets and expiring notes
        </footer>
      </div>
    </BrowserRouter>
  );
}