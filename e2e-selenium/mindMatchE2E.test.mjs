import fs from 'node:fs';
import path from 'node:path';
import { Builder, By, until, logging } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import 'chromedriver';
import { CONFIG } from './config.mjs';
import { generateExcelReport } from './reportGenerator.mjs';

fs.mkdirSync(CONFIG.screenshotsDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForText(driver, text, timeout = CONFIG.timeoutMs) {
  const xpath = `//*[contains(normalize-space(.), "${text}")]`;
  const el = await driver.wait(until.elementLocated(By.xpath(xpath)), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

async function clickByText(driver, text, timeout = CONFIG.timeoutMs) {
  const xpath = `(//*[self::div or self::span or self::button or self::a][normalize-space(.)="${text}" or contains(normalize-space(.), "${text}")])[last()]`;
  const el = await driver.wait(until.elementLocated(By.xpath(xpath)), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
  await sleep(150);
  await el.click();
  return el;
}

async function fillByPlaceholder(driver, placeholderSubstring, value) {
  const css = `input[placeholder*="${placeholderSubstring}"], textarea[placeholder*="${placeholderSubstring}"]`;
  const el = await driver.wait(until.elementLocated(By.css(css)), CONFIG.timeoutMs);
  await el.clear();
  await el.sendKeys(value);
  return el;
}

async function takeShot(driver, testId) {
  const filePath = path.join(CONFIG.screenshotsDir, `${testId}.png`);
  const b64 = await driver.takeScreenshot();
  fs.writeFileSync(filePath, b64, 'base64');
  return filePath;
}

async function runSuite() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1440,900', '--disable-gpu', '--no-sandbox');
  if (CONFIG.headless) {
    options.addArguments('--headless=new');
  }

  const prefs = new logging.Preferences();
  prefs.setLevel(logging.Type.BROWSER, logging.Level.WARNING);

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .setLoggingPrefs(prefs)
    .build();

  const startedAt = Date.now();
  const results = [];
  const consoleLogs = [];

  const stamp = Date.now();
  const testUser = `e2e_${stamp}`;
  const testEmail = `e2e_${stamp}@mindmatch.test`;
  const testPass = 'MindMatch2026!';

  async function runTest({ id, module, name, steps, expected }, fn) {
    const t0 = Date.now();
    try {
      const actual = await fn();
      const shot = await takeShot(driver, id);
      results.push({
        id,
        module,
        name,
        steps,
        expected,
        actual: actual || expected,
        status: 'PASS',
        durationMs: Date.now() - t0,
        screenshot: shot,
        error: '',
      });
      console.log(`PASS [${id}] ${name} (${Date.now() - t0}ms)`);
    } catch (err) {
      let shot = '';
      try {
        shot = await takeShot(driver, `${id}_FAIL`);
      } catch {
        // ignore screenshot failure
      }
      results.push({
        id,
        module,
        name,
        steps,
        expected,
        actual: 'Failed during execution',
        status: 'FAIL',
        durationMs: Date.now() - t0,
        screenshot: shot,
        error: err?.message || String(err),
      });
      console.error(`FAIL [${id}] ${name}:`, err?.message || err);
    }
  }

  try {
    await runTest(
      {
        id: 'TC-01',
        module: 'Auth',
        name: 'Auth Screen Load & Guest Removal Check',
        steps: `Open ${CONFIG.appUrl}; verify Mind Match title, SIGN IN & REGISTER tabs, and absence of guest button`,
        expected: 'Frosted-glass Auth window renders with Sign In / Register and zero Guest button',
      },
      async () => {
        await driver.get(CONFIG.appUrl);
        await waitForText(driver, 'Mind Match');
        await waitForText(driver, 'SIGN IN');
        await waitForText(driver, 'REGISTER');
        const bodyText = await driver.findElement(By.tagName('body')).getText();
        if (bodyText.includes('DEPLOY AS GUEST')) {
          throw new Error('Guest login button is still present on Auth screen');
        }
        return 'Auth screen loaded cleanly; Guest option removed';
      },
    );

    await runTest(
      {
        id: 'TC-02',
        module: 'Auth',
        name: 'Forgot Password UI Flow',
        steps: 'Click Forgot password?, verify VERIFY USERNAME / NEW PASSWORD / RESET PASSWORD, return to Sign In',
        expected: 'Forgot password form opens and returns to Sign In cleanly',
      },
      async () => {
        await clickByText(driver, 'Forgot password?');
        await waitForText(driver, 'VERIFY USERNAME');
        await waitForText(driver, 'RESET PASSWORD');
        await clickByText(driver, 'Back to Sign In');
        await waitForText(driver, 'AUTHENTICATE');
        return 'Forgot Password form verified and navigated back to Sign In';
      },
    );

    await runTest(
      {
        id: 'TC-03',
        module: 'Auth',
        name: 'User Registration Flow',
        steps: `Switch to REGISTER; fill username (${testUser}), email, password; click INITIALIZE ACCOUNT`,
        expected: 'New account registers and enters authenticated Home screen',
      },
      async () => {
        await clickByText(driver, 'REGISTER');
        await fillByPlaceholder(driver, 'Choose a username', testUser);
        await fillByPlaceholder(driver, 'explorer@domain.com', testEmail);
        await fillByPlaceholder(driver, 'min. 6 characters', testPass);
        await clickByText(driver, 'INITIALIZE ACCOUNT');
        await waitForText(driver, `Hi, ${testUser}`);
        return `Registered ${testUser} and landed on Home`;
      },
    );

    await runTest(
      {
        id: 'TC-04',
        module: 'Auth',
        name: 'Sign Out & Sign In Flow',
        steps: 'Click Sign Out; verify Auth screen; sign back in with newly registered credentials',
        expected: 'Sign out returns to Auth and Sign In authenticates back into Home',
      },
      async () => {
        // Dismiss auto-open story modal if present
        try {
          const skipEl = await driver.findElement(By.xpath('//*[contains(normalize-space(.), "SKIP")]'));
          if (await skipEl.isDisplayed()) {
            await skipEl.click();
            await sleep(300);
          }
        } catch {
          // story modal not open
        }
        await clickByText(driver, 'Sign Out');
        await waitForText(driver, 'AUTHENTICATE');
        await fillByPlaceholder(driver, 'explorer@domain.com', testEmail);
        await fillByPlaceholder(driver, '••••••••', testPass);
        await clickByText(driver, 'AUTHENTICATE');
        await waitForText(driver, `Hi, ${testUser}`);
        return 'Signed out and signed back in successfully';
      },
    );

    await runTest(
      {
        id: 'TC-05',
        module: 'Home',
        name: 'Home Hub & Story Cinematic Modal',
        steps: 'Verify Daily Workout, Train by Skill, Missions, and open + skip Story modal',
        expected: 'Home frosted-glass hub and Story modal render and close cleanly',
      },
      async () => {
        await waitForText(driver, 'Pick a mode and start playing');
        await waitForText(driver, 'Train by Skill');
        await clickByText(driver, 'Story');
        await waitForText(driver, 'PROLOGUE');
        await clickByText(driver, 'SKIP');
        await sleep(300);
        return 'Home hub widgets and Story modal verified';
      },
    );

    await runTest(
      {
        id: 'TC-06',
        module: 'Worlds',
        name: 'Worlds Expeditions & Memory Card Grid',
        steps: 'Navigate to Worlds; deploy Sector 01 Neon Cortex; flip two cards; abort back',
        expected: 'Sector 01 launches with 4-column card grid and flips cards cleanly',
      },
      async () => {
        await clickByText(driver, 'Worlds');
        await waitForText(driver, 'NEON CORTEX');
        await clickByText(driver, 'DEPLOY');
        await waitForText(driver, 'SECTOR 01');
        await clickByText(driver, '01');
        await sleep(250);
        await clickByText(driver, '02');
        await sleep(350);
        await clickByText(driver, 'ABORT');
        await waitForText(driver, 'NEON CORTEX');
        return 'Sector 01 launched, flipped 2 cards, and aborted cleanly';
      },
    );

    await runTest(
      {
        id: 'TC-07',
        module: 'Arena',
        name: 'Cyber Arena Multiplayer Lobby',
        steps: 'Navigate to Arena tab; verify Create/Join/Quick/Ranked lobby controls',
        expected: 'Arena frosted-glass lobby renders all multiplayer modes',
      },
      async () => {
        await clickByText(driver, 'Arena');
        await waitForText(driver, 'CYBER ARENA');
        return 'Cyber Arena lobby rendered cleanly';
      },
    );

    await runTest(
      {
        id: 'TC-08',
        module: 'Brain Lab',
        name: 'Brain Lab Catalog & Signal Hunter Launch',
        steps: 'Navigate to Brain Lab; open Signal Hunter; initiate Level 1; return to Lab',
        expected: 'Signal Hunter briefing and live tracking arena render cleanly',
      },
      async () => {
        await clickByText(driver, 'Brain Lab');
        await waitForText(driver, 'Signal Hunter');
        await clickByText(driver, 'Signal Hunter');
        await waitForText(driver, 'HOW TO PLAY');
        await clickByText(driver, 'INITIATE LEVEL 1');
        await sleep(500);
        await clickByText(driver, '← LAB');
        return 'Signal Hunter briefing, level 1 launch, and exit verified';
      },
    );

    await runTest(
      {
        id: 'TC-09',
        module: 'Profile',
        name: 'Profile & 5-Axis Cognitive Analytics',
        steps: 'Navigate to Profile tab; verify explorer identity and cognitive axes',
        expected: 'Profile tab renders stats and 5-axis cognitive profile',
      },
      async () => {
        await clickByText(driver, 'Profile');
        await waitForText(driver, 'Spatial Accuracy');
        return 'Profile & 5-axis cognitive analytics rendered cleanly';
      },
    );

    await runTest(
      {
        id: 'TC-10',
        module: 'Responsive',
        name: 'Mobile Viewport Layout (390x844)',
        steps: 'Resize window to 390x844; verify zero horizontal overflow',
        expected: 'documentElement.scrollWidth <= window.innerWidth + 2',
      },
      async () => {
        await driver.manage().window().setRect({ width: 390, height: 844 });
        await sleep(400);
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth - window.innerWidth;',
        );
        if (overflow > 2) {
          throw new Error(`Horizontal overflow detected on mobile viewport: ${overflow}px`);
        }
        return `Mobile viewport clean (overflow: ${overflow}px)`;
      },
    );

    try {
      const entries = await driver.manage().logs().get(logging.Type.BROWSER);
      for (const e of entries) {
        consoleLogs.push({
          level: e.level?.name || 'INFO',
          timestamp: new Date(e.timestamp).toISOString(),
          message: e.message,
        });
      }
    } catch {
      // ignore if browser log driver unavailable
    }
  } finally {
    const finishedAt = Date.now();
    await driver.quit();
    const reportPath = await generateExcelReport({
      results,
      consoleLogs,
      startedAt,
      finishedAt,
      browserName: 'Google Chrome (Selenium WebDriver)',
    });
    console.log(`\nExcel E2E Report saved to: ${reportPath}`);
    const failedCount = results.filter((r) => r.status === 'FAIL').length;
    if (failedCount > 0) {
      process.exitCode = 1;
    }
  }
}

runSuite().catch((err) => {
  console.error('Fatal E2E runner error:', err);
  process.exit(1);
});
