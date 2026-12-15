import puppeteer from 'puppeteer-core'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

export async function launch({ width = 1900, height = 1035 } = {}) {
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--force-device-scale-factor=1', '--hide-scrollbars', '--disable-gpu'],
    defaultViewport: { width, height, deviceScaleFactor: 1 },
  })
  return browser
}
