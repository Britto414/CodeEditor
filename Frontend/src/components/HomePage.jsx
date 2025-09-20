import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";

function HomePage() {
  const [language, setLanguage] = useState("java");
  const [code, setCode] = useState(`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println("Double is: " + (n * 2));
    }
}`);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const runCode = async () => {
    setLoading(true);
    setOutput("");

    try {
      const res = await fetch("http://localhost:3000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, input }),
      });

      const data = await res.json();
      setOutput((data.stdout || "") + (data.stderr || ""));
    } catch (err) {
      setOutput("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Top bar */}
      <div className="flex items-center gap-4 p-3 bg-gray-800 shadow-md">
        <select
          className="px-2 py-1 rounded bg-gray-700 border border-gray-600"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="java">Java</option>
        </select>

        <button
          onClick={runCode}
          disabled={loading}
          className="px-4 py-1 bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Running..." : "Run"}
        </button>
      </div>

      {/* Vertical split: Top (Editor + Input) | Bottom (Output) */}
      <PanelGroup direction="vertical" className="flex-1">
        {/* Top: Horizontal split Editor | Input */}
        <Panel defaultSize={70}>
          <PanelGroup direction="horizontal" className="h-full">
            <Panel defaultSize={70}>
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-dark"
                options={{
                  fontSize: 14,
                  minimap: { enabled: false },
                }}
              />
            </Panel>

            <PanelResizeHandle className="w-1 bg-gray-700 hover:bg-blue-500 transition-colors cursor-col-resize" />

            <Panel defaultSize={30}>
              <div className="flex flex-col p-3 h-full bg-gray-800 border-l border-gray-700">
                <h2 className="text-sm font-semibold mb-2">Program Input:</h2>
                <textarea
                  className="flex-1 p-2 rounded bg-gray-900 border border-gray-700 text-white font-mono text-sm"
                  placeholder="Enter input here..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
              </div>
            </Panel>
          </PanelGroup>
        </Panel>

        <PanelResizeHandle className="h-1 bg-gray-700 hover:bg-blue-500 transition-colors cursor-row-resize" />

        {/* Bottom: Output panel */}
        <Panel defaultSize={20}>
          <div className="p-3 h-full bg-black text-green-400 overflow-auto font-mono border-t border-gray-700">
            <pre>{output || "▶ Program output will appear here..."}</pre>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  );
}

export default HomePage;
