
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import TestCases from "./pages/TestCases";
import TestExecutions from "./pages/TestExecution";
import Bugs from "./pages/Bugs";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />

          <Route path="projects" element={<Projects />} />

          <Route path="test-cases" element={<TestCases />} />

          <Route path="executions" element={<TestExecutions />} />

          <Route path="bugs" element={<Bugs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
