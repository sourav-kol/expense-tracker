import { CaptionSelector } from "@/src/constants/captions";

export type NavItem = {
    Key: string,
    selectLabel: CaptionSelector
}

export type NavItems = {
    Items: NavItem[]
}
