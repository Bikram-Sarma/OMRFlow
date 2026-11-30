
import { useState } from "react";
import { Save, RotateCcw, CheckCircle2 } from "lucide-react";

const TOTAL_QUESTIONS = 150;
const OPTIONS = ["A", "B", "C", "D"];
const SECTION_SIZE = 30;
const PAPER_SETS = ["A", "B", "C", "D"];

function getStorageKey(examName, paperSet) {
  const examKey = examName.trim().toLowerCase().replace(/\s+/g, "-");
  return `omrflow-${examKey}-set-${paperSet}`;
}

function loadAnswers(examName, paperSet) {
  if (!examName.trim()) return Array(TOTAL_QUESTIONS).fill("");

  try {
    const saved = localStorage.getItem(
      getStorageKey(examName, paperSet)
    );

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed) && parsed.length === TOTAL_QUESTIONS) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Unable to load answer key:", error);
  }

  return Array(TOTAL_QUESTIONS).fill("");
}

export default function AnswerKey() {
  const [examName, setExamName] = useState("ASHA Simulation Exam");
  const [paperSet, setPaperSet] = useState("A");
  const [answers, setAnswers] = useState(() =>
    loadAnswers("ASHA Simulation Exam", "A")
  );
  const [savedMessage, setSavedMessage] = useState("");

  // Switch paper set and load its saved answers
  const handlePaperSetChange = (set) => {
    setPaperSet(set);
    setAnswers(loadAnswers(examName, set));
    setSavedMessage("");
  };

  // Select an answer
  const handleSelect = (questionIndex, option) => {
    setAnswers((previous) => {
      const updated = [...previous];
      updated[questionIndex] = option;
      return updated;
    });

    setSavedMessage("");
  };

  // Reset current paper set
  const handleReset = () => {
    if (!window.confirm(`Reset all answers for Paper Set ${paperSet}?`)) {
      return;
    }

    setAnswers(Array(TOTAL_QUESTIONS).fill(""));
    localStorage.removeItem(getStorageKey(examName, paperSet));
    setSavedMessage("");
  };

  // Save current paper set
  const handleSave = () => {
    if (!examName.trim()) {
      alert("Please enter an exam name.");
      return;
    }

    localStorage.setItem(
      getStorageKey(examName, paperSet),
      JSON.stringify(answers)
    );

    setSavedMessage(`Paper Set ${paperSet} saved successfully!`);
  };

  const answeredCount = answers.filter(Boolean).length;

  // Create five sections of 30 questions
  const sections = Array.from(
    { length: TOTAL_QUESTIONS / SECTION_SIZE },
    (_, sectionIndex) => {
      const start = sectionIndex * SECTION_SIZE;

      return {
        title: `Questions ${start + 1}–${start + SECTION_SIZE}`,
        questions: Array.from(
          { length: SECTION_SIZE },
          (_, questionIndex) => start + questionIndex
        ),
      };
    }
  );

  return (
    <div className="answer-key-page">
      {/* Page header */}
      <div className="answer-key-header">
        <div>
          <h1>Answer Key</h1>
          <p>Configure the correct answers for your examination.</p>
        </div>

        <div className="answer-key-progress">
          <strong>{answeredCount}/150</strong>
          <span>Answers configured</span>
        </div>
      </div>

      {/* Exam details */}
      <div className="answer-key-card exam-details-card">
        <div className="answer-key-card-header">
          <div>
            <h2>Exam Configuration</h2>
            <p>Enter the exam name and select the paper set.</p>
          </div>
        </div>

        <div className="exam-details-body">
          <div className="exam-name-field">
            <label htmlFor="examName">Exam Name</label>

            <input
              type="text"
              id="examName"
              placeholder="Enter examination name"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
            />
          </div>

          <div className="paper-set-field">
            <label>Paper Set</label>

            <div className="paper-set-options">
              {PAPER_SETS.map((set) => (
                <button
                  type="button"
                  key={set}
                  className={`paper-set-button ${
                    paperSet === set ? "selected" : ""
                  }`}
                  onClick={() => handlePaperSetChange(set)}
                >
                  Set {set}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Information banner */}
      <div className="answer-key-info">
        <div className="answer-key-info-icon">
          <CheckCircle2 size={20} />
        </div>

        <div>
          <strong>150 Questions · 4 Options</strong>

          <p>
            Configure the correct answers for Paper Set {paperSet}.
            Each paper set has its own saved answer key.
          </p>
        </div>
      </div>

      {/* Question sections */}
      {sections.map((section, sectionIndex) => (
        <div className="answer-key-card" key={sectionIndex}>
          <div className="answer-key-card-header">
            <div>
              <h2>{section.title}</h2>
              <p>Section {sectionIndex + 1} of 5</p>
            </div>

            <span className="section-completion">
              {
                section.questions.filter(
                  (index) => answers[index]
                ).length
              } / 30
            </span>
          </div>

          <div className="answer-grid">
            {section.questions.map((questionIndex) => (
              <div className="answer-question" key={questionIndex}>
                <div className="question-label">
                  Q. {questionIndex + 1}
                </div>

                <div className="answer-options">
                  {OPTIONS.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className={`answer-option ${
                        answers[questionIndex] === option
                          ? "selected"
                          : ""
                      }`}
                      onClick={() =>
                        handleSelect(questionIndex, option)
                      }
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Footer */}
      <div className="answer-key-footer">
        <div className="answer-key-footer-status">
          {savedMessage && (
            <span className="answer-key-saved-message">
              <CheckCircle2 size={16} />
              {savedMessage}
            </span>
          )}
        </div>

        <div className="answer-key-actions">
          <button
            type="button"
            className="reset-answer-key"
            onClick={handleReset}
          >
            <RotateCcw size={16} />
            Reset Set {paperSet}
          </button>

          <button
            type="button"
            className="save-answer-key"
            onClick={handleSave}
          >
            <Save size={16} />
            Save Set {paperSet}
          </button>
        </div>
      </div>
    </div>
  );
}
