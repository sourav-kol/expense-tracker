import { useContext } from "react";
import { CaptionsContext } from "@/src/context/CaptionsContext";

export const useCaptions = () => useContext(CaptionsContext);
