import { read } from "../../api/client";
import { move } from "../deals/api";
import type { Board, Intent } from "./types";
export const useBoard = () => read<Board>("pipeline");
export const commit = ({ card, stage, position }: Intent) =>
  move(card.id, stage, position);
