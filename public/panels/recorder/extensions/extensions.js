var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/panels/recorder/extensions/ExtensionManager.ts
var ExtensionManager_exports = {};
__export(ExtensionManager_exports, {
  Events: () => Events,
  ExtensionManager: () => ExtensionManager
});
import * as Common from "../../../core/common/common.js";
import * as Root from "../../../core/root/root.js";
import * as Extensions from "../../../models/extensions/extensions.js";
import * as PanelCommon from "../../common/common.js";
var ExtensionManager = class _ExtensionManager extends Common.ObjectWrapper.ObjectWrapper {
  static instance() {
    if (!Root.DevToolsContext.globalInstance().has(_ExtensionManager)) {
      Root.DevToolsContext.globalInstance().set(_ExtensionManager, new _ExtensionManager());
    }
    return Root.DevToolsContext.globalInstance().get(_ExtensionManager);
  }
  #views = /* @__PURE__ */ new Map();
  constructor() {
    super();
    this.attach();
  }
  attach() {
    const pluginManager = Extensions.RecorderPluginManager.RecorderPluginManager.instance();
    pluginManager.addEventListener(Extensions.RecorderPluginManager.Events.PLUGIN_ADDED, this.#handlePlugin);
    pluginManager.addEventListener(Extensions.RecorderPluginManager.Events.PLUGIN_REMOVED, this.#handlePlugin);
    pluginManager.addEventListener(Extensions.RecorderPluginManager.Events.VIEW_REGISTERED, this.#handleView);
    for (const descriptor of pluginManager.views()) {
      this.#handleView({ data: descriptor });
    }
  }
  detach() {
    const pluginManager = Extensions.RecorderPluginManager.RecorderPluginManager.instance();
    pluginManager.removeEventListener(Extensions.RecorderPluginManager.Events.PLUGIN_ADDED, this.#handlePlugin);
    pluginManager.removeEventListener(Extensions.RecorderPluginManager.Events.PLUGIN_REMOVED, this.#handlePlugin);
    pluginManager.removeEventListener(Extensions.RecorderPluginManager.Events.VIEW_REGISTERED, this.#handleView);
    this.#views.clear();
  }
  extensions() {
    return Extensions.RecorderPluginManager.RecorderPluginManager.instance().plugins();
  }
  getView(descriptorId) {
    const view = this.#views.get(descriptorId);
    if (!view) {
      throw new Error("View not found");
    }
    return view;
  }
  #handlePlugin = () => {
    this.dispatchEventToListeners("extensionsUpdated" /* EXTENSIONS_UPDATED */, this.extensions());
  };
  #handleView = (event) => {
    const descriptor = event.data;
    if (!this.#views.has(descriptor.id)) {
      this.#views.set(descriptor.id, new PanelCommon.ExtensionIframe.ExtensionIframe(descriptor));
    }
  };
};
var Events = /* @__PURE__ */ ((Events2) => {
  Events2["EXTENSIONS_UPDATED"] = "extensionsUpdated";
  return Events2;
})(Events || {});
export {
  ExtensionManager_exports as ExtensionManager
};
//# sourceMappingURL=extensions.js.map
