import { expect, test } from '@playwright/test'

test('Journey C — remove duplicates, inspect Source, and restore the applied step after reload', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(err.message))

  // Customers_Dirty has 100 unique IDs, five repeated IDs and three blank IDs.
  // Keying on customer_id retains the 100 IDs and one blank.
  const sourceRows = 108
  const deduplicatedRows = 101
  await page.goto('/')
  await page.getByRole('button', { name: 'Load Power Query Lab Dataset', exact: true }).click()

  const customerHeading = page.getByRole('heading', { name: 'Customers_Dirty', exact: true })
  const transform = page.getByRole('button', { name: 'Transform Data', exact: true })
  const customerData = page.getByRole('article').filter({ has: customerHeading }).filter({ has: transform })
  await customerData.getByRole('button', { name: 'Transform Data', exact: true }).click()

  const removeDuplicates = page.getByRole('button', { name: 'Remove Duplicates', exact: true })
  const query = page.getByRole('article').filter({ has: customerHeading }).filter({ has: removeDuplicates })
  const previewRows = query.getByRole('table').locator('tbody').getByRole('row')
  const source = query.getByRole('listitem').filter({ has: page.getByText('Source', { exact: true }) })
  const removedDuplicates = query.getByRole('listitem').filter({ has: page.getByText('Removed Duplicates', { exact: true }) })

  await test.step('Check the source preview and apply Remove Duplicates by customer_id', async () => {
    await expect(previewRows).toHaveCount(sourceRows)
    await query.getByRole('button', { name: 'Remove Duplicates', exact: true }).click()
    await query.getByRole('checkbox', { name: 'customer_id', exact: true }).check()
    await query.getByRole('button', { name: 'Apply', exact: true }).click()
    await expect(removedDuplicates).toContainText(`${sourceRows} → ${deduplicatedRows} rows`)
    await expect(previewRows).toHaveCount(deduplicatedRows)
  })

  await test.step('Switch between the source and deduplicated previews', async () => {
    await source.click()
    await expect(previewRows).toHaveCount(sourceRows)
    await removedDuplicates.click()
    await expect(previewRows).toHaveCount(deduplicatedRows)
  })

  await test.step('Reload and verify the saved step and both previews', async () => {
    await page.reload()
    await expect(removedDuplicates).toContainText(`${sourceRows} → ${deduplicatedRows} rows`)
    await expect(previewRows).toHaveCount(deduplicatedRows)
    await source.click()
    await expect(previewRows).toHaveCount(sourceRows)
    await removedDuplicates.click()
    await expect(previewRows).toHaveCount(deduplicatedRows)
  })

  expect(consoleErrors, `Unexpected console/page errors: ${consoleErrors.join('\n')}`).toEqual([])
})
