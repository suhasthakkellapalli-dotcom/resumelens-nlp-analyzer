const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
(async () => {
  const child = spawn(...[".venv/Scripts/python.exe", ["app.py"]], {
    stdio: "inherit",
    env: { ...process.env, ...{} },
  });
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge" });
    const p = await browser.newPage();
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const url = "http://127.0.0.1:4312";
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) throw Error("Server stopped");
      try {
        await p.goto(url);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    const click = (id) => p.click("#" + id),
      fill = (id, v) => p.fill("#" + id, v),
      see = (t) => p.getByText(t, { exact: false }).first().waitFor();
    await click("sample");
    await click("match button");
    await see("aws, docker");
    await p.screenshot({ path: "preview.png", fullPage: true });
    const compare = (multipart) =>
      p.request.post(url + "/api/compare", { multipart });
    assert.equal(
      (await (await compare({ cv: "c++", job: "c++" })).json()).score,
      100,
    );
    assert.equal((await compare({ job: "hello" })).status(), 400);
    assert.equal(
      (
        await compare({
          job: "hello",
          file: {
            name: "bad.pdf",
            mimeType: "application/pdf",
            buffer: Buffer.from("broken"),
          },
        })
      ).status(),
      400,
    );
    await p.setViewportSize({ width: 390, height: 844 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log("PASS ResumeLens");
  } finally {
    child.kill();
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
