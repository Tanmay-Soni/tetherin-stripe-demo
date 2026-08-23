export interface AppConfig {
  port: number;
  stripeSecretKey: string;
}

export class ConfigurationError extends Error {
  override readonly name = "ConfigurationError";
}

const DEFAULT_PORT = 4000;

function readPort(value: string | undefined): number {
  if (value === undefined || value === "") {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new ConfigurationError("PORT must be an integer between 1 and 65535.");
  }

  return port;
}

export function loadAppConfig(env: Record<string, string | undefined> = Bun.env): AppConfig {
  const stripeSecretKey = env.STRIPE_SECRET_KEY?.trim();
  if (!stripeSecretKey) {
    throw new ConfigurationError(
      "STRIPE_SECRET_KEY is required. Set it in the process environment before starting LedgerLoop.",
    );
  }

  return {
    port: readPort(env.PORT),
    stripeSecretKey,
  };
}
