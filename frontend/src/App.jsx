import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Landing from "@/pages/Landing";

function GitHubPagesRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const redirect = sessionStorage.getItem("gh-pages-redirect");
    if (redirect) {
      sessionStorage.removeItem("gh-pages-redirect");
      navigate(redirect, { replace: true });
    }
  }, [navigate]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <GitHubPagesRedirect />
        <Routes>
          <Route path="/" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
