// Copyright 2019 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as SDK from '../../core/sdk/sdk.js';
export class WebAudioModel extends SDK.SDKModel.SDKModel {
    #enabled;
    #suspended;
    #agent;
    constructor(target) {
        super(target);
        this.#enabled = false;
        this.#suspended = target.suspended();
        this.#agent = target.webAudioAgent();
        target.registerWebAudioDispatcher(this);
        // TODO(crbug.com/963510): Some OfflineAudioContexts are not uninitialized
        // properly because LifeCycleObserver::ContextDestroyed() is not fired for
        // unknown reasons. This creates inconsistency in AudioGraphTracer
        // and AudioContextSelector in DevTools.
        //
        // To resolve this inconsistency, we flush the leftover from the previous
        // frame when the current page is loaded. This call can be omitted when the
        // bug is fixed.
        SDK.TargetManager.TargetManager.instance().addModelListener(SDK.ResourceTreeModel.ResourceTreeModel, SDK.ResourceTreeModel.Events.FrameNavigated, this.#flushContexts, this);
    }
    #flushContexts() {
        this.dispatchEventToListeners("ModelReset" /* Events.MODEL_RESET */);
    }
    async suspendModel() {
        this.#suspended = true;
        this.dispatchEventToListeners("ModelSuspend" /* Events.MODEL_SUSPEND */);
        await this.#agent.invoke_disable();
        this.#flushContexts();
    }
    async resumeModel() {
        if (this.#enabled) {
            await this.#agent.invoke_enable();
        }
        this.#suspended = false;
    }
    ensureEnabled() {
        if (this.#enabled) {
            return;
        }
        this.#enabled = true;
        if (!this.#suspended) {
            void this.#agent.invoke_enable();
        }
    }
    contextCreated({ context }) {
        this.dispatchEventToListeners("ContextCreated" /* Events.CONTEXT_CREATED */, context);
    }
    contextWillBeDestroyed({ contextId }) {
        this.dispatchEventToListeners("ContextDestroyed" /* Events.CONTEXT_DESTROYED */, contextId);
    }
    contextChanged({ context }) {
        this.dispatchEventToListeners("ContextChanged" /* Events.CONTEXT_CHANGED */, context);
    }
    audioListenerCreated({ listener }) {
        this.dispatchEventToListeners("AudioListenerCreated" /* Events.AUDIO_LISTENER_CREATED */, listener);
    }
    audioListenerWillBeDestroyed({ listenerId, contextId }) {
        this.dispatchEventToListeners("AudioListenerWillBeDestroyed" /* Events.AUDIO_LISTENER_WILL_BE_DESTROYED */, { listenerId, contextId });
    }
    audioNodeCreated({ node }) {
        this.dispatchEventToListeners("AudioNodeCreated" /* Events.AUDIO_NODE_CREATED */, node);
    }
    audioNodeWillBeDestroyed({ contextId, nodeId }) {
        this.dispatchEventToListeners("AudioNodeWillBeDestroyed" /* Events.AUDIO_NODE_WILL_BE_DESTROYED */, { contextId, nodeId });
    }
    audioParamCreated({ param }) {
        this.dispatchEventToListeners("AudioParamCreated" /* Events.AUDIO_PARAM_CREATED */, param);
    }
    audioParamWillBeDestroyed({ contextId, nodeId, paramId }) {
        this.dispatchEventToListeners("AudioParamWillBeDestroyed" /* Events.AUDIO_PARAM_WILL_BE_DESTROYED */, { contextId, nodeId, paramId });
    }
    nodesConnected({ contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }) {
        this.dispatchEventToListeners("NodesConnected" /* Events.NODES_CONNECTED */, { contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex });
    }
    nodesDisconnected({ contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }) {
        this.dispatchEventToListeners("NodesDisconnected" /* Events.NODES_DISCONNECTED */, { contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex });
    }
    nodeParamConnected({ contextId, sourceId, destinationId, sourceOutputIndex }) {
        this.dispatchEventToListeners("NodeParamConnected" /* Events.NODE_PARAM_CONNECTED */, { contextId, sourceId, destinationId, sourceOutputIndex });
    }
    nodeParamDisconnected({ contextId, sourceId, destinationId, sourceOutputIndex }) {
        this.dispatchEventToListeners("NodeParamDisconnected" /* Events.NODE_PARAM_DISCONNECTED */, { contextId, sourceId, destinationId, sourceOutputIndex });
    }
    async requestRealtimeData(contextId) {
        if (this.#suspended) {
            return null;
        }
        const realtimeResponse = await this.#agent.invoke_getRealtimeData({ contextId });
        return this.#suspended ? null : realtimeResponse.realtimeData;
    }
}
SDK.SDKModel.SDKModel.register(WebAudioModel, { capabilities: 2 /* SDK.Target.Capability.DOM */, autostart: false });
export var Events;
(function (Events) {
    Events["CONTEXT_CREATED"] = "ContextCreated";
    Events["CONTEXT_DESTROYED"] = "ContextDestroyed";
    Events["CONTEXT_CHANGED"] = "ContextChanged";
    Events["MODEL_RESET"] = "ModelReset";
    Events["MODEL_SUSPEND"] = "ModelSuspend";
    Events["AUDIO_LISTENER_CREATED"] = "AudioListenerCreated";
    Events["AUDIO_LISTENER_WILL_BE_DESTROYED"] = "AudioListenerWillBeDestroyed";
    Events["AUDIO_NODE_CREATED"] = "AudioNodeCreated";
    Events["AUDIO_NODE_WILL_BE_DESTROYED"] = "AudioNodeWillBeDestroyed";
    Events["AUDIO_PARAM_CREATED"] = "AudioParamCreated";
    Events["AUDIO_PARAM_WILL_BE_DESTROYED"] = "AudioParamWillBeDestroyed";
    Events["NODES_CONNECTED"] = "NodesConnected";
    Events["NODES_DISCONNECTED"] = "NodesDisconnected";
    Events["NODE_PARAM_CONNECTED"] = "NodeParamConnected";
    Events["NODE_PARAM_DISCONNECTED"] = "NodeParamDisconnected";
})(Events || (Events = {}));
//# sourceMappingURL=WebAudioModel.js.map