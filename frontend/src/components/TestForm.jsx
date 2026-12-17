import React, { useState } from "react";
import { Plus } from "lucide-react";

export default function TestForm({ onSubmit, submitting = false }) {
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [expectedBehavior, setExpectedBehavior] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  function validate() {
    const errors = {};
    if (!name.trim()) errors.name = "Test name is required.";
    if (!prompt.trim()) errors.prompt = "Prompt is required.";
    if (!expectedBehavior.trim()) {
      errors.expected_behavior = "Expected behaviour is required.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const succeeded = await onSubmit({
      name: name.trim(),
      prompt: prompt.trim(),
      expected_behavior: expectedBehavior.trim(),
    });

    if (succeeded) {
      setName("");
      setPrompt("");
      setExpectedBehavior("");
      setFieldErrors({});
    }
  }

  return (
    <form className="test-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="canary-name" className="form-label">
            Test name
          </label>
          <input
            id="canary-name"
            type="text"
            className={`form-input ${fieldErrors.name ? "form-input--error" : ""}`}
            placeholder="e.g. Capital of France"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
            }}
            disabled={submitting}
          />
          {fieldErrors.name && (
            <span className="form-error">{fieldErrors.name}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="canary-expected" className="form-label">
            Expected behaviour
          </label>
          <input
            id="canary-expected"
            type="text"
            className={`form-input mono ${
              fieldErrors.expected_behavior ? "form-input--error" : ""
            }`}
            placeholder="e.g. Paris"
            value={expectedBehavior}
            onChange={(e) => {
              setExpectedBehavior(e.target.value);
              if (fieldErrors.expected_behavior) {
                setFieldErrors((p) => ({ ...p, expected_behavior: "" }));
              }
            }}
            disabled={submitting}
          />
          {fieldErrors.expected_behavior && (
            <span className="form-error">{fieldErrors.expected_behavior}</span>
          )}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="canary-prompt" className="form-label">
          Prompt
        </label>
        <textarea
          id="canary-prompt"
          rows={3}
          className={`form-input form-textarea mono ${
            fieldErrors.prompt ? "form-input--error" : ""
          }`}
          placeholder="e.g. What is the capital of France?"
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            if (fieldErrors.prompt) setFieldErrors((p) => ({ ...p, prompt: "" }));
          }}
          disabled={submitting}
        />
        {fieldErrors.prompt && (
          <span className="form-error">{fieldErrors.prompt}</span>
        )}
      </div>

      <div className="form-actions">
        <span className="form-hint">
          Evaluated via case-insensitive trimmed exact match against provider output.
        </span>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <Plus size={16} />
          <span>{submitting ? "Saving test..." : "Create canary test"}</span>
        </button>
      </div>
    </form>
  );
}
