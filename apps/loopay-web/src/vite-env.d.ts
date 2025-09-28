/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ALGOD_HOST: string
  readonly VITE_ALGOD_PORT: string
  readonly VITE_ALGOD_TOKEN: string
  readonly VITE_DEMO_MNEMONIC: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
