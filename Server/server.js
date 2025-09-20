const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post("/run", (req, res) => {
  const { code, input } = req.body;

  // Write code to Main.java
  const filePath = path.join(__dirname, "Main.java");
  fs.writeFileSync(filePath, code);

  const folderPath = __dirname.replace(/\\/g, "/"); // Windows-friendly path
  // Notice we’re piping input via `echo` → stdin of `java Main`
  const cmd = `docker run --rm -i -v ${folderPath}:/app java-runner sh -c "javac Main.java && echo '${input || ""}' | java Main"`;

  exec(cmd, { shell: true, maxBuffer: 1024 * 500 }, (error, stdout, stderr) => {
    if (error) {
      return res.json({
        stdout: "",
        stderr: stderr.trim() || error.message,
      });
    }
    res.json({ stdout: stdout.trim(), stderr: stderr.trim() });
  });
});

app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
