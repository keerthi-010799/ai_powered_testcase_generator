import { useState } from "react";
import "./App.css";

const sampleCases = [
  {
    id: "TC-001",
    title: "Login with valid credentials",
    type: "Positive",
    priority: "High",
    expected: "User should log in successfully.",
  },
  {
    id: "TC-002",
    title: "Login with an incorrect password",
    type: "Negative",
    priority: "High",
    expected: "An appropriate error message should appear.",
  },
  {
    id: "TC-003",
    title: "Submit login form with empty email",
    type: "Boundary",
    priority: "Medium",
    expected: "Email validation should be displayed.",
  },
];

const scenarioOptions = ["Positive", "Negative", "Boundary", "Edge Case"];

function App() {
  const [requirement, setRequirement] = useState("");
  const [selectedTypes, setSelectedTypes] = useState(scenarioOptions);
  const [testCases, setTestCases] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleType(type) {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
  }

  async function generateTestCases() {
    if (!requirement.trim()) {
      setMessage("Please enter a requirement first.");
      return;
    }

    if (selectedTypes.length === 0) {
      setMessage("Select at least one scenario type.");
      return;
    }

    setLoading(true);
    setMessage("");
    setTestCases([]);

    try {
      const response = await fetch(
        "http://localhost:5000/api/generate-test-cases",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requirement,
            selectedTypes,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Generation failed");
      }

      setTestCases(data.testCases);
      setMessage(`${data.testCases.length} test cases generated successfully!`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(testCases, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "test-cases.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">✳</span>
          TestCase AI
        </div>
        <span className="status">QA WORKSPACE</span>
      </header>

      <section className="hero">
        <span className="eyebrow">AI-POWERED QA ASSISTANT</span>
        <h1>
          Turn requirements into <span>test cases.</span>
        </h1>
        <p>
          Create structured test scenarios from user stories and business
          requirements.
        </p>
      </section>

      <section className="panel">
        <label htmlFor="requirement">Your requirement</label>
        <textarea
          id="requirement"
          value={requirement}
          onChange={(event) => setRequirement(event.target.value)}
          placeholder="As a user, I want to log in using my email and password..."
          rows={5}
          maxLength={5000}
        />

        <div className="char-count">{requirement.length}/5000 characters</div>

        <h3>Scenario types</h3>
        <div className="scenario-list">
          {scenarioOptions.map((type) => (
            <label className="scenario" key={type}>
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleType(type)}
              />
              {type}
            </label>
          ))}
        </div>

        <button
          className="primary-btn"
          onClick={generateTestCases}
          disabled={loading}
        >
          {loading ? "Generating..." : "✨ Generate test cases"}
        </button>

        {message && (
          <p className="message" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="results">
        <div className="results-header">
          <div>
            <h2>Generated test cases</h2>
            <p>Your test scenarios will appear here.</p>
          </div>

          <button
            className="export-btn"
            onClick={exportJSON}
            disabled={testCases.length === 0}
          >
            Export JSON ↓
          </button>
        </div>

        {testCases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">▤</div>
            <h3>No test cases yet</h3>
            <p>Enter a requirement and generate your first results.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Test case</th>
                  <th>Type</th>
                  <th>Priority</th>
                  <th>Expected result</th>
                  <th>Precondition</th>
                  <th>Steps</th>
                  <th>Test Data</th>
                </tr>
              </thead>
              <tbody>
                {testCases.map((test) => (
                  <tr key={test.id}>
                    <td>{test.id}</td>
                    <td>{test.title}</td>
                    <td>
                      <span className="type-tag">{test.type}</span>
                    </td>
                    <td>{test.priority}</td>
                    <td>{test.expected}</td>
                    <td>{test.precondition}</td>
                    <td>
                      <ol>
                        {test.steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </td>
                    <td>{test.testData}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer>Built for better software quality.</footer>
    </main>
  );
}

export default App;
