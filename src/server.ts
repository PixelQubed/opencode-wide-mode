import { Plugin } from "@opencode/plugin"

/**
 * Server part. It runs nothing: Wide Mode is a layout enhancement that lives entirely in the Desktop window. Its only
 * job is to give the plugin a stable id, `wide-mode`, which the GUI part inherits wherever the package is installed
 * from (npm, a local directory or a `file:` URL).
 */
export default Plugin.define({
  id: "wide-mode",
  setup() {
    return
  },
})
