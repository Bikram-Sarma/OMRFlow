import { useState } from "react";
import "./App.css";
import AnswerKey from "./AnswerKey.jsx";
import jsPDF from "jspdf";

import {
  LayoutDashboard,
  FileCheck,
  History,
  Settings,
  HelpCircle,
  Bell,
  Upload,
  ShieldCheck,
  ArrowRight,
  Trash2,
  Image as ImageIcon,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";

function App() {
  /*const [studentName, setStudentName] = useState("");*/
  /*const [rollNumber, setRollNumber] = useState("");*/
  const [examName, setExamName] = useState("");
  const [paperSet, setPaperSet] = useState("A");

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedHistoryReport, setSelectedHistoryReport] =
    useState(null);

  // Load saved evaluation history from localStorage
  const [evaluationHistory, setEvaluationHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("omrHistory")) || [];
    } catch {
      return [];
    }
  });

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  // Simulated demo answers for 150 questions
  const demoAnswers = Array.from({ length: 150 }, (_, index) => {
    const q = index + 1;
    const options = ["A", "B", "C", "D"];

    if (index < 105) {
      const answer = options[index % 4];

      return {
        q,
        detected: answer,
        correct: answer,
        status: "Correct",
      };
    }

    if (index < 135) {
      const correct = options[index % 4];
      const detected = options[(index + 1) % 4];

      return {
        q,
        detected,
        correct,
        status: "Incorrect",
      };
    }

    return {
      q,
      detected: "-",
      correct: options[index % 4],
      status: "Unanswered",
    };
  });

  // Calculate results
  const correctCount = demoAnswers.filter(
    (answer) => answer.status === "Correct"
  ).length;

  const incorrectCount = demoAnswers.filter(
    (answer) => answer.status === "Incorrect"
  ).length;

  const unansweredCount = demoAnswers.filter(
    (answer) => answer.status === "Unanswered"
  ).length;

  const totalQuestions = demoAnswers.length;

  const percentage = Math.round(
    (correctCount / totalQuestions) * 100
  );

  // Handle file upload
  const handleFile = (file) => {
    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Please upload only JPG or PNG images.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must be less than 5 MB.");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const newPreviewUrl = URL.createObjectURL(file);

    setSelectedFile(file);
    setPreviewUrl(newPreviewUrl);
    setShowResults(false);
  };

  // File input handler
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    handleFile(file);

    event.target.value = "";
  };

  // Drag over
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  // Drag leave
  const handleDragLeave = (event) => {
    event.preventDefault();

    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  // Drop file
  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    handleFile(file);
  };

  // Remove uploaded file
  const removeFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
    setShowResults(false);

    const input = document.getElementById("omr-file-input");

    if (input) {
      input.value = "";
    }
  };

  // Check whether form is ready
  const isFormReady =
    examName.trim() !== "" &&
    paperSet !== "" &&
    selectedFile !== null;

  // Demo evaluation and history saving
  const handleEvaluate = (event) => {
    event.preventDefault();

    if (!examName.trim()) {
      setError("Please enter the exam name.");
      return;
    }

    if (!selectedFile) {
      setError("Please upload an OMR sheet.");
      return;
    }

    setError("");

    // Save this demo evaluation to history
    const newEvaluation = {
      id: Date.now(),
      studentName: studentName.trim() || "Not provided",
      rollNumber: rollNumber.trim() || "Not provided",
      examName,
      paperSet,
      correct: correctCount,
      incorrect: incorrectCount,
      unanswered: unansweredCount,
      total: totalQuestions,
      percentage,
      date: new Date().toLocaleString(),
      answers: demoAnswers,
    };

    const updatedHistory = [newEvaluation, ...evaluationHistory];

    setEvaluationHistory(updatedHistory);
    localStorage.setItem("omrHistory", JSON.stringify(updatedHistory));

    setShowResults(true);

    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };  // Generate a downloadable PDF for an individual saved report
  const downloadStudentReportPDF = (report) => {
    if (!report) return;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;
    let y = 20;

    const addLine = () => {
      pdf.setDrawColor(210, 210, 210);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 7;
    };

    const ensureSpace = (needed = 10) => {
      if (y + needed > pageHeight - margin) {
        pdf.addPage();
        y = 20;
      }
    };

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.setTextColor(45, 45, 90);
    pdf.text("OMRFlow", margin, y);
    y += 9;

    pdf.setFontSize(14);
    pdf.setTextColor(35, 35, 35);
    pdf.text("Student Evaluation Report", margin, y);
    y += 8;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);
    pdf.text("Smart OMR Evaluation System", margin, y);
    y += 8;

    addLine();

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(35, 35, 35);
    pdf.text("Student & Examination Details", margin, y);
    y += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    const details = [
      ["Student Name", report.studentName || "-"],
      ["Registration Number", report.rollNumber || "-"],
      ["Exam Name", report.examName || "-"],
      ["Paper Set", report.paperSet || "-"],
      ["Evaluation Date", report.date || "-"],
    ];

    details.forEach(([label, value]) => {
      ensureSpace(8);

      pdf.setFont("helvetica", "bold");
      pdf.text(`${label}:`, margin, y);

      pdf.setFont("helvetica", "normal");
      pdf.text(String(value), margin + 43, y);

      y += 7;
    });

    y += 2;
    addLine();

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("Score Summary", margin, y);
    y += 8;

    pdf.setFontSize(10);

    const summary = [
      `Score: ${report.correct || 0} / ${report.total || 0}`,
      `Percentage: ${report.percentage || 0}%`,
      `Correct: ${report.correct || 0}`,
      `Incorrect: ${report.incorrect || 0}`,
      `Unanswered: ${report.unanswered || 0}`,
    ];

    summary.forEach((item) => {
      ensureSpace(8);
      pdf.setFont("helvetica", "normal");
      pdf.text(item, margin, y);
      y += 7;
    });

    y += 2;
    addLine();

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text("Question-wise Analysis", margin, y);
    y += 8;

    const colX = [margin, margin + 25, margin + 65, margin + 105];
    const headers = ["Question", "Detected", "Correct", "Status"];

    pdf.setFontSize(9);
    pdf.setFont("helvetica", "bold");

    headers.forEach((header, i) => pdf.text(header, colX[i], y));

    y += 5;
    addLine();

    (report.answers || []).forEach((answer) => {
      ensureSpace(8);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);

      const row = [
        `Q${answer.q}`,
        answer.detected || "-",
        answer.correct || "-",
        answer.status || "-",
      ];

      row.forEach((cell, i) => {
        pdf.text(String(cell), colX[i], y);
      });

      y += 6;
    });

    ensureSpace(15);
    y += 5;

    pdf.setFontSize(8);
    pdf.setTextColor(110, 110, 110);

    pdf.text(
      "This report contains demo evaluation data. Actual OMR detection depends on the connected backend.",
      margin,
      y
    );

    const safeName = String(report.studentName || "student").replace(
      /[^a-z0-9-_]/gi,
      "_"
    );

    pdf.save(
      `OMRFlow_Report_${safeName}_${report.rollNumber || ""}.pdf`
    );
  };

  // Return to evaluation form
  const handleBackToDashboard = () => {
    setShowResults(false);

    setTimeout(() => {
      document.getElementById("evaluate")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // Dashboard navigation
  const openDashboard = () => {
    setActivePage("dashboard");
    setShowResults(false);
    setSelectedHistoryReport(null);
  };

  // Answer Key navigation
  const openAnswerKey = () => {
    setActivePage("answerKey");
    setShowResults(false);
    setSelectedHistoryReport(null);
  };

  // Open an individual evaluation report
  const openHistoryReport = (item) => {
    setSelectedHistoryReport(item);
    setActivePage("report");
    setShowResults(false);
  };

  // Return from individual report to history
  const backToHistory = () => {
    setSelectedHistoryReport(null);
    setActivePage("dashboard");

    setTimeout(() => {
      document.getElementById("history")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // Delete an evaluation from saved history
  const deleteEvaluation = (evaluationId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this evaluation? This action cannot be undone."
    );

    if (!confirmDelete) return;

    const updatedHistory = evaluationHistory.filter(
      (item) => item.id !== evaluationId
    );

    setEvaluationHistory(updatedHistory);
    localStorage.setItem("omrHistory", JSON.stringify(updatedHistory));

    if (selectedHistoryReport?.id === evaluationId) {
      setSelectedHistoryReport(null);
      setActivePage("dashboard");
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <FileCheck size={24} />
          </div>

          <div className="brand-text">
            <h2>OMRFlow</h2>
            <span>Evaluation System</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU</p>

          <nav className="sidebar-nav">
            <a
              href="#"
              className={`nav-item ${
                activePage === "dashboard" ? "active" : ""
              }`}
              onClick={(event) => {
                event.preventDefault();
                openDashboard();
              }}
            >
              <LayoutDashboard size={19} />
              <span>Dashboard</span>
            </a>

            <a
              href="#evaluate"
              className="nav-item"
              onClick={(event) => {
                event.preventDefault();
                openDashboard();

                setTimeout(() => {
                  document.getElementById("evaluate")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }, 100);
              }}
            >
              <FileCheck size={19} />
              <span>Evaluate Sheet</span>
            </a>

            <a
              href="#"
              className={`nav-item ${
                activePage === "answerKey" ? "active" : ""
              }`}
              onClick={(event) => {
                event.preventDefault();
                openAnswerKey();
              }}
            >
              <ClipboardList size={19} />
              <span>Answer Key</span>
            </a>

            <a
              href="#history"
              className="nav-item"
              onClick={(event) => {
                event.preventDefault();
                openDashboard();

                setTimeout(() => {
                  document.getElementById("history")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }, 100);
              }}
            >
              <History size={19} />
              <span>Evaluation History</span>
            </a>
          </nav>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">GENERAL</p>

          <nav className="sidebar-nav">
            <a href="#" className="nav-item">
              <HelpCircle size={19} />
              <span>Help & Support</span>
            </a>

            <a href="#" className="nav-item">
              <Settings size={19} />
              <span>Settings</span>
            </a>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>

            <div className="admin-details">
              <strong>Administrator</strong>
              <span>Admin Account</span>
            </div>
          </div>
        </div>
      </aside>      {/* Main Content */}
      <main className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>

            <strong>
              {activePage === "answerKey"
                ? "Answer Key"
                : activePage === "report"
                ? "Student Report"
                : showResults
                ? "Results"
                : "Dashboard"}
            </strong>
          </div>

          <div className="topbar-right">
            <button
              className="notification-button"
              aria-label="Notifications"
              type="button"
            >
              <Bell size={20} />
              <span className="notification-dot"></span>
            </button>
          </div>
        </header>

        {/* Main Page Content */}
        <div className="dashboard-content">
          {activePage === "report" && selectedHistoryReport ? (
            <section className="results-card history-detail-report">
              <div className="results-header">
                <div>
                  <span className="results-label">
                    SAVED EVALUATION REPORT
                  </span>

                  <h2>Student Evaluation Details</h2>

                  <p>
                    Detailed report from the selected evaluation
                    history record.
                  </p>
                </div>

                <button
                  className="results-back-button"
                  type="button"
                  onClick={() =>
                    downloadStudentReportPDF(selectedHistoryReport)
                  }
                >
                  <FileCheck size={16} />
                  Download PDF
                </button>

                <button
                  className="results-back-button"
                  type="button"
                  onClick={backToHistory}
                >
                  <ArrowLeft size={16} />
                  Back to History
                </button>
              </div>

              {/* Student details */}
              <div className="results-student">
                <div className="results-avatar">
                  {(selectedHistoryReport.studentName || "?")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <strong>{selectedHistoryReport.studentName}</strong>
                  <span>
                    Registration Number: {selectedHistoryReport.rollNumber}
                  </span>
                  <span>Exam: {selectedHistoryReport.examName}</span>
                  <span>Paper Set: {selectedHistoryReport.paperSet}</span>
                  <span>Evaluated: {selectedHistoryReport.date}</span>
                </div>
              </div>

              {/* Score Banner */}
              <div className="results-score-banner">
                <div>
                  <span className="score-caption">Score Obtained</span>

                  <h2>
                    {selectedHistoryReport.correct} /{" "}
                    {selectedHistoryReport.total}
                  </h2>

                  <span className="score-percentage">
                    {selectedHistoryReport.percentage}% Score
                  </span>
                </div>

                <div className="score-circle">
                  <span>{selectedHistoryReport.percentage}%</span>
                </div>
              </div>

              {/* Statistics */}
              <div className="results-stats">
                <div className="result-stat correct-stat">
                  <span>Correct</span>
                  <h2>{selectedHistoryReport.correct}</h2>
                </div>

                <div className="result-stat incorrect-stat">
                  <span>Incorrect</span>
                  <h2>{selectedHistoryReport.incorrect}</h2>
                </div>

                <div className="result-stat unanswered-stat">
                  <span>Unanswered</span>
                  <h2>{selectedHistoryReport.unanswered}</h2>
                </div>
              </div>

              {/* Question Analysis */}
              <div className="answer-analysis">
                <div className="analysis-heading">
                  <div>
                    <h3>Question-wise Analysis</h3>

                    <p>Answers recorded in this evaluation.</p>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="answer-table">
                    <thead>
                      <tr>
                        <th>Question</th>
                        <th>Detected</th>
                        <th>Correct Answer</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(selectedHistoryReport.answers || []).map(
                        (answer) => (
                          <tr key={answer.q}>
                            <td>Q{answer.q}</td>

                            <td>
                              <span className="answer-pill">
                                {answer.detected}
                              </span>
                            </td>

                            <td>
                              <span className="answer-pill correct-answer-pill">
                                {answer.correct}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status-pill ${
                                  answer.status === "Correct"
                                    ? "status-correct"
                                    : answer.status === "Incorrect"
                                    ? "status-incorrect"
                                    : "status-unanswered"
                                }`}
                              >
                                {answer.status}
                              </span>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Demo Notice */}
              <div className="demo-notice">
                <ShieldCheck size={18} />

                <span>
                  This saved report contains demo evaluation data.
                  Actual answer detection will be provided by the OMR
                  backend.
                </span>
              </div>
            </section>
          ) : activePage === "answerKey" ? (
            <AnswerKey />
          ) : (
            <>
              {/* Welcome Section */}
              <section className="welcome-section">
                <div>
                  <h1>Welcome back, Administrator! 👋</h1>

                  <p>
                    Manage and evaluate OMR answer sheets efficiently
                    from your dashboard.
                  </p>
                </div>
              </section>

              {/* Dashboard Statistics */}
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-info">
                    <span>Total Evaluations</span>
                    <h2>{evaluationHistory.length}</h2>
                    <p>All processed answer sheets</p>
                  </div>

                  <div className="stat-icon purple">
                    <FileCheck size={23} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-info">
                    <span>Successful Evaluations</span>
                    <h2>{evaluationHistory.length}</h2>
                    <p>Successfully evaluated sheets</p>
                  </div>

                  <div className="stat-icon green">
                    <ShieldCheck size={23} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-info">
                    <span>Pending Reviews</span>
                    <h2>--</h2>
                    <p>Sheets requiring attention</p>
                  </div>

                  <div className="stat-icon orange">
                    <History size={23} />
                  </div>
                </div>
              </section>

              {/* Evaluation Form */}
              <section className="evaluation-card" id="evaluate">
                <div className="card-heading">
                  <div className="heading-icon">
                    <FileCheck size={22} />
                  </div>

                  <div>
                    <h2>Evaluate OMR Sheet</h2>

                    <p>
                      Enter examination details and upload
                      an answer sheet for evaluation.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleEvaluate}>
                  {/* Examination Information */}
                  <div className="form-section">
                    <h3>Examination Information</h3>

                    <div className="form-grid">
                      <div className="form-group">
                        <label htmlFor="examName">
                          Exam Name <span className="required">*</span>
                        </label>

                        <input
                          type="text"
                          id="examName"
                          placeholder="Enter exam name"
                          value={examName}
                          onChange={(e) => setExamName(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="paperSet">
                          Paper Set <span className="required">*</span>
                        </label>

                        <select
                          id="paperSet"
                          value={paperSet}
                          onChange={(e) => setPaperSet(e.target.value)}
                        >
                          <option value="A">Paper Set A</option>
                          <option value="B">Paper Set B</option>
                          <option value="C">Paper Set C</option>
                          <option value="D">Paper Set D</option>
                        </select>
                      </div>
                    </div>
                  </div>                  {/* Upload Section */}
                  <div className="form-section upload-section">
                    <h3>Upload Answer Sheet</h3>

                    {!selectedFile ? (
                      <label
                        className={`upload-area ${
                          isDragging ? "dragging" : ""
                        }`}
                        htmlFor="omr-file-input"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <div className="upload-icon">
                          <Upload size={26} />
                        </div>

                        <h4>
                          {isDragging
                            ? "Drop your OMR sheet here"
                            : "Upload your OMR sheet"}
                        </h4>

                        <p>
                          {isDragging
                            ? "Release your file to upload"
                            : "Drag and drop your image here or browse your computer"}
                        </p>

                        <span className="upload-format">
                          JPG or PNG · Maximum 5 MB
                        </span>

                        <span className="browse-button">
                          <Upload size={17} />
                          Browse Files
                        </span>

                        <input
                          type="file"
                          id="omr-file-input"
                          accept="image/jpeg,image/png"
                          onChange={handleFileChange}
                          hidden
                        />
                      </label>
                    ) : (
                      <div className="preview-container">
                        <div className="preview-heading">
                          <ImageIcon size={20} />
                          <span>Image Preview</span>
                        </div>

                        <img
                          src={previewUrl}
                          alt="OMR sheet preview"
                          className="omr-preview"
                        />

                        <div className="file-details">
                          <div>
                            <strong>{selectedFile.name}</strong>

                            <small>
                              {(selectedFile.size / 1024).toFixed(2)} KB
                            </small>
                          </div>

                          <button
                            type="button"
                            className="remove-file-button"
                            onClick={removeFile}
                          >
                            <Trash2 size={16} />
                            Remove
                          </button>
                        </div>

                        <label
                          className="change-file-button"
                          htmlFor="omr-file-input"
                        >
                          Change Image
                        </label>

                        <input
                          type="file"
                          id="omr-file-input"
                          accept="image/jpeg,image/png"
                          onChange={handleFileChange}
                          hidden
                        />
                      </div>
                    )}

                    {error && (
                      <div className="upload-error">{error}</div>
                    )}
                  </div>

                  {/* Form Footer */}
                  <div className="form-footer">
                    <div className="secure-info">
                      <ShieldCheck size={18} />

                      <span>
                        Your uploaded files are processed securely.
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="evaluate-button"
                      disabled={!isFormReady}
                    >
                      <span>Evaluate Sheet</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </form>
              </section>

              {/* Demo Evaluation Results */}
              {showResults && (
                <section className="results-card" id="results">
                  <div className="results-header">
                    <div>
                      <span className="results-label">
                        EVALUATION REPORT
                      </span>

                      <h2>Evaluation Results</h2>

                      <p>
                        Demo results for the submitted answer sheet.
                      </p>
                    </div>

                    <button
                      className="results-back-button"
                      type="button"
                      onClick={handleBackToDashboard}
                    >
                      <ArrowLeft size={16} />
                      Back to Dashboard
                    </button>
                  </div>

                  {/* Examination Details */}
                  <div className="results-student">
                    <div className="results-avatar">
                      {studentName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{studentName}</strong>
                      <span>Registration Number: {rollNumber}</span>
                      <span>Exam: {examName}</span>
                      <span>Paper Set: {paperSet}</span>
                    </div>
                  </div>

                  {/* Score Banner */}
                  <div className="results-score-banner">
                    <div>
                      <span className="score-caption">
                        Score Obtained
                      </span>

                      <h2>
                        {correctCount} / {totalQuestions}
                      </h2>

                      <span className="score-percentage">
                        {percentage}% Score
                      </span>
                    </div>

                    <div className="score-circle">
                      <span>{percentage}%</span>
                    </div>
                  </div>

                  {/* Result Statistics */}
                  <div className="results-stats">
                    <div className="result-stat correct-stat">
                      <span>Correct</span>
                      <h2>{correctCount}</h2>
                    </div>

                    <div className="result-stat incorrect-stat">
                      <span>Incorrect</span>
                      <h2>{incorrectCount}</h2>
                    </div>

                    <div className="result-stat unanswered-stat">
                      <span>Unanswered</span>
                      <h2>{unansweredCount}</h2>
                    </div>
                  </div>

                  {/* Question Analysis */}
                  <div className="answer-analysis">
                    <div className="analysis-heading">
                      <div>
                        <h3>Question-wise Analysis</h3>

                        <p>
                          Review detected answers against the answer key.
                        </p>
                      </div>
                    </div>

                    <div className="table-wrapper">
                      <table className="answer-table">
                        <thead>
                          <tr>
                            <th>Question</th>
                            <th>Detected</th>
                            <th>Correct Answer</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {demoAnswers.map((answer) => (
                            <tr key={answer.q}>
                              <td>Q{answer.q}</td>

                              <td>
                                <span className="answer-pill">
                                  {answer.detected}
                                </span>
                              </td>

                              <td>
                                <span className="answer-pill correct-answer-pill">
                                  {answer.correct}
                                </span>
                              </td>

                              <td>
                                <span
                                  className={`status-pill ${
                                    answer.status === "Correct"
                                      ? "status-correct"
                                      : answer.status === "Incorrect"
                                      ? "status-incorrect"
                                      : "status-unanswered"
                                  }`}
                                >
                                  {answer.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>                  {/* Demo Notice */}
                  <div className="demo-notice">
                    <ShieldCheck size={18} />

                    <span>
                      These are demo results. Actual scores will be
                      provided by the OMR processing backend.
                    </span>
                  </div>
                </section>
              )}

              {/* Recent Evaluations */}
              <section className="history-card" id="history">
                <div className="history-heading">
                  <div>
                    <h2>Recent Evaluations</h2>

                    <p>
                      Your recently processed OMR answer sheets
                    </p>
                  </div>

                  <button type="button" className="view-all-button">
                    View All <ArrowRight size={16} />
                  </button>
                </div>

                {evaluationHistory.length === 0 ? (
                  <div className="empty-history">
                    <div className="empty-history-icon">
                      <History size={28} />
                    </div>

                    <h3>No evaluations yet</h3>

                    <p>
                      Your evaluation history will appear here once you
                      start processing OMR sheets.
                    </p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="answer-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Registration No.</th>
                          <th>Exam</th>
                          <th>Set</th>
                          <th>Score</th>
                          <th>Percentage</th>
                          <th>Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {evaluationHistory.map((item) => (
                          <tr
                            key={item.id}
                            onClick={() => openHistoryReport(item)}
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" ||
                                event.key === " "
                              ) {
                                event.preventDefault();
                                openHistoryReport(item);
                              }
                            }}
                            tabIndex={0}
                            role="button"
                            title="Click to open detailed report"
                            style={{ cursor: "pointer" }}
                          >
                            <td>{item.studentName}</td>
                            <td>{item.rollNumber}</td>
                            <td>{item.examName}</td>
                            <td>{item.paperSet}</td>

                            <td>
                              {item.correct}/{item.total}
                            </td>

                            <td>{item.percentage}%</td>
                            <td>{item.date}</td>

                            {/* Delete button */}
                            <td>
                              <button
                                type="button"
                                className="delete-btn"
                                title="Delete evaluation"
                                aria-label={`Delete evaluation for ${item.studentName}`}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  deleteEvaluation(item.id);
                                }}
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>              {/* Footer */}
              <footer className="dashboard-footer">
                <span>© 2026 OMRFlow. All rights reserved.</span>
                <span>Smart OMR Evaluation System</span>
              </footer>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;