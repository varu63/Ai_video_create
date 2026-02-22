import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "https://1fabef6097263c12144cfa2fc4f599c3@o4510917594447872.ingest.de.sentry.io/4510917608669264",
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
});