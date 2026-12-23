// popup body: follow a task's log file (TASK_LOG); esc or q closes
const fs = require("node:fs");

const file = process.env.TASK_LOG;
process.stdout.write(`\x1b[2m ${process.env.TASK_NAME} · esc to close\x1b[0m\r\n\r\n`);
let pos = Math.max(0, fs.statSync(file).size - 200_000);
setInterval(() => {
  const size = fs.statSync(file).size;
  if (size < pos) pos = 0; // task was restarted and its log truncated
  if (size === pos) return;
  const buf = Buffer.alloc(size - pos);
  const fd = fs.openSync(file, "r");
  fs.readSync(fd, buf, 0, buf.length, pos);
  fs.closeSync(fd);
  pos = size;
  process.stdout.write(buf);
}, 300);

process.stdin.setRawMode(true);
process.stdin.on("data", (k) => {
  if (["\x1b", "q", "\x03"].includes(k.toString())) process.exit(0);
});
