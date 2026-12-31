import { useRead } from "../../api/client";
import type { Report } from "./types";
export const useReport = () => useRead<Report>("dashboard");
