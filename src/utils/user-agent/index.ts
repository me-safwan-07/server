export interface UserAgent {
  browser: {
    name: string
    version: string
  }
  os: {
    name: string
    version: string
  }
  platform: {
    type: string
    model: string
    manufacturer: string
  }
}