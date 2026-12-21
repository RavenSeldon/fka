import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.SITE || 'http://127.0.0.1:5129/';
for (const engine of [chromium, webkit]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('dialog', (d) => d.accept());
    const click = (id) => p.click('#' + id);
    const playing = () => p.waitForFunction(() => !music.paused && music.currentTime > 0);
    await p.goto(url);
    await p.waitForFunction(() => music.duration > 0 && scenes[state.scene].img.naturalWidth);
    assert.equal(await p.locator('#chooser button').count(), 10);
    assert.equal(await p.textContent('#number'), '02 / 10');
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(800);
    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
      [844, 390],
      [667, 375],
      [568, 320],
      [320, 568],
      [360, 800],
      [412, 915],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(150);
      const dims = await p.evaluate(() => [document.body.scrollWidth, document.body.scrollHeight]);
      assert.deepEqual(dims, [width, height]);
      if (process.env.SCREENSHOTS)
        await p.screenshot({
          path: process.env.SCREENSHOTS + '/' + engine.name() + width + '.jpg',
          quality: 91,
        });
    }
    await click('play');
    await playing();
    const start = await p.evaluate(() => music.currentTime);
    await click('forward');
    await click('forward');
    await p.waitForFunction(() => state.scene === 3);
    assert(await p.evaluate((t) => !music.paused && music.currentTime > t && !rain.paused, start));
    for (let i = 4; i < 10; i++) {
      await click('forward');
      await p.waitForFunction(i => state.scene === i && scenes[i].img.naturalWidth > 900, i);
      assert.equal(await p.textContent('#number'), String(i + 1).padStart(2, '0') + ' / 10');
      assert.equal(await p.locator('#chooser [aria-current=true]').count(), 1);
      assert(await p.isHidden('#tea'));
      assert(await p.isVisible('#verse'));
      assert(await p.evaluate(() => !music.paused && !rain.paused));
      await click('sit');
      assert(await p.evaluate(() => {
        const rect = scenes[state.scene].img.getBoundingClientRect();
        return Math.abs(rect.height - innerWidth * 0.563) < 2;
      }));
      await p.keyboard.press('Escape');
    }
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.textContent('h1'), 'The Walk');
    await p.keyboard.press('ArrowLeft');
    assert.equal(await p.textContent('#number'), '10 / 10');
    await click('scenes');
    await p.locator('#chooser button').nth(3).click();
    assert(await p.isHidden('#verse'));
    await click('light');
    await click('tea');
    const closed = await p.evaluate(() => rain.volume);
    await click('window');
    assert(await p.evaluate((v) => rain.volume > v, closed));
    await click('letter');
    await p.fill('textarea', 'a test note');
    await click('save');
    await click('sit');
    await p.keyboard.press('Escape');
    await click('shuffle');
    await click('repeat');
    await click('mix');
    await p.focus('#musicSlider');
    await p.keyboard.press('ArrowLeft');
    await click('close');
    await p.focus('#seek');
    await p.keyboard.press('ArrowRight');
    await p.evaluate(() => {
      music.currentTime = 19;
    });
    await p.waitForTimeout(250);
    await click('play');
    await p.reload();
    await p.waitForFunction(() => music.readyState >= 1);
    console.log(
      engine.name(),
      await p.evaluate(() => [music.currentTime, state.scene, state.position, music.volume]),
    );
    assert(
      await p.evaluate(
        () =>
          music.paused &&
          music.currentTime >= 19 &&
          music.volume === 0.64 &&
          state.scene === 3 &&
          state.home.light === 1 &&
          state.home.tea &&
          state.home.open &&
          state.shuffle &&
          state.repeat === 'all',
      ),
    );
    await click('letter');
    assert.equal(await p.inputValue('textarea'), 'a test note');
    await click('erase');
    await click('close');
    await click('scenes');
    await p.locator('#chooser button').first().click();
    assert.equal(await p.textContent('h1'), 'The Walk');
    await click('shuffle');
    await click('next');
    await click('prev');
    await click('queue');
    await p.waitForFunction(() => [...document.querySelectorAll('.trackName img')].every(img => img.naturalWidth));
    const covers = await p.locator('.trackName img').evaluateAll(list => list.map(img => img.src));
    assert(covers.length >= 3);
    assert.equal(new Set(covers.slice(0, 11)).size, Math.min(covers.length, 11));
    await p.locator('.songRow').first().locator('button').nth(2).click();
    assert.equal(await p.locator('.trackName').first().textContent(), 'Low Tide');
    assert.equal(await p.locator('.trackName img').first().evaluate(img => img.src), covers[1]);
    const payload = {
      name: 'local-test.mp3',
      mimeType: 'audio/mpeg',
      buffer: await readFile('assets/ambience/drizzle.mp3'),
    };
    await p.setInputFiles('#files', payload);
    const local = p.getByRole('button', { name: 'local-test', exact: true });
    await local.click();
    await playing();
    const download = p.waitForEvent('download');
    await click('export');
    const path = await (await download).path();
    assert(!(await readFile(path, 'utf-8')).includes('a test note'));
    await p.reload();
    await p
      .waitForFunction(() => music.src.startsWith('blob:') && music.duration > 0)
      .catch(async (error) => {
        console.log(
          await p.evaluate(() => [
            music.src,
            music.error?.message,
            document.querySelector('#artist').textContent,
            state.current,
          ]),
        );
        throw error;
      });
    await click('queue');
    const savedOrder = await p.evaluate(() => state.queue.map((t) => t.id));
    await p.getByRole('button', { name: 'Remove Afterglow' }).click();
    await p.setInputFiles('#config', path);
    await p.waitForFunction((size) => state.queue.length === size, savedOrder.length);
    assert.deepEqual(await p.evaluate(() => state.queue.map((t) => t.id)), savedOrder);
    await p.getByRole('button', { name: 'Remove local-test' }).click();
    await click('close');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await click('settings');
    assert(await p.isChecked('#still'));
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'passed');
  } finally {
    await b.close();
  }
}
