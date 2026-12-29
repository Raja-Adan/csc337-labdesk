import { writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env.local"))
  writeFileSync(
    ".env.local",
    "NEXTAUTH_URL=http://localhost:3000\nAPI_BASE_URL=http://localhost:3000/api/v1\nNEXTAUTH_SECRET=" +
      randomBytes(32).toString("hex") +
      "\n",
  );
