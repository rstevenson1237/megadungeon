import { expect, test, type Page } from '@playwright/test';
import { choose, descend, newCharacter, press, screen } from './play.ts';

// The rehearsal of the gate Isometric complete (plan, Phase 6; Intake Addendum B): "you play levels in several themes in
// the isometric display, in both time modes, and switch displays mid-run". The gate itself is the owner's own play; this
// check walks the same route first so nothing in it is broken. In each time mode a new character visits one level from
// each theme group (levels 1 to 19, 20 to 39, 40 to 59, 60 to 79, 80 to 99) and level 100, walks there in the
// isometric display with the art loaded, and on the second level switches to text and back. Levels are visited straight,
// as a teleporter would, with their creatures taken off so a level 85 visit does not end the run. A screenshot of each
// level is written to test-results/iso-gate/ for the gate report.

const GAME = 'http://localhost:5174/megadungeon/e2e/harness/game.html';
const GROUPS: readonly [number, number][] = [[1, 19], [20, 39], [40, 59], [60, 79], [80, 99], [100, 100]];

interface Hooks {
  megadungeon: { screen: () => string; display: () => string; clock: () => { tick: number } | null };
  harness: { calm: () => void; themes: () => (string | null)[]; visit: (depth: number) => boolean };
}

const display = (page: Page): Promise<string> => page.evaluate(() => (window as unknown as Hooks).megadungeon.display());

/** Lit pixels in the picture's view area. */
const lit = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const c = document.getElementById('picture') as HTMLCanvasElement;
    const data = c.getContext('2d')!.getImageData(9, 16, 630, 448).data;
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 0 && data[i]! + data[i + 1]! + data[i + 2]! > 30) n++;
    return n;
  });

/** The game menu's display row, chosen, then the menu closed. */
async function switchDisplay(page: Page, from: string): Promise<void> {
  await press(page, 'Escape');
  expect(await choose(page, `Display: ${from}`)).toBe(true);
  await press(page, 'Escape');
}

/** One level of each theme group: the first that is not a village, preferring a theme not visited yet. */
function route(themes: (string | null)[]): { depth: number; theme: string }[] {
  const seen = new Set<string>();
  const out: { depth: number; theme: string }[] = [];
  for (const [from, to] of GROUPS) {
    let pick: { depth: number; theme: string } | undefined;
    for (let d = from; d <= to; d++) {
      const theme = themes[d];
      if (!theme) continue;
      if (!seen.has(theme)) { pick = { depth: d, theme }; break; }
      pick ??= { depth: d, theme };
    }
    if (pick) {
      seen.add(pick.theme);
      out.push(pick);
    }
  }
  return out;
}

for (const time of ['turn', 'real'] as const) {
  test(`gate rehearsal: levels in several themes in the isometric display, ${time === 'turn' ? 'turn-based' : 'in real time'}`, async ({ page }) => {
    await page.goto(`${GAME}?display=iso&time=${time}`);
    await page.waitForFunction(() => 'megadungeon' in window && (window as unknown as Hooks).megadungeon.screen().includes('New game'));
    await newCharacter(page, 'Warrior', time === 'turn' ? 'Turn' : 'Real');
    await descend(page);
    await expect.poll(() => screen(page)).toMatch(/You descend to level \d+\./);
    await expect.poll(() => display(page)).toBe('iso');

    const levels = route(await page.evaluate(() => (window as unknown as Hooks).harness.themes()));
    expect(levels.length).toBe(GROUPS.length);
    expect(new Set(levels.map((l) => l.theme)).size).toBeGreaterThanOrEqual(5);

    for (const [i, { depth, theme }] of levels.entries()) {
      expect(await page.evaluate((d) => (window as unknown as Hooks).harness.visit(d), depth)).toBe(true);
      await page.evaluate(() => (window as unknown as Hooks).harness.calm());
      await expect.poll(() => screen(page)).toContain(`level ${depth}`);
      await expect.poll(() => lit(page)).toBeGreaterThan(2000);

      // Walk: every direction a few times (walls refuse a step without spending it).
      const start = time === 'real' ? (await page.evaluate(() => (window as unknown as Hooks).megadungeon.clock()))!.tick : 0;
      for (const key of ['d', 'd', 's', 's', 'a', 'w', 'd', 's']) {
        await press(page, key);
        if (time === 'real') await page.waitForTimeout(80);
      }
      if (time === 'real') {
        await expect.poll(async () => (await page.evaluate(() => (window as unknown as Hooks).megadungeon.clock()))!.tick).toBeGreaterThan(start + 5);
      }
      expect(await display(page)).toBe('iso');
      expect(await screen(page)).not.toContain('could not be loaded');
      await page.waitForTimeout(400); // let the last step's slide finish before the picture is kept
      await page.screenshot({ path: `test-results/iso-gate/${time}-${String(depth).padStart(3, '0')}-${theme}.png` });

      // Mid-run, on the second level: to text and back, the run going on.
      if (i === 1) {
        await switchDisplay(page, 'Isometric');
        expect(await display(page)).toBe('text');
        expect(await lit(page)).toBe(0);
        expect((await screen(page)).split('\n').slice(1, 29).join('')).toContain('@');
        await press(page, 'w', 's');
        await page.screenshot({ path: `test-results/iso-gate/${time}-${String(depth).padStart(3, '0')}-${theme}-text.png` });
        await switchDisplay(page, 'Text');
        expect(await display(page)).toBe('iso');
        await expect.poll(() => lit(page)).toBeGreaterThan(2000);
      }
    }
  });
}
