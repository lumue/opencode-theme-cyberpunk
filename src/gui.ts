import { Plugin, Theme } from "@opencode/plugin/gui";
import desktopTheme from "../desktop-theme.json";

export default Plugin.define({
  setup(ctx) {
    ctx.add(Theme, desktopTheme);
  },
});
