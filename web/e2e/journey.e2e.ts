// A new player's first session: onboarding, the hub, the maps, a turn, a reload, giving up,
// the legal pages and offline play.
import { expect, test, type Page } from '@playwright/test'

async function shot(page: Page, name: string) {
  // Let entrance animations finish (looping ones, like swaying trees, never do)
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )
  await page.screenshot({ path: `e2e-screenshots/${test.info().project.name}/${name}.png` })
}

async function showTilesIfHandedOff(page: Page) {
  const reveal = page.getByRole('button', { name: /show my tiles/ })
  if (await reveal.isVisible()) await reveal.click()
}

test('first session from onboarding to offline play', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Words that grow worlds' })).toBeVisible()
  await shot(page, '01-onboarding-welcome')
  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.getByRole('heading', { name: 'How it plays' })).toBeVisible()
  await shot(page, '02-onboarding-rules')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'Create your explorer' })).toBeVisible()
  await page.getByRole('textbox').fill('Juniper')
  await page.getByRole('tab', { name: 'Hair' }).click()
  await shot(page, '03-avatar-creation')
  await page.getByRole('button', { name: 'Start adventure' }).click()

  // Hub
  await expect(page.getByText('Juniper')).toBeVisible()
  await expect(page.getByRole('button', { name: /Start adventure/ })).toBeVisible()
  await shot(page, '04-hub')

  // World map and the first world's trail
  await page.getByRole('button', { name: 'World map' }).click()
  await expect(page.getByRole('button', { name: /Canopy Gardens/ })).toBeVisible()
  await shot(page, '05-world-map')
  await page.getByRole('button', { name: /Azure Coast: locked/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByRole('button', { name: /Canopy Gardens/ }).click()
  await expect(page.getByRole('button', { name: 'Level 1: current' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Level 2: locked/ })).toBeDisabled()
  await shot(page, '06-world-levels')

  // Level intro, then the match
  await page.getByRole('button', { name: 'Level 1: current' }).click()
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible()
  await shot(page, '07-level-intro')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.getByRole('group', { name: 'Crossword grid' })).toBeVisible()
  await showTilesIfHandedOff(page)
  await shot(page, '08-gameplay')

  // Place a tile and submit it
  const submit = page.getByRole('button', { name: 'Submit', exact: true })
  await expect(submit).toBeDisabled()
  await page.getByRole('group', { name: 'Your tiles' }).getByRole('button').first().click()
  await page.getByRole('button', { name: /: empty$/ }).first().click()
  await expect(submit).toBeEnabled()
  await shot(page, '09-tile-placed')
  await submit.click()
  // The turn passes to the rival: nothing is left waiting to be submitted
  await expect(page.getByRole('button', { name: /not submitted yet/ })).toHaveCount(0)
  await showTilesIfHandedOff(page)

  // Open a clue
  await page.getByRole('button', { name: /^(Picture clue|Clue),/ }).first().click()
  await expect(page.getByRole('region', { name: 'Selected clue' })).toBeVisible()
  await shot(page, '10-clue-panel')
  await page.getByRole('button', { name: 'Close clue' }).click()

  // A reload keeps the game
  await page.reload()
  await expect(page.getByRole('button', { name: /Resume game/ })).toBeVisible()
  await page.getByRole('button', { name: /Resume game/ }).click()
  await expect(page.getByRole('group', { name: 'Crossword grid' })).toBeVisible()
  await showTilesIfHandedOff(page)

  // Pause and give up: the game ends but the level is not counted
  await page.getByRole('button', { name: 'Pause menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Paused' })).toBeVisible()
  await shot(page, '11-pause')
  await page.getByRole('button', { name: /Give up this game/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: /^Give up/ }).click()
  await expect(page.getByRole('dialog', { name: /gave up|wins|draw/i })).toBeVisible()
  await shot(page, '12-results')

  // Back on the trail, level 1 is still the current one
  await page.goto('/#/world/canopy')
  await expect(page.getByRole('button', { name: 'Level 1: current' })).toBeVisible()

  // Profile, settings and policies
  await page.goto('/#/profile')
  await expect(page.getByRole('heading', { name: 'Juniper' })).toBeVisible()
  await shot(page, '13-profile')
  await page.goto('/#/settings')
  await expect(page.getByRole('switch').first()).toBeVisible()
  await shot(page, '14-settings')
  await page.goto('/#/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  await shot(page, '15-privacy')
  await page.goto('/#/terms')
  await expect(page.getByRole('heading', { name: 'Terms of Service' })).toBeVisible()
  await page.goto('/#/credits')
  await expect(page.getByText(/Open English WordNet/).first()).toBeVisible()

  // Offline: once the service worker is ready the app loads with no network
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('button', { name: /adventure/ })).toBeVisible()
  await expect(page.getByText(/Offline/)).toBeVisible()
  await shot(page, '16-offline-hub')
  await page.goto('/#/play/canopy-2')
  await page.goto('/#/world/canopy')
  await page.getByRole('button', { name: 'Level 1: current' }).click()
  await expect(page.getByRole('heading', { name: 'Level 1' })).toBeVisible()
  await context.setOffline(false)

  expect(errors).toEqual([])
})

test('locked levels and unknown pages are handled', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip for now' }).click()
  await page.goto('/#/play/canopy-5')
  await expect(page.getByText(/locked|Finish/i).first()).toBeVisible()
  await page.goto('/#/world/ember')
  await expect(page.getByText(/still locked/)).toBeVisible()
  await page.goto('/#/nowhere')
  await expect(page.getByRole('link', { name: /home|hub|back/i })).toBeVisible()
})
