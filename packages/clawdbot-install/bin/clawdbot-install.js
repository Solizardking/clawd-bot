#!/usr/bin/env node
import { main } from "../lib/install.mjs";
await main(process.argv.slice(2));
