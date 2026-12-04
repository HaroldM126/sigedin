import { expect, test } from '@playwright/test'

const routes = [
  ['Req. Inscripción y Matrícula', 'Requisitos'],
  ['Reg. de Unidades y Horario', 'Reg. de Unidades y Horario'],
  ['Plan de Estudios', 'Plan de estudios'],
  ['Notas y boletín', 'Notas y boletín'],
  ['Cursos Req. Grado', 'Cursos Req. Grado'],
  ['Actividades Bienestar U.', 'Actividades Bienestar U.'],
  ['Inscribir Propuesta Grado', 'Inscribir Propuesta Grado'],
  ['Horas sociales (Ciecyt)', 'Horas sociales (Ciecyt)'],
  ['Solicitudes', 'Solicitudes'],
  ['Paz y Salvo', 'Paz y Salvo'],
]

test('navega por todos los módulos del estudiante', async ({ page, isMobile }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Inicio', level: 1 })).toBeVisible()

  for (const [label, title] of routes) {
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click()
    await page.getByRole('navigation').getByRole('link', { name: label.startsWith('Reg. de') ? `${label} Pronto` : label, exact: true }).click()
    await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
    if (isMobile) await expect(page.getByRole('dialog')).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize().width,
    )
  }

  await page.goto('/ruta-inexistente')
  await expect(page.getByRole('heading', { name: 'Página no encontrada', level: 1 })).toBeVisible()
  await page.getByRole('link', { name: 'Volver al inicio' }).click()
  expect(errors).toEqual([])
})

test('conserva el tema y muestra un perfil ficticio', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Activar tema oscuro' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByText('VR', { exact: true }).click()
  await expect(page.getByText('DEMO-2026-06 · Estudiante')).toBeVisible()
  await page.getByRole('button', { name: 'Activar tema claro' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('comprueba horario, requisitos y plan en las vistas de referencia', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.screenshot({ path: testInfo.outputPath('inicio.png') })
  await page.getByRole('group', { name: 'Día del horario' }).getByText('Sábado', { exact: true }).click()
  await expect(page.getByRole('columnheader', { name: 'Lunes' })).toHaveCount(0)
  await expect(page.getByText('Electiva profesional')).toBeVisible()

  await page.goto('/requisitos')
  await expect(page.getByRole('button', { name: 'Revisión completada' })).toBeDisabled()
  await page.screenshot({ path: testInfo.outputPath('requisitos.png') })

  await page.goto('/registro-de-unidades-y-horario')
  await expect(page.getByRole('link', { name: 'Volver al inicio' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('registro.png') })

  await page.goto('/plan-de-estudios')
  await page.screenshot({ path: testInfo.outputPath('plan.png') })
  await page.locator('summary').filter({ hasText: 'Primer semestre' }).click()
  await expect(page.getByRole('rowheader', { name: /Fundamentos de programación/ })).toBeVisible()
  await page.locator('summary').filter({ hasText: 'Sexto semestre' }).click()
  await page.getByRole('table', { name: 'Boletín del sexto semestre' }).screenshot({ path: testInfo.outputPath('boletin.png') })
  await page.getByRole('button', { name: 'Malla académica' }).click()
  await expect(page.getByRole('dialog', { name: 'Malla académica' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('malla.png') })
  await page.getByLabel('Ir al semestre').selectOption({ label: 'Sexto semestre' })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Malla académica' })).toBeHidden()
})

test('abre ambos indicadores y descarga el horario completo desde una vista filtrada', async ({ page }) => {
  await page.goto('/')
  const kpis = page.getByRole('region', { name: 'Indicadores académicos' })
  await expect(kpis.getByRole('img', { name: 'Avance de plan de estudios: 89%' })).toBeVisible()
  await kpis.getByRole('link', { name: /Avance de plan de estudios/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Plan de estudios' })).toBeVisible()
  await page.goBack()
  await expect(kpis.getByRole('img', { name: 'Requisitos aprobados: 100%' })).toBeVisible()
  await kpis.getByRole('link', { name: /Requisitos aprobados/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Requisitos' })).toBeVisible()
  await page.goBack()
  await page.getByRole('group', { name: 'Día del horario' }).getByText('Sábado', { exact: true }).click()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Descargar PDF' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('horario-2026-2.pdf')
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  const content = Buffer.concat(chunks).toString('latin1')
  expect(content).toMatch(/^%PDF-/)
  expect(content).toContain('Lunes')
  expect(content).toContain('Sábado')
})

test('verifica funcionalidad de propuesta, horas sociales, solicitudes y paz y salvo', async ({ page }) => {
  await page.goto('/propuesta-de-grado')
  await page.getByRole('button', { name: 'Inscribir nueva propuesta' }).click()
  await page.getByLabel('Título de la propuesta *').fill('Sistema web de apoyo académico estudiantil ITP')
  await page.getByLabel('Resumen y objetivo general *').fill('Plataforma web responsiva para seguimiento de tutorías estudiantiles.')
  await page.getByRole('button', { name: 'Radicar propuesta' }).click()
  await expect(page.getByText('Sistema web de apoyo académico estudiantil ITP')).toBeVisible()

  await page.goto('/horas-sociales')
  await expect(page.getByRole('progressbar', { name: /Horas sociales/ })).toBeVisible()
  await page.getByRole('button', { name: 'Postularme' }).first().click()
  await expect(page.getByRole('button', { name: 'Ya estás inscrito' }).first()).toBeVisible()

  await page.goto('/solicitudes')
  await page.getByRole('button', { name: 'Nueva solicitud' }).click()
  await page.getByRole('button', { name: /Reserva de equipo de cómputo/ }).click()
  await page.getByLabel('Detalle de la solicitud *').fill('Necesito equipo en sala 3 con Node.js para práctica.')
  await page.getByRole('button', { name: 'Enviar solicitud' }).click()
  await expect(page.getByText(/Reserva para el .*Necesito equipo en sala 3/)).toBeVisible()

  await page.goto('/paz-y-salvo')
  await expect(page.getByRole('heading', { name: 'Almacén', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Laboratorio TIC', exact: true })).toBeVisible()
  await page.getByLabel(/Matrícula \/ Periodo/).selectOption('mat-2026-1')
  await expect(page.getByRole('button', { name: 'Generar Paz y Salvo PDF' })).toBeDisabled()
  await page.getByRole('button', { name: 'Simular pago' }).click()
  await expect(page.getByRole('button', { name: 'Generar Paz y Salvo PDF' })).toBeEnabled()
})
