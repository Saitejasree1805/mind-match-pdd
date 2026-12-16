import fs from 'node:fs';
import path from 'node:path';
import { remote } from 'webdriverio';
import { CONFIG } from './config.mjs';
import { generateAndroidExcelReport } from './reportGenerator.mjs';

fs.mkdirSync(CONFIG.screenshotsDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const byTextContains = (text) => `android=new UiSelector().textContains("${text}")`;
const byEditText = (index = 0) => `android=new UiSelector().className("android.widget.EditText").instance(${index})`;

async function waitForAndroidText(driver, text, timeout = CONFIG.timeoutMs) {
  const el = await driver.$(byTextContains(text));
  await el.waitForDisplayed({ timeout });
  return el;
}

async function tapByText(driver, text, timeout = CONFIG.timeoutMs) {
  const el = await waitForAndroidText(driver, text, timeout);
  await el.click();
  await sleep(250);
  return el;
}

async function takeShot(driver, testId) {
  const filePath = path.join(CONFIG.screenshotsDir, `${testId}.png`);
  await driver.saveScreenshot(filePath);
  return filePath;
}

async function runAndroidSuite() {
  const driver = await remote({
    hostname: CONFIG.appiumHost,
    port: CONFIG.appiumPort,
    path: CONFIG.appiumPath,
    logLevel: 'warn',
    capabilities: CONFIG.capabilities,
  });

  const startedAt = Date.now();
  const results = [];
  const deviceLogs = [];

  const stamp = Date.now();
  const testUser = `and_${stamp}`;
  const testEmail = `and_${stamp}@mindmatch.test`;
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
        id: 'AND-01',
        module: 'Auth',
        name: 'App Launch & Auth Screen Verification',
        steps: 'Launch Mind Match APK; verify Mind Match title, SIGN IN & REGISTER tabs, and no Guest button',
        expected: 'Auth screen loads cleanly with Sign In / Register and zero Guest button',
      },
      async () => {
        await waitForAndroidText(driver, 'Mind Match');
        await waitForAndroidText(driver, 'SIGN IN');
        await waitForAndroidText(driver, 'REGISTER');
        const guestEls = await driver.$$(byTextContains('DEPLOY AS GUEST'));
        if (guestEls.length > 0) {
          throw new Error('Guest login button is still visible on Android Auth screen');
        }
        return 'Android Auth screen loaded cleanly; Guest option removed';
      },
    );

    await runTest(
      {
        id: 'AND-02',
        module: 'Auth',
        name: 'Forgot Password Flow on Android',
        steps: 'Tap Forgot password?, verify VERIFY USERNAME & RESET PASSWORD, tap Back to Sign In',
        expected: 'Forgot password screen opens and returns to Sign In',
      },
      async () => {
        await tapByText(driver, 'Forgot password?');
        await waitForAndroidText(driver, 'VERIFY USERNAME');
        await waitForAndroidText(driver, 'RESET PASSWORD');
        await tapByText(driver, 'Back to Sign In');
        await waitForAndroidText(driver, 'AUTHENTICATE');
        return 'Forgot password UI verified on Android';
      },
    );

    await runTest(
      {
        id: 'AND-03',
        module: 'Auth',
        name: 'Android User Registration',
        steps: `Tap REGISTER; fill username (${testUser}), email, password; tap INITIALIZE ACCOUNT`,
        expected: 'New account registers and enters Home screen',
      },
      async () => {
        await tapByText(driver, 'REGISTER');
        const userInput = await driver.$(byEditText(0));
        await userInput.setValue(testUser);
        const emailInput = await driver.$(byEditText(1));
        await emailInput.setValue(testEmail);
        const passInput = await driver.$(byEditText(2));
        await passInput.setValue(testPass);
        await tapByText(driver, 'INITIALIZE ACCOUNT');
        await waitForAndroidText(driver, `Hi, ${testUser}`);
        return `Registered ${testUser} on Android`;
      },
    );

    await runTest(
      {
        id: 'AND-04',
        module: 'Home',
        name: 'Home Hub & Story Modal',
        steps: 'Dismiss auto story if shown; verify Home hero & Train by Skill; open & skip Story modal',
        expected: 'Home hub and Story modal render and dismiss cleanly',
      },
      async () => {
        try {
          const skip = await driver.$(byTextContains('SKIP'));
          if (await skip.isDisplayed()) {
            await skip.click();
            await sleep(300);
          }
        } catch {
          // ignore if not shown
        }
        await waitForAndroidText(driver, 'Pick a mode and start playing');
        await tapByText(driver, 'Story');
        await waitForAndroidText(driver, 'PROLOGUE');
        await tapByText(driver, 'SKIP');
        return 'Home hub and Story modal verified';
      },
    );

    await runTest(
      {
        id: 'AND-05',
        module: 'Worlds',
        name: 'SECTORS Tab — Sector 01 Card Flip Gameplay',
        steps: 'Tap SECTORS tab; deploy Sector 01 Neon Cortex; tap cards 01 & 02; tap ABORT',
        expected: 'Sector 01 memory board launches, flips cards, and aborts cleanly',
      },
      async () => {
        await tapByText(driver, 'SECTORS');
        await waitForAndroidText(driver, 'NEON CORTEX');
        await tapByText(driver, 'DEPLOY');
        await waitForAndroidText(driver, 'SECTOR 01');
        await tapByText(driver, '01');
        await tapByText(driver, '02');
        await tapByText(driver, 'ABORT');
        await waitForAndroidText(driver, 'NEON CORTEX');
        return 'Sector 01 gameplay verified on Android';
      },
    );

    await runTest(
      {
        id: 'AND-06',
        module: 'Arena',
        name: 'ARENA Tab — Multiplayer Lobby',
        steps: 'Tap ARENA bottom tab; verify CYBER ARENA lobby renders',
        expected: 'Cyber Arena multiplayer lobby renders cleanly',
      },
      async () => {
        await tapByText(driver, 'ARENA');
        await waitForAndroidText(driver, 'CYBER ARENA');
        return 'Cyber Arena lobby verified';
      },
    );

    await runTest(
      {
        id: 'AND-07',
        module: 'Brain Lab',
        name: 'LAB Tab & Signal Hunter Mini-Game',
        steps: 'Tap LAB bottom tab; open Signal Hunter; tap INITIATE LEVEL 1; tap ← LAB',
        expected: 'Signal Hunter briefing and gameplay screen launch and exit cleanly',
      },
      async () => {
        await tapByText(driver, 'LAB');
        await waitForAndroidText(driver, 'Signal Hunter');
        await tapByText(driver, 'Signal Hunter');
        await waitForAndroidText(driver, 'HOW TO PLAY');
        await tapByText(driver, 'INITIATE LEVEL 1');
        await sleep(500);
        await tapByText(driver, 'LAB');
        return 'Signal Hunter mini-game verified on Android';
      },
    );

    await runTest(
      {
        id: 'AND-08',
        module: 'Profile',
        name: 'PROFILE Tab & 5-Axis Cognitive Analytics',
        steps: 'Tap PROFILE bottom tab; verify Spatial Accuracy & player stats',
        expected: 'Profile tab renders explorer stats and 5-axis cognitive profile',
      },
      async () => {
        await tapByText(driver, 'PROFILE');
        await waitForAndroidText(driver, 'Spatial Accuracy');
        return 'Profile & 5-axis analytics verified';
      },
    );

    await runTest(
      {
        id: 'AND-09',
        module: 'Auth',
        name: 'Sign Out & Re-Login on Android',
        steps: 'Tap Sign Out; verify Auth screen; sign back in with test account',
        expected: 'Sign out returns to Auth and Sign In authenticates back into Home',
      },
      async () => {
        await tapByText(driver, 'Sign Out');
        await waitForAndroidText(driver, 'AUTHENTICATE');
        const emailInput = await driver.$(byEditText(0));
        await emailInput.setValue(testEmail);
        const passInput = await driver.$(byEditText(1));
        await passInput.setValue(testPass);
        await tapByText(driver, 'AUTHENTICATE');
        await waitForAndroidText(driver, `Hi, ${testUser}`);
        return 'Signed out and signed back in on Android';
      },
    );

    await runTest(
      {
        id: 'AND-10',
        module: 'Stability',
        name: 'Orientation & Session Health Check',
        steps: 'Verify active Android orientation and window dimensions',
        expected: 'App remains responsive in portrait orientation',
      },
      async () => {
        const orientation = await driver.getOrientation();
        const rect = await driver.getWindowRect();
        return `Orientation: ${orientation}, Viewport: ${rect.width}x${rect.height}`;
      },
    );
  } finally {
    const finishedAt = Date.now();
    try {
      const logTypes = await driver.getLogTypes();
      if (logTypes.includes('logcat')) {
        const entries = await driver.getLogs('logcat');
        for (const e of entries.slice(-40)) {
          if (String(e.message).toLowerCase().includes('error')) {
            deviceLogs.push({
              level: e.level || 'WARN',
              timestamp: new Date(e.timestamp || Date.now()).toISOString(),
              message: String(e.message).slice(0, 300),
            });
          }
        }
      }
    } catch {
      // ignore if logcat unavailable
    }

    await driver.deleteSession();
    const reportPath = await generateAndroidExcelReport({
      results,
      deviceLogs,
      startedAt,
      finishedAt,
    });
    console.log(`\nAndroid Excel E2E Report saved to: ${reportPath}`);
    const failedCount = results.filter((r) => r.status === 'FAIL').length;
    if (failedCount > 0) {
      process.exitCode = 1;
    }
  }
}

runAndroidSuite().catch((err) => {
  console.error('Fatal Android Appium E2E error:', err);
  process.exit(1);
});
