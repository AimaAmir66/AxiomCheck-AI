export const API_BASE =
  import.meta.env.VITE_API_BASE?.trim() ||
  (import.meta.env.DEV ? "" : "http://localhost:8000");

/**
 * Fetches the list of all assignments.
 * @returns {Promise<Array>}
 */
export async function getAssignments() {
  try {
    const response = await fetch(`${API_BASE}/api/assignments`);
    if (!response.ok) {
      throw new Error(`Failed to fetch assignments (Status ${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching assignments:", error);
    throw new Error(
      error.message.includes("Failed to fetch")
        ? "Unable to connect to the backend. Please verify it is running on port 8000."
        : error.message
    );
  }
}

/**
 * Fetches details and rubric for a single assignment.
 * @param {string} assignmentId 
 * @returns {Promise<Object>}
 */
export async function getAssignmentDetails(assignmentId) {
  try {
    const response = await fetch(`${API_BASE}/api/assignments/${assignmentId}`);
    if (response.status === 404) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || "Assignment not found");
    }
    if (!response.ok) {
      throw new Error(`Failed to fetch assignment details (Status ${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching assignment ${assignmentId}:`, error);
    throw new Error(
      error.message.includes("Failed to fetch")
        ? "Unable to connect to the backend. Please verify it is running on port 8000."
        : error.message
    );
  }
}

/**
 * Submits work to the grading engine.
 * @param {string} assignmentId 
 * @param {string} submissionContent 
 * @returns {Promise<Object>}
 */
export async function submitGradingRequest(assignmentId, submissionContent) {
  try {
    const response = await fetch(`${API_BASE}/api/grade`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assignment_id: assignmentId,
        submission_content: submissionContent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Grading failed (Status ${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.error("Grading API error:", error);
    throw new Error(
      error.message.includes("Failed to fetch")
        ? "Backend is unreachable. Please verify the backend server is running on port 8000 and Ollama is running."
        : error.message
    );
  }
}
