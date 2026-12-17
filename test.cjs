const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const server = require("http").createServer((req, res) => {
  let path = new URL(req.url, "http://localhost").pathname;
  if (path === "/") path = "/index.html";
  if (!/^\/[\w.-]+$/.test(path) || !fs.existsSync("docs" + path)) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    "content-type",
    {
      html: "text/html",
      css: "text/css",
      js: "application/javascript",
      png: "image/png",
      json: "application/json",
    }[path.split(".").pop()],
  );
  res.end(fs.readFileSync("docs" + path));
});
server.listen(0, "127.0.0.1", async () => {
  const b = await (process.env.WEBKIT ? require("playwright").webkit : chromium).launch();
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      locale: "ca-ES",
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", console.error);
    const url =
      process.argv[2] || "http://127.0.0.1:" + server.address().port + "/";
    await p.addInitScript(
      (src) => {
        const input = document.createElement("canvas"),
          g = input.getContext("2d");
        const img = new Image();
        img.src = src;
        window.paint = async (size = 60) => {
          await img.decode();
          input.width = 720;
          input.height = 1280;
          g.fillStyle = "#4179ac";
          g.fillRect(0, 0, 720, 1280);
          g.fillStyle = "#965337";
          g.fillRect(0, 780, 720, 90);
          if (size)
            g.drawImage(
              img,
              245 - (size * 105) / 80,
              540 - (size * 249) / 80,
              (size * 210) / 80,
              (size * 297) / 80,
            );
        };
        if (!navigator.mediaDevices || !input.captureStream) {
          // Windows WebKit has no camera pipeline. Supply synthetic frames directly.
          Object.defineProperty(navigator,"mediaDevices",{value:{}})
          const proto=HTMLVideoElement.prototype
          Object.defineProperties(proto,{
            videoWidth:{get:()=>input.width},videoHeight:{get:()=>input.height},
            srcObject:{writable:true,value:null},play:{value:async()=>{}}
          })
          input.captureStream=()=>({active:true,getVideoTracks:()=>[{}],getTracks:()=>[]})
          const draw=CanvasRenderingContext2D.prototype.drawImage
          CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
            return draw.call(this,source instanceof HTMLVideoElement?input:source,...args)
          }
        }
        const render = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
          if (source.id === "santa") {
            const m = this.getTransform();
            window.bootY = m.f;
            window.santaHeight = Math.hypot(m.c, m.d) * args[3] / this.canvas.height;
          }
          return render.call(this, source, ...args);
        };
        navigator.mediaDevices.getUserMedia = async () => {
          if (!window.allow)
            throw new DOMException("Denied", "NotAllowedError");
          await paint();
          setInterval(() => g.fillRect(0, 0, 1, 1), 80); return input.captureStream(24);
        };
      },
      "data:image/png;base64," +
        fs.readFileSync("print/A4.png").toString("base64"),
    );
    await p.goto(url + "?calibrate");
    await p.waitForSelector("#start:enabled");
    assert.equal(await p.inputValue("#lang"), "CA");
    await p.selectOption("#lang", "ES");
    assert.match(await p.innerText("h1"), /Papá/);
    await p.selectOption("#lang", "EN");
    await p.screenshot({ path: "../welcome.png" });
    await p.click("#start");
    await p.waitForSelector("#error:not(:empty)");
    await p.evaluate(() => (window.allow = true));
    await p.click("#start");
    const ready = () => p.waitForSelector("#snap:enabled");
    await ready();
    await p.screenshot({ path: "../live.png" });
    for (const size of [175, 42, 26, 32, 55]) {
      await p.evaluate(() => paint(0));
      await p.waitForSelector("#snap:disabled");
      await p.evaluate((s) => paint(s), size);
      await ready();
      const height = await p.evaluate(() => window.santaHeight);
      console.log("marker", size, "height fraction", height);
      if (size === 32) {
        const boots = await p.evaluate(() => window.bootY);
        assert(boots > 926 && boots < 975, "bench floor alignment " + boots);
      }
      if (size === 175) assert(height > 0.60 && height < 0.62);
      if (size === 32) assert(height > 0.51 && height < 0.57);
      if (size === 26) assert(Math.abs(height - 0.44 * 162 / 138) < 0.01);
    }
    await p.click("#snap");
    await p.waitForSelector("#photo");
    const pixels = await p.evaluate(async () => {
      let i = document.querySelector("#photo");
      await i.decode();
      let c = document.createElement("canvas");
      c.width = i.naturalWidth;
      c.height = i.naturalHeight;
      const g = c.getContext("2d");
      g.drawImage(i, 0, 0);
      const a = g.getImageData(0, 0, c.width, c.height).data;
      let red = 0,
        blue = 0;
      for (let j = 0; j < a.length; j += 4) {
        if (a[j] > 130 && a[j + 1] < 50) red++;
        if (a[j + 2] > 150 && a[j] < 90) blue++;
      }
      return { red, blue };
    });
    console.log(pixels);
    assert(pixels.red > 3000 && pixels.blue > 50000);
    for (const id of ["download", "share"]) {
      const [dl] = await Promise.all([
        p.waitForEvent("download"),
        p.click("#" + id),
      ]);
      assert.equal(dl.suggestedFilename(), "Noel.jpg");
    }
    await p.click("#again");
    await p.click("#mode");
    await p.setViewportSize({ width: 844, height: 390 });
    await p
      .locator("canvas")
      .dragTo(p.locator("canvas"), {
        sourcePosition: { x: 200, y: 170 },
        targetPosition: { x: 350, y: 180 },
      });
    await p.screenshot({ path: "../land.png" });
    const box = await p.locator("#snap").boundingBox();
    assert(box.y + box.height < 390);
    await p.click("summary");
    await p.locator("label input").first().fill("24");
    await p.click("#save");
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.bench).x), 24);
    const [dl] = await Promise.all([
      p.waitForEvent("download"),
      p.click("#export"),
    ]);
    assert.equal(JSON.parse(fs.readFileSync(await dl.path())).x, 24);
    await p.click("summary");
    await p.click("#snap");
    await p.waitForSelector("#preview");
    console.log("passed", url);
  } finally {
    await b.close();
    server.close();
  }
});




