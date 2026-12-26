import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("generated", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.clock.setFixedTime(new Date("2026-12-29T10:00:00+03:30"));
    await page.goto(process.argv[2] || "http://localhost:5174");
    await page.locator(".task").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const logo = page.locator("header .brand img");
    await logo.evaluate((image) => image.decode());
    assert.equal(await logo.getAttribute("src"), await page.locator('link[rel="icon"]').getAttribute("href"));
    const shot = async (label) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: "generated/" + width + "-" + label + ".png",
        fullPage: true,
      });
    };
    let downloads = 0;
    page.on("download", () => downloads++);
    const title = await page.locator(".task bdi").first().innerText();
    for (const lang of ["fa", "en"]) {
      if (lang === "en")
        await page.getByText("English", { exact: true }).click();
      assert.equal(
        await page.locator("html").getAttribute("dir"),
        lang === "fa" ? "rtl" : "ltr",
      );
      await page.locator(".rulesButton").click();
      await page.locator("dialog textarea").waitFor();
      await page.locator(".meetingInputs input").first().fill("m-20261226-09");
      const prompt = await page.locator("dialog textarea").inputValue();
      assert.match(prompt, /m-20261226-09/);
      assert.match(prompt, /notebook-context.md/);
      assert.ok(prompt.length < 500);
      assert.doesNotMatch(prompt, /schemaVersion/);
      await page.locator(".promptHeader button").click();
      await page
        .locator("dialog [role=status]")
        .getByText(lang === "fa" ? "پرامپت کپی شد" : "Prompt copied")
        .waitFor({ timeout: 3000 });
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(copied.replace(/\r\n/g, "\n"), prompt);
      await shot("rules-" + lang);
      await page.keyboard.press("Escape");
      await page.locator("dialog").waitFor({ state: "hidden" });
      assert.equal(await page.locator(".task bdi").first().innerText(), title);
    }
    assert.equal(downloads, 0);
    await page.reload();
    await page.getByText("Meeting creation guide").waitFor();
    await page.locator(".task").first().click();
    await page.getByText("Report history").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
    await shot("english");
    await page.getByRole("link", { name: "Meetings" }).click();
    await page.locator(".meetings article .notes ul").waitFor();
    assert.equal(await page.locator(".meetings article .notes li").count(), 4);
    assert.equal(await page.locator(".attendees bdi").count(), 5);
    assert.equal(
      await page
        .locator(".meetingSummary section")
        .first()
        .locator("li")
        .count(),
      5,
    );
    assert.equal(await page.locator(".editing li").count(), 2);
    await page.locator(".meetings aside a").last().click();
    await page.getByText("demo-01", { exact: true }).last().waitFor();
    await page.reload();
    await page.locator(".meetings article").waitFor();
    assert.equal(await page.locator(".meetings article .notes").count(), 0);
    await page.locator(".language").click();
    await page.getByText("تغییرات تأییدشده", { exact: false }).waitFor();
    await page.locator(".meetings aside a").first().click();
    await page.locator(".meetings article .notes ul").waitFor();
    await shot("meetings");
    await page.getByRole("link", { name: "تقویم" }).click();
    await page.locator(".stats").waitFor();
    await page.locator(".stats button").nth(1).click();
    assert.equal(await page.locator(".task").count(), 4);
    await page.locator(".stats button").nth(1).click();
    await shot("light");
    await page.getByLabel("حالت تیره").click();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("rytasks-theme")),
      "dark",
    );
    await page.reload();
    await page.getByLabel("حالت روشن").waitFor();
    assert.equal(await page.locator("main.dark").count(), 1);
    await page.locator(".task").first().click();
    await page.locator("dialog").waitFor();
    await shot("dark");
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
    await page.getByLabel("هفتهٔ قبل").click();
    await page.getByLabel("هفتهٔ بعد").click();
    await page.locator("input").fill("no matches");
    await page.getByRole("status").waitFor();
    await shot("empty");
    await page.getByLabel("حالت روشن").click();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("rytasks-theme")),
      "light",
    );
    await page.reload();
    await page.getByLabel("حالت تیره").waitFor();
    assert.equal(await page.locator("main.dark").count(), 0);
    await page.close();
  }
} finally {
  await browser.close();
}
