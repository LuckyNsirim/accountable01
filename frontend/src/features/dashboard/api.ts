import { read } from "../../api/client";
import type { Report } from "./types";
export const useReport = () => read<Report>("dashboard");
