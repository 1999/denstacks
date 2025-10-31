import { spawn } from "node:child_process";

const port = 10000 + Math.floor(Math.random() * 10000);
process.env.E2E_PORT = port.toString();

console.log(`Starting E2E tests on random port: ${port}`);

const child = spawn("npx", ["playwright", "test"], {
  stdio: "inherit",
  env: process.env,
  shell: true,
});

child.on("close", (code) => {
  process.exit(code ?? 0);
});
