let currentTool = "Image Generator";

const byId = (id) => document.getElementById(id);
const statusEl = byId("status");
const resultEl = byId("result");
const outputEl = byId("output");
const actionButton = byId("prepare");

function setStatus(message) {
  statusEl.textContent = message;
}

function updateDesk(tool) {
  currentTool = tool;
  byId("title").textContent = tool;
  const isStory = tool === "Story & Script Writer";
  byId("story-options").hidden = !isStory;
  byId("general-options").hidden = isStory;
  byId("idea-label").textContent = isStory
    ? "Describe your story idea or paste the part to continue"
    : "Describe what you want to create";
  byId("idea").placeholder = isStory
    ? "Example: A young hero discovers a mysterious power and must protect their city..."
    : "Describe your idea in detail...";
  actionButton.textContent = isStory ? "Generate with AI" : "Prepare my prompt";
  resultEl.hidden = true;
  setStatus(isStory
    ? "Choose a writing mode, language and length, then describe your idea."
    : "Prompt preparation is available for this tool.");
  byId("desk").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-tool]").forEach((button) => {
  button.addEventListener("click", () => updateDesk(button.dataset.tool));
});

async function generateStory() {
  const idea = byId("idea").value.trim();
  if (!idea) {
    setStatus("Please describe your idea first.");
    return;
  }
  if (idea.length > 10000) {
    setStatus("Please keep your idea under 10,000 characters.");
    return;
  }

  actionButton.disabled = true;
  actionButton.textContent = "Generating...";
  resultEl.hidden = true;
  setStatus("AI is writing. This may take a little while.");

  try {
    const response = await fetch("/.netlify/functions/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea,
        task: byId("story-task").value,
        language: byId("story-language").value,
        length: byId("story-length").value
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status}).`);
    }
    if (!data.text) throw new Error("The AI returned an empty response.");

    outputEl.textContent = data.text;
    byId("result-heading").textContent = "Your AI-generated result";
    resultEl.hidden = false;
    setStatus("Done! You can copy your result below.");
  } catch (error) {
    setStatus(error.message || "Something went wrong. Please try again later.");
  } finally {
    actionButton.disabled = false;
    actionButton.textContent = "Generate with AI";
  }
}

function preparePrompt() {
  const idea = byId("idea").value.trim();
  if (!idea) {
    setStatus("Please describe your idea first.");
    return;
  }
  const result = `Tool: ${currentTool}
Idea: ${idea}
Style: ${byId("style").value}
Aspect ratio: ${byId("ratio").value}

Create a polished, coherent result with clear composition, suitable lighting, detailed backgrounds and consistent subjects.`;
  outputEl.textContent = result;
  byId("result-heading").textContent = "Your prepared prompt";
  resultEl.hidden = false;
  setStatus("Prompt prepared. This tool's AI generation connection will be added in a later stage.");
}

actionButton.addEventListener("click", () => {
  if (currentTool === "Story & Script Writer") {
    generateStory();
  } else {
    preparePrompt();
  }
});

byId("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(outputEl.textContent);
    byId("copy").textContent = "Copied!";
  } catch {
    byId("copy").textContent = "Select and copy";
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
