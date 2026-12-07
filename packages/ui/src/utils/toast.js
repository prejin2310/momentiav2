"use client";

import { gooeyToast } from "goey-toast";
import { createToast } from "./create-toast.js";

// Application code imports only this facade, never the third-party library.
export const toast = createToast(gooeyToast);
