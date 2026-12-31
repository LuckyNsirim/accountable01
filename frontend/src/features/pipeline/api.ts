import { useRead } from "../../api/client";
import { move } from "../deals/api";
import type { Board, Intent } from "./types";
export const useBoard = () => useRead<Board>("pipeline");
export const commit = ({ card, stage, position }: Intent) =>
  move(card, stage, position);
