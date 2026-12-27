var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/panels/profiler/BottomUpProfileDataGrid.ts
var BottomUpProfileDataGrid_exports = {};
__export(BottomUpProfileDataGrid_exports, {
  BottomUpProfileDataGridTree: () => BottomUpProfileDataGridTree,
  BottomUpProfileEntry: () => BottomUpProfileEntry
});
import * as Platform2 from "../../core/platform/platform.js";

// ../../front_end/panels/profiler/ProfileDataGrid.ts
var ProfileDataGrid_exports = {};
__export(ProfileDataGrid_exports, {
  ProfileDataGridTree: () => ProfileDataGridTree,
  ProfileEntry: () => ProfileEntry
});
import * as Platform from "../../core/platform/platform.js";
import * as UI from "../../ui/legacy/legacy.js";
var ProfileEntry = class _ProfileEntry {
  searchMatchedSelfColumn;
  searchMatchedTotalColumn;
  searchMatchedFunctionColumn;
  profileNode;
  tree;
  childrenByCallUID;
  callUID;
  self;
  total;
  functionName;
  deoptReason;
  url;
  populated;
  savedSelf;
  savedTotal;
  savedChildren;
  children = [];
  parent = null;
  expanded = false;
  #hasChildrenInternal;
  #savedPosition = null;
  constructor(profileNode, owningTree, hasChildren) {
    this.searchMatchedSelfColumn = false;
    this.searchMatchedTotalColumn = false;
    this.searchMatchedFunctionColumn = false;
    this.profileNode = profileNode;
    this.tree = owningTree;
    this.childrenByCallUID = /* @__PURE__ */ new Map();
    this.callUID = profileNode.callUID;
    this.self = profileNode.self;
    this.total = profileNode.total;
    this.functionName = UI.UIUtils.beautifyFunctionName(profileNode.functionName);
    this.deoptReason = profileNode.deoptReason || "";
    this.url = profileNode.url;
    this.populated = false;
    this.#hasChildrenInternal = hasChildren;
  }
  static merge(container, child, shouldAbsorb) {
    container.self += child.self;
    if (!shouldAbsorb) {
      container.total += child.total;
    }
    let children = container.children.slice();
    container.removeChildren();
    let count = children.length;
    for (let index = 0; index < count; ++index) {
      if (!shouldAbsorb || children[index] !== child) {
        container.appendChild(children[index]);
      }
    }
    children = child.children.slice();
    count = children.length;
    for (let index = 0; index < count; ++index) {
      const orphanedChild = children[index];
      const existingChild = container.childrenByCallUID.get(orphanedChild.callUID);
      if (existingChild) {
        existingChild.merge(orphanedChild, false);
      } else {
        container.appendChild(orphanedChild);
      }
    }
  }
  static populate(container) {
    if (container.populated) {
      return;
    }
    container.populated = true;
    container.populateChildren();
  }
  hasChildren() {
    return this.#hasChildrenInternal || this.children.length > 0;
  }
  setHasChildren(hasChildren) {
    this.#hasChildrenInternal = hasChildren;
  }
  appendChild(child) {
    this.insertChild(child, this.children.length);
  }
  insertChild(child, index) {
    const oldIndex = child.parent?.children.indexOf(child) ?? -1;
    if (child.parent === this && oldIndex !== -1 && oldIndex < index) {
      index--;
    }
    if (child.parent) {
      child.parent.removeChild(child);
    }
    this.children.splice(index, 0, child);
    child.parent = this;
    this.childrenByCallUID.set(child.callUID, child);
  }
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
      child.parent = null;
      this.childrenByCallUID.delete(child.callUID);
    }
  }
  removeChildren() {
    for (const child of this.children) {
      child.parent = null;
    }
    this.children = [];
    this.childrenByCallUID.clear();
  }
  findChild(node) {
    if (!node) {
      return null;
    }
    return this.childrenByCallUID.get(node.callUID) || null;
  }
  get selfPercent() {
    return this.self / this.tree.total * 100;
  }
  get totalPercent() {
    return this.total / this.tree.total * 100;
  }
  populate() {
    _ProfileEntry.populate(this);
  }
  populateChildren() {
  }
  save() {
    if (this.savedChildren) {
      return;
    }
    this.savedSelf = this.self;
    this.savedTotal = this.total;
    this.savedChildren = this.children.slice();
  }
  restore() {
    if (!this.savedChildren) {
      return;
    }
    if (this.savedSelf && this.savedTotal) {
      this.self = this.savedSelf;
      this.total = this.savedTotal;
    }
    this.removeChildren();
    const children = this.savedChildren;
    const count = children.length;
    for (let index = 0; index < count; ++index) {
      children[index].restore();
      this.appendChild(children[index]);
    }
  }
  merge(child, shouldAbsorb) {
    _ProfileEntry.merge(this, child, shouldAbsorb);
  }
  savePosition() {
    if (this.#savedPosition) {
      return;
    }
    if (!this.parent) {
      throw new Error("savePosition: Node must have a parent.");
    }
    this.#savedPosition = { parent: this.parent, index: this.parent.children.indexOf(this) };
  }
  restorePosition() {
    if (!this.#savedPosition) {
      return;
    }
    if (this.parent !== this.#savedPosition.parent) {
      this.#savedPosition.parent.insertChild(this, this.#savedPosition.index);
    }
    this.#savedPosition = null;
  }
};
var ProfileDataGridTree = class {
  tree;
  self;
  children;
  formatter;
  searchableView;
  total;
  childrenByCallUID;
  deepSearch;
  populated;
  searchResults;
  savedTotal;
  savedChildren;
  searchResultIndex = -1;
  constructor(formatter, searchableView, total) {
    this.tree = this;
    this.self = 0;
    this.children = [];
    this.formatter = formatter;
    this.searchableView = searchableView;
    this.total = total;
    this.childrenByCallUID = /* @__PURE__ */ new Map();
    this.deepSearch = true;
    this.populated = false;
  }
  get expanded() {
    return true;
  }
  appendChild(child) {
    this.insertChild(child, this.children.length);
  }
  focus(_profileDataGridNode) {
  }
  exclude(_profileDataGridNode) {
  }
  insertChild(child, index) {
    const oldIndex = child.parent?.children.indexOf(child) ?? -1;
    if (child.parent === this && oldIndex !== -1 && oldIndex < index) {
      index--;
    }
    if (child.parent) {
      child.parent.removeChild(child);
    }
    this.children.splice(index, 0, child);
    child.parent = this;
    this.childrenByCallUID.set(child.callUID, child);
  }
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
      child.parent = null;
      this.childrenByCallUID.delete(child.callUID);
    }
  }
  removeChildren() {
    for (const child of this.children) {
      child.parent = null;
    }
    this.children = [];
    this.childrenByCallUID.clear();
  }
  populateChildren() {
  }
  findChild(node) {
    if (!node) {
      return null;
    }
    return this.childrenByCallUID.get(node.callUID) || null;
  }
  save() {
    if (this.savedChildren) {
      return;
    }
    this.savedTotal = this.total;
    this.savedChildren = this.children.slice();
  }
  restore() {
    if (!this.savedChildren) {
      return;
    }
    this.removeChildren();
    if (this.savedTotal) {
      this.total = this.savedTotal;
    }
    const children = this.savedChildren;
    const count = children.length;
    for (let index = 0; index < count; ++index) {
      children[index].restore();
      this.appendChild(children[index]);
    }
    this.savedChildren = null;
  }
  matchFunction(searchConfig) {
    const query = searchConfig.query.trim();
    if (!query.length) {
      return null;
    }
    const greaterThan = query.startsWith(">");
    const lessThan = query.startsWith("<");
    let equalTo = query.startsWith("=") || (greaterThan || lessThan) && query.indexOf("=") === 1;
    const percentUnits = query.endsWith("%");
    const millisecondsUnits = query.length > 2 && query.endsWith("ms");
    const secondsUnits = !millisecondsUnits && query.endsWith("s");
    let queryNumber = parseFloat(query);
    if (greaterThan || lessThan || equalTo) {
      if (equalTo && (greaterThan || lessThan)) {
        queryNumber = parseFloat(query.substring(2));
      } else {
        queryNumber = parseFloat(query.substring(1));
      }
    }
    const queryNumberMilliseconds = secondsUnits ? queryNumber * 1e3 : queryNumber;
    if (!isNaN(queryNumber) && !(greaterThan || lessThan)) {
      equalTo = true;
    }
    const matcher = Platform.StringUtilities.createPlainTextSearchRegex(query, "i");
    function matchesQuery(profileDataGridNode) {
      profileDataGridNode.searchMatchedSelfColumn = false;
      profileDataGridNode.searchMatchedTotalColumn = false;
      profileDataGridNode.searchMatchedFunctionColumn = false;
      if (percentUnits) {
        if (lessThan) {
          if (profileDataGridNode.selfPercent < queryNumber) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.totalPercent < queryNumber) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        } else if (greaterThan) {
          if (profileDataGridNode.selfPercent > queryNumber) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.totalPercent > queryNumber) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        }
        if (equalTo) {
          if (profileDataGridNode.selfPercent === queryNumber) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.totalPercent === queryNumber) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        }
      } else if (millisecondsUnits || secondsUnits) {
        if (lessThan) {
          if (profileDataGridNode.self < queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.total < queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        } else if (greaterThan) {
          if (profileDataGridNode.self > queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.total > queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        }
        if (equalTo) {
          if (profileDataGridNode.self === queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedSelfColumn = true;
          }
          if (profileDataGridNode.total === queryNumberMilliseconds) {
            profileDataGridNode.searchMatchedTotalColumn = true;
          }
        }
      }
      if (profileDataGridNode.functionName.match(matcher) || profileDataGridNode.url && profileDataGridNode.url.match(matcher)) {
        profileDataGridNode.searchMatchedFunctionColumn = true;
      }
      if (profileDataGridNode.searchMatchedSelfColumn || profileDataGridNode.searchMatchedTotalColumn || profileDataGridNode.searchMatchedFunctionColumn) {
        return true;
      }
      return false;
    }
    return matchesQuery;
  }
  performSearch(searchConfig, _shouldJump, jumpBackwards) {
    this.onSearchCanceled();
    const matchesQuery = this.matchFunction(searchConfig);
    if (!matchesQuery) {
      return;
    }
    this.searchResults = [];
    const deepSearch = this.deepSearch;
    const walk = (node) => {
      if (matchesQuery(node)) {
        this.searchResults.push({ profileNode: node });
      }
      if (deepSearch || node.expanded) {
        for (const child of node.children) {
          walk(child);
        }
      }
    };
    for (const child of this.children) {
      walk(child);
    }
    this.searchResultIndex = jumpBackwards ? 0 : this.searchResults.length - 1;
    this.searchableView.updateSearchMatchesCount(this.searchResults.length);
    this.searchableView.updateCurrentMatchIndex(this.searchResultIndex);
  }
  onSearchCanceled() {
    if (this.searchResults) {
      for (let i = 0; i < this.searchResults.length; ++i) {
        const profileNode = this.searchResults[i].profileNode;
        profileNode.searchMatchedSelfColumn = false;
        profileNode.searchMatchedTotalColumn = false;
        profileNode.searchMatchedFunctionColumn = false;
      }
    }
    this.searchResults = [];
    this.searchResultIndex = -1;
  }
  jumpToNextSearchResult() {
    if (!this.searchResults?.length) {
      return;
    }
    this.searchResultIndex = (this.searchResultIndex + 1) % this.searchResults.length;
    this.jumpToSearchResult(this.searchResultIndex);
  }
  jumpToPreviousSearchResult() {
    if (!this.searchResults?.length) {
      return;
    }
    this.searchResultIndex = (this.searchResultIndex - 1 + this.searchResults.length) % this.searchResults.length;
    this.jumpToSearchResult(this.searchResultIndex);
  }
  supportsCaseSensitiveSearch() {
    return true;
  }
  supportsWholeWordSearch() {
    return false;
  }
  supportsRegexSearch() {
    return false;
  }
  jumpToSearchResult(index) {
    const searchResult = this.searchResults[index];
    if (!searchResult) {
      return;
    }
    this.searchableView.updateCurrentMatchIndex(index);
  }
};

// ../../front_end/panels/profiler/BottomUpProfileDataGrid.ts
var BottomUpProfileEntry = class _BottomUpProfileEntry extends ProfileEntry {
  remainingNodeInfos;
  constructor(profileNode, owningTree) {
    super(profileNode, owningTree, profileNode.parent !== null && Boolean(profileNode.parent.parent));
    this.remainingNodeInfos = [];
  }
  static sharedPopulate(container) {
    if (container.remainingNodeInfos === void 0) {
      return;
    }
    const remainingNodeInfos = container.remainingNodeInfos;
    const count = remainingNodeInfos.length;
    for (let index = 0; index < count; ++index) {
      const nodeInfo = remainingNodeInfos[index];
      const ancestor = nodeInfo.ancestor;
      const focusNode = nodeInfo.focusNode;
      let child = container.findChild(ancestor);
      if (child) {
        const totalAccountedFor = nodeInfo.totalAccountedFor;
        child.self += focusNode.self;
        if (!totalAccountedFor) {
          child.total += focusNode.total;
        }
      } else {
        child = new _BottomUpProfileEntry(ancestor, container.tree);
        if (ancestor !== focusNode) {
          child.self = focusNode.self;
          child.total = focusNode.total;
        }
        container.appendChild(child);
      }
      const parent = ancestor.parent;
      if (parent?.parent) {
        nodeInfo.ancestor = parent;
        if (!child.remainingNodeInfos) {
          child.remainingNodeInfos = [];
        }
        child.remainingNodeInfos.push(nodeInfo);
      }
    }
    delete container.remainingNodeInfos;
  }
  takePropertiesFromProfileEntry(profileEntry) {
    this.save();
    this.self = profileEntry.self;
    this.total = profileEntry.total;
  }
  /**
   * When focusing, we keep just the members of the callstack.
   */
  keepOnlyChild(child) {
    this.save();
    this.removeChildren();
    this.appendChild(child);
  }
  exclude(aCallUID) {
    if (this.remainingNodeInfos) {
      this.populate();
    }
    this.save();
    const children = this.children;
    let index = this.children.length;
    while (index--) {
      children[index].exclude(aCallUID);
    }
    const child = this.childrenByCallUID.get(aCallUID);
    if (child) {
      this.merge(child, true);
    }
  }
  restore() {
    super.restore();
    if (!this.children.length) {
      this.setHasChildren(this.willHaveChildren(this.profileNode));
    }
  }
  merge(child, shouldAbsorb) {
    this.self -= child.self;
    super.merge(child, shouldAbsorb);
  }
  populateChildren() {
    _BottomUpProfileEntry.sharedPopulate(this);
  }
  willHaveChildren(profileNode) {
    return Boolean(profileNode.parent?.parent);
  }
};
var BottomUpProfileDataGridTree = class extends ProfileDataGridTree {
  deepSearch;
  remainingNodeInfos;
  constructor(formatter, searchableView, rootProfileNode, total) {
    super(formatter, searchableView, total);
    this.deepSearch = false;
    let profileNodeUIDs = 0;
    const profileNodeGroups = [[], [rootProfileNode]];
    const visitedProfileNodesForCallUID = /* @__PURE__ */ new Map();
    this.remainingNodeInfos = [];
    for (let profileNodeGroupIndex = 0; profileNodeGroupIndex < profileNodeGroups.length; ++profileNodeGroupIndex) {
      const parentProfileNodes = profileNodeGroups[profileNodeGroupIndex];
      const profileNodes = profileNodeGroups[++profileNodeGroupIndex];
      const count = profileNodes.length;
      const profileNodeUIDValues = /* @__PURE__ */ new WeakMap();
      for (let index = 0; index < count; ++index) {
        const profileNode = profileNodes[index];
        if (!profileNodeUIDValues.get(profileNode)) {
          profileNodeUIDValues.set(profileNode, ++profileNodeUIDs);
        }
        if (profileNode.parent) {
          let visitedNodes = visitedProfileNodesForCallUID.get(profileNode.callUID);
          let totalAccountedFor = false;
          if (!visitedNodes) {
            visitedNodes = /* @__PURE__ */ new Set();
            visitedProfileNodesForCallUID.set(profileNode.callUID, visitedNodes);
          } else {
            const parentCount = parentProfileNodes.length;
            for (let parentIndex = 0; parentIndex < parentCount; ++parentIndex) {
              const parentUID = profileNodeUIDValues.get(parentProfileNodes[parentIndex]);
              if (parentUID && visitedNodes.has(parentUID)) {
                totalAccountedFor = true;
                break;
              }
            }
          }
          const uid = profileNodeUIDValues.get(profileNode);
          if (uid) {
            visitedNodes.add(uid);
          }
          this.remainingNodeInfos.push({ ancestor: profileNode, focusNode: profileNode, totalAccountedFor });
        }
        const children = profileNode.children;
        if (children.length) {
          profileNodeGroups.push(parentProfileNodes.concat([profileNode]));
          profileNodeGroups.push(children);
        }
      }
    }
    ProfileEntry.populate(this);
    return this;
  }
  /**
   * When focusing, we keep the entire callstack up to this ancestor.
   */
  focus(profileDataGridNode) {
    if (!profileDataGridNode) {
      return;
    }
    this.save();
    let currentNode = profileDataGridNode;
    let focusNode = profileDataGridNode;
    while (currentNode instanceof BottomUpProfileEntry && currentNode.parent) {
      currentNode.takePropertiesFromProfileEntry(profileDataGridNode);
      focusNode = currentNode;
      currentNode = currentNode.parent;
      if (currentNode instanceof BottomUpProfileEntry) {
        currentNode.keepOnlyChild(focusNode);
      }
    }
    this.removeChildren();
    this.appendChild(focusNode);
    this.total = profileDataGridNode.total;
  }
  exclude(profileDataGridNode) {
    if (!profileDataGridNode) {
      return;
    }
    this.save();
    const excludedCallUID = profileDataGridNode.callUID;
    const excludedTopLevelChild = this.childrenByCallUID.get(excludedCallUID);
    if (excludedTopLevelChild) {
      Platform2.ArrayUtilities.removeElement(this.children, excludedTopLevelChild);
    }
    const children = this.children;
    const count = children.length;
    for (let index = 0; index < count; ++index) {
      children[index].exclude(excludedCallUID);
    }
  }
  populateChildren() {
    BottomUpProfileEntry.sharedPopulate(this);
  }
};

// ../../front_end/panels/profiler/HeapDetachedElementsView.ts
var HeapDetachedElementsView_exports = {};
__export(HeapDetachedElementsView_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW,
  DetachedElementsProfileHeader: () => DetachedElementsProfileHeader,
  DetachedElementsProfileType: () => DetachedElementsProfileType,
  DetachedElementsProfileView: () => DetachedElementsProfileView
});
import "../../ui/legacy/components/data_grid/data_grid.js";
import * as Common2 from "../../core/common/common.js";
import * as i18n from "../../core/i18n/i18n.js";
import * as SDK from "../../core/sdk/sdk.js";
import * as UI2 from "../../ui/legacy/legacy.js";
import * as Lit from "../../ui/lit/lit.js";
import * as VisualLogging from "../../ui/visual_logging/visual_logging.js";
import * as Elements from "../elements/elements.js";

// gen/front_end/panels/profiler/heapProfiler.css.js
var heapProfiler_css_default = `/*
 * Copyright (C) 2009 Google Inc. All rights reserved.
 * Copyright (C) 2010 Apple Inc. All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are
 * met:
 *
 *     * Redistributions of source code must retain the above copyright
 * notice, this list of conditions and the following disclaimer.
 *     * Redistributions in binary form must reproduce the above
 * copyright notice, this list of conditions and the following disclaimer
 * in the documentation and/or other materials provided with the
 * distribution.
 *     * Neither the name of Google Inc. nor the names of its
 * contributors may be used to endorse or promote products derived from
 * this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
 * "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
 * LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
 * A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
 * OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
 * SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
 * LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
 * DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
 * THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

@keyframes fadeInOut {
  0% {
    transform: rotate(0);
  }

  50% {
    transform: rotate(0.5turn);
  }

  100% {
    transform: rotate(1turn);
  }
}

@scope to (devtools-widget > *) {
  :scope.heap-snapshot-view {
    overflow: hidden;
  }

  :scope .data-grid {
    border: none;
    flex: auto;

    .data-container {
      overflow-x: scroll;
    }

    .corner {
      width: 100%;
    }
  }

  :scope .data-grid tr:empty {
    height: var(--sys-size-8);
    visibility: hidden;
  }

  :scope .data-grid tbody tr:has(td.show-more) {
    height: var(--sys-size-13);
  }

  :scope .data-grid td.show-more {
    white-space: normal;
    gap: var(--sys-size-3);

    devtools-button {
      margin-right: var(--sys-size-6);
      position: relative;
      /* 2px (--sys-size-2) focus outline + 2px (--sys-size-2) outline-offset
       * minus 1px (--sys-size-1) cell padding. */
      margin-block: calc(2 * var(--sys-size-2) - var(--sys-size-1));
    }
  }

  :scope .data-grid td.show-more::before {
    display: none;
  }

  :scope .data-grid span.percent-column {
    width: var(--sys-size-14) !important; /* stylelint-disable-line declaration-no-important */
  }

  :scope .object-value-object,
  .object-value-node {
    display: inline;
    position: static;
  }

  :scope .object-value-string {
    white-space: nowrap;
  }

  :scope td.object-column .objects-count {
    margin-left: var(--sys-size-5);
    font-size: var(--sys-typescale-body5-size);
    color: var(--sys-color-token-subtle);
  }

  :scope tr:not(.selected) .object-value-id {
    color: var(--sys-color-token-subtle);
  }

  :scope.heap-tracking-overview {
    flex: 0 0 var(--sys-size-19);
    height: var(--sys-size-19);
  }

  :scope .retaining-paths-view {
    overflow: hidden;
  }

  :scope .heap-snapshot-view-resizer {
    background-color: var(--sys-color-surface1);
    display: flex;
    align-items: center;
    flex: 0 0 var(--sys-size-10);
  }

  :scope td.object-column > div > span {
    margin-right: var(--sys-size-4);
  }

  :scope .heap-snapshot-view-resizer .title {
    flex: 0 1 auto;
    overflow: hidden;
    white-space: nowrap;
  }

  :scope .heap-snapshot-view-resizer .title > span {
    margin-left: var(--sys-size-3);
    margin-right: var(--sys-size-5);
  }

  :scope .heap-snapshot-view-resizer * {
    pointer-events: none;
  }

  :scope tr:not(.selected) td.object-column span.highlight {
    background-color: inherit;
  }

  :scope td.object-column span.heap-object-source-link {
    float: right;

    & > button.text-button.devtools-link {
      background-color: inherit;
      outline-offset: calc(-1 * var(--sys-size-1));
      padding-inline: var(--sys-size-2) !important; /* stylelint-disable-line declaration-no-important */
    }
  }

  :scope td.object-column span.heap-object-source-link:empty {
    animation: fadeInOut 2s infinite;
  }

  :scope td.object-column span.heap-object-source-link:empty::before {
    content: "\\b7\\b7";
    font-weight: bold;
  }

  :scope td.name-column .profile-node-file {
    max-width: 75%;
  }

  .heap-object-tag {
    height: var(--sys-size-7);
    width: var(--sys-size-7);
  }

  :scope tr:not(.selected) td.object-column span.heap-object-tag,
  :scope tr:not(.selected) td.object-column span.grayed {
    color: var(--sys-color-token-subtle);
  }

  :scope tr:not(.selected) .cycled-ancestor-node,
  :scope tr:not(.selected) .unreachable-ancestor-node {
    opacity: 60%;
  }

  .heap-overview-container {
    overflow: hidden;
    position: absolute;
    top: 0;
    width: 100%;
    height: var(--sys-size-19);
  }

  #heap-recording-overview-grid .resources-dividers-label-bar {
    pointer-events: auto;
  }

  .heap-recording-overview-canvas {
    position: absolute;
    inset: var(--sys-size-9) 0 0;
  }

  :scope.heap-snapshot-statistics-view {
    overflow: auto;
  }

  .heap-snapshot-stats-pie-chart {
    margin: var(--sys-size-6) var(--sys-size-12);
    flex-shrink: 0;
  }

  .heap-allocation-stack .stack-frame {
    display: flex;
    justify-content: space-between;
    border-bottom: var(--sys-size-1) solid var(--sys-color-divider);
    padding: var(--sys-size-2);
  }

  .heap-allocation-stack .stack-frame:focus {
    background-color: var(--sys-color-tonal-container);
    color: var(--sys-color-on-tonal-container);
  }

  .heap-allocation-stack .stack-frame:hover:not(:focus) {
    background-color: var(--sys-color-state-hover-on-subtle);
  }

  .no-heap-allocation-stack {
    padding: var(--sys-size-3);
  }

  @media (forced-colors: active) {
    .cycled-ancestor-node {
      opacity: 100%;
    }

    :scope td.object-column .objects-count,
    :scope tr:not(.selected) td.object-column span.heap-object-tag,
    :scope tr:not(.selected) .object-value-id {
      color: ButtonText;
    }
  }

  :scope.detached-elements-view {
    overflow: auto;
  }
}

/*# sourceURL=${import.meta.resolve("./heapProfiler.css")} */`;

// ../../front_end/panels/profiler/ProfileHeader.ts
var ProfileHeader_exports = {};
__export(ProfileHeader_exports, {
  Events: () => Events,
  ProfileEvents: () => ProfileEvents,
  ProfileHeader: () => ProfileHeader,
  ProfileType: () => ProfileType,
  StatusUpdate: () => StatusUpdate
});
import * as Common from "../../core/common/common.js";
var ProfileHeader = class extends Common.ObjectWrapper.ObjectWrapper {
  #profileType;
  title;
  uid;
  #fromFile = false;
  tempFile = null;
  constructor(profileType, title) {
    super();
    this.#profileType = profileType;
    this.title = title;
    this.uid = profileType.incrementProfileUid();
  }
  setTitle(title) {
    this.title = title;
    this.dispatchEventToListeners("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this);
  }
  profileType() {
    return this.#profileType;
  }
  updateStatus(subtitle, wait) {
    this.dispatchEventToListeners("UpdateStatus" /* UPDATE_STATUS */, new StatusUpdate(subtitle, wait));
  }
  removeTempFile() {
    if (this.tempFile) {
      this.tempFile.remove();
    }
  }
  dispose() {
  }
  canSaveToFile() {
    return false;
  }
  saveToFile() {
    throw new Error("Not implemented.");
  }
  loadFromFile(_file) {
    throw new Error("Not implemented.");
  }
  fromFile() {
    return this.#fromFile;
  }
  setFromFile() {
    this.#fromFile = true;
  }
  setProfile(_profile) {
  }
};
var StatusUpdate = class {
  subtitle;
  wait;
  constructor(subtitle, wait) {
    this.subtitle = subtitle;
    this.wait = wait;
  }
};
var Events = /* @__PURE__ */ ((Events4) => {
  Events4["UPDATE_STATUS"] = "UpdateStatus";
  Events4["PROFILE_TITLE_CHANGED"] = "ProfileTitleChanged";
  return Events4;
})(Events || {});
var ProfileType = class extends Common.ObjectWrapper.ObjectWrapper {
  #id;
  #name;
  profiles = [];
  #profileBeingRecorded = null;
  #nextProfileUid = 1;
  constructor(id, name) {
    super();
    this.#id = id;
    this.#name = name;
    if (!window.opener) {
      window.addEventListener("pagehide", this.clearTempStorage.bind(this), false);
    }
  }
  typeName() {
    return "";
  }
  nextProfileUid() {
    return this.#nextProfileUid;
  }
  incrementProfileUid() {
    return this.#nextProfileUid++;
  }
  hasTemporaryView() {
    return false;
  }
  fileExtension() {
    return null;
  }
  get buttonTooltip() {
    return "";
  }
  get id() {
    return this.#id;
  }
  get treeItemTitle() {
    return this.#name;
  }
  get name() {
    return this.#name;
  }
  buttonClicked() {
    return false;
  }
  get description() {
    return "";
  }
  isInstantProfile() {
    return false;
  }
  isEnabled() {
    return true;
  }
  getProfiles() {
    return this.profiles.filter((profile) => this.#profileBeingRecorded !== profile);
  }
  customContent() {
    return null;
  }
  setCustomContentEnabled(_enable) {
  }
  loadFromFile(file) {
    let name = file.name;
    const fileExtension = this.fileExtension();
    if (fileExtension && name.endsWith(fileExtension)) {
      name = name.substr(0, name.length - fileExtension.length);
    }
    const profile = this.createProfileLoadedFromFile(name);
    profile.setFromFile();
    this.setProfileBeingRecorded(profile);
    this.addProfile(profile);
    return profile.loadFromFile(file);
  }
  createProfileLoadedFromFile(_title) {
    throw new Error("Not implemented");
  }
  addProfile(profile) {
    this.profiles.push(profile);
    this.dispatchEventToListeners("add-profile-header" /* ADD_PROFILE_HEADER */, profile);
  }
  removeProfile(profile) {
    const index = this.profiles.indexOf(profile);
    if (index === -1) {
      return;
    }
    this.profiles.splice(index, 1);
    this.disposeProfile(profile);
  }
  clearTempStorage() {
    for (let i = 0; i < this.profiles.length; ++i) {
      this.profiles[i].removeTempFile();
    }
  }
  profileBeingRecorded() {
    return this.#profileBeingRecorded;
  }
  setProfileBeingRecorded(profile) {
    this.#profileBeingRecorded = profile;
  }
  profileBeingRecordedRemoved() {
  }
  reset() {
    for (const profile of this.profiles.slice()) {
      this.disposeProfile(profile);
    }
    this.profiles = [];
    this.#nextProfileUid = 1;
  }
  disposeProfile(profile) {
    this.dispatchEventToListeners("remove-profile-header" /* REMOVE_PROFILE_HEADER */, profile);
    profile.dispose();
    if (this.#profileBeingRecorded === profile) {
      this.profileBeingRecordedRemoved();
      this.setProfileBeingRecorded(null);
    }
  }
};
var ProfileEvents = /* @__PURE__ */ ((ProfileEvents2) => {
  ProfileEvents2["ADD_PROFILE_HEADER"] = "add-profile-header";
  ProfileEvents2["PROFILE_COMPLETE"] = "profile-complete";
  ProfileEvents2["REMOVE_PROFILE_HEADER"] = "remove-profile-header";
  ProfileEvents2["VIEW_UPDATED"] = "view-updated";
  return ProfileEvents2;
})(ProfileEvents || {});

// ../../front_end/panels/profiler/HeapDetachedElementsView.ts
var { html, render } = Lit;
var { widget } = UI2.Widget;
var UIStrings = {
  /**
   * @description Button text to get the detached elements retained by JavaScript.
   */
  startDetachedElements: "Get detached elements",
  /**
   * @description The title for the collection of profiles that are gathered from various snapshots of the heap, using a sampling (e.g. every 1/100) technique.
   */
  detachedElementsTitle: "Detached elements",
  /**
   * @description Description for the detached elements profiling option in the Memory panel.
   */
  detachedElementsDescription: "Detached elements show objects retained by a JS reference",
  /**
   * @description Name of a profile.
   * @example {2} PH1
   */
  detachedElementProfile: "Detached elements {PH1}",
  /**
   * @description Column header in detached elements table displaying detached DOM nodes.
   */
  detachedNodes: "Detached nodes",
  /**
   * @description Column header in detached elements table displaying the number of detached DOM nodes.
   */
  nodeSize: "Node count",
  /**
   * @description Label for the detached elements table.
   */
  detachedElementsList: "Detached elements list"
};
var str_ = i18n.i18n.registerUIStrings("panels/profiler/HeapDetachedElementsView.ts", UIStrings);
var i18nString = i18n.i18n.getLocalizedString.bind(void 0, str_);
var DEFAULT_VIEW = (input, _output, target) => {
  render(html`
    <style>${heapProfiler_css_default}</style>
    <devtools-data-grid striped class="flex-auto" name=${i18nString(UIStrings.detachedElementsList)}>
      <table>
        <tr>
          <th id="detached-node">${i18nString(UIStrings.detachedNodes)}</th>
          <th id="detached-node-count">${i18nString(UIStrings.nodeSize)}</th>
        </tr>
        ${input.parsedElements.map((parsed) => html`
          <tr jslog=${VisualLogging.tableRow("detached-element")}>
            <td>
              <devtools-widget
                ${widget(Elements.DOMTreeWidget.DOMTreeWidget, {
    omitRootDOMNode: false,
    selectEnabled: true,
    hideGutter: true,
    rootDOMNode: parsed.node,
    showSelectionOnKeyboardFocus: true,
    deindentSingleNode: true
  })}
              ></devtools-widget>
            </td>
            <td>${parsed.nodeCount}</td>
          </tr>
        `)}
      </table>
    </devtools-data-grid>
  `, target, { container: { classes: ["detached-elements-view"] } });
};
function calculateDetachedNodeCount(treeNode) {
  if (!treeNode) {
    return 0;
  }
  let count = 1;
  const queue = [];
  let node;
  queue.push(treeNode);
  while (queue.length > 0) {
    node = queue.shift();
    if (!node) {
      break;
    }
    if (node.childNodeCount) {
      count += node.childNodeCount;
    }
    if (node.children) {
      for (const child of node.children) {
        queue.push(child);
      }
    }
  }
  return count;
}
var DetachedElementsProfileView = class extends UI2.View.SimpleView {
  #view;
  #parsedElements = [];
  profile;
  parentDataDisplayDelegate;
  constructor(dataDisplayDelegate, profile, view = DEFAULT_VIEW) {
    super({
      title: i18nString(UIStrings.detachedElementsTitle),
      viewId: "detached-elements"
    });
    this.#view = view;
    this.profile = profile;
    this.parentDataDisplayDelegate = dataDisplayDelegate;
    this.populateElementsGrid(profile.detachedElements);
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  performUpdate() {
    this.#view({ parsedElements: this.#parsedElements }, void 0, this.contentElement);
  }
  showProfile(profile) {
    return this.parentDataDisplayDelegate.showProfile(profile);
  }
  showObject(objectId, perspectiveName) {
    this.parentDataDisplayDelegate.showObject(objectId, perspectiveName);
  }
  async linkifyObject() {
    return null;
  }
  populateElementsGrid(detachedElements) {
    const domModel = this.profile.heapProfilerModel()?.target().model(SDK.DOMModel.DOMModel);
    if (!detachedElements || !domModel) {
      return;
    }
    this.#parsedElements = detachedElements.map((elementInfo) => {
      const retainedNodeIds = new Set(elementInfo.retainedNodeIds ?? []);
      const node = SDK.DOMModel.DOMNode.create(domModel, null, false, elementInfo.treeNode, retainedNodeIds);
      node.detached = true;
      return { elementInfo, node, nodeCount: calculateDetachedNodeCount(elementInfo.treeNode) };
    });
    this.requestUpdate();
  }
};
var DetachedElementsProfileTypeBase = Common2.ObjectWrapper.eventMixin(
  ProfileType
);
var DetachedElementsProfileType = class extends DetachedElementsProfileTypeBase {
  constructor(typeId, description) {
    super(
      typeId || i18nString(UIStrings.detachedElementsTitle),
      description || i18nString(UIStrings.detachedElementsTitle)
    );
  }
  profileBeingRecorded() {
    return super.profileBeingRecorded();
  }
  get buttonTooltip() {
    return i18nString(UIStrings.startDetachedElements);
  }
  buttonClicked() {
    void this.getDetachedElements();
    return false;
  }
  async getDetachedElements() {
    if (this.profileBeingRecorded()) {
      return;
    }
    const heapProfilerModel = UI2.Context.Context.instance().flavor(SDK.HeapProfilerModel.HeapProfilerModel);
    const target = heapProfilerModel?.target();
    const domModel = target?.model(SDK.DOMModel.DOMModel);
    if (!heapProfilerModel || !target || !domModel) {
      return;
    }
    const data = await domModel.getDetachedDOMNodes();
    const profile = new DetachedElementsProfileHeader(heapProfilerModel, this, data);
    this.addProfile(profile);
    this.dispatchEventToListeners("profile-complete" /* PROFILE_COMPLETE */, profile);
  }
  get treeItemTitle() {
    return i18nString(UIStrings.detachedElementsTitle);
  }
  get description() {
    return i18nString(UIStrings.detachedElementsDescription);
  }
  isInstantProfile() {
    return true;
  }
  // eslint-disable-next-line @typescript-eslint/naming-convention
  static TypeId = "DetachedElements";
};
((DetachedElementsProfileType2) => {
  let Events4;
  ((Events5) => {
    Events5["RECORDING_STOPPED"] = "RecordingStopped";
    Events5["STATS_UPDATE"] = "StatsUpdate";
    Events5["DETACHED_ELEMENTS_OBTAINED"] = "DetachedElementsObtained";
  })(Events4 = DetachedElementsProfileType2.Events || (DetachedElementsProfileType2.Events = {}));
})(DetachedElementsProfileType || (DetachedElementsProfileType = {}));
var DetachedElementsProfileHeader = class extends ProfileHeader {
  #heapProfilerModel;
  detachedElements;
  constructor(heapProfilerModel, type, detachedElements, title) {
    super(
      type,
      title || i18nString(UIStrings.detachedElementProfile, { PH1: type.nextProfileUid() })
    );
    this.detachedElements = detachedElements;
    this.#heapProfilerModel = heapProfilerModel;
  }
  heapProfilerModel() {
    return this.#heapProfilerModel;
  }
  profileType() {
    return super.profileType();
  }
};

// ../../front_end/panels/profiler/HeapProfilerPanel.ts
var HeapProfilerPanel_exports = {};
__export(HeapProfilerPanel_exports, {
  HeapProfilerPanel: () => HeapProfilerPanel
});
import * as i18n25 from "../../core/i18n/i18n.js";
import * as UI13 from "../../ui/legacy/legacy.js";

// ../../front_end/panels/profiler/ProfilesPanel.ts
var ProfilesPanel_exports = {};
__export(ProfilesPanel_exports, {
  ActionDelegate: () => ActionDelegate,
  DEFAULT_VIEW: () => DEFAULT_VIEW10,
  ProfileTypeSidebarSection: () => ProfileTypeSidebarSection,
  ProfilesPanel: () => ProfilesPanel
});
import "../../ui/legacy/legacy.js";
import "../../ui/kit/kit.js";
import * as Common12 from "../../core/common/common.js";
import * as i18n23 from "../../core/i18n/i18n.js";
import * as SDK6 from "../../core/sdk/sdk.js";
import * as Buttons4 from "../../ui/components/buttons/buttons.js";
import * as Geometry from "../../ui/geometry/geometry.js";
import * as UI12 from "../../ui/legacy/legacy.js";
import { Directive, Directives as Directives6, html as html10, noChange, nothing as nothing7, render as render10 } from "../../ui/lit/lit.js";
import * as VisualLogging8 from "../../ui/visual_logging/visual_logging.js";

// ../../front_end/panels/profiler/HeapProfileView.ts
var HeapProfileView_exports = {};
__export(HeapProfileView_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW4,
  HeapFlameChartDataProvider: () => HeapFlameChartDataProvider,
  HeapProfileView: () => HeapProfileView,
  NodeFormatter: () => NodeFormatter,
  SamplingHeapProfileHeader: () => SamplingHeapProfileHeader,
  SamplingHeapProfileModel: () => SamplingHeapProfileModel,
  SamplingHeapProfileNode: () => SamplingHeapProfileNode,
  SamplingHeapProfileType: () => SamplingHeapProfileType,
  SamplingHeapProfileTypeBase: () => SamplingHeapProfileTypeBase,
  ViewTypes: () => ViewTypes,
  maxLinkLength: () => maxLinkLength,
  nodeFormatter: () => nodeFormatter
});
import "../../ui/components/icon_button/icon_button.js";
import "../../ui/legacy/components/data_grid/data_grid.js";
import * as Common6 from "../../core/common/common.js";
import * as Host from "../../core/host/host.js";
import * as i18n7 from "../../core/i18n/i18n.js";
import * as Platform6 from "../../core/platform/platform.js";
import * as SDK2 from "../../core/sdk/sdk.js";
import * as Bindings2 from "../../models/bindings/bindings.js";
import * as CPUProfile from "../../models/cpu_profile/cpu_profile.js";
import * as Buttons from "../../ui/components/buttons/buttons.js";
import * as PerfUI3 from "../../ui/legacy/components/perf_ui/perf_ui.js";
import * as SettingsUI from "../../ui/legacy/components/settings_ui/settings_ui.js";
import * as Components from "../../ui/legacy/components/utils/utils.js";
import * as UI5 from "../../ui/legacy/legacy.js";
import { Directives as Directives3, html as html4, nothing, render as render4 } from "../../ui/lit/lit.js";
import * as VisualLogging3 from "../../ui/visual_logging/visual_logging.js";

// ../../front_end/panels/profiler/HeapTimelineOverview.ts
var HeapTimelineOverview_exports = {};
__export(HeapTimelineOverview_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW2,
  Events: () => Events2,
  HeapTimelineOverview: () => HeapTimelineOverview,
  OverviewCalculator: () => OverviewCalculator,
  Samples: () => Samples,
  SmoothScale: () => SmoothScale
});
import * as Common3 from "../../core/common/common.js";
import * as i18n3 from "../../core/i18n/i18n.js";
import * as Platform3 from "../../core/platform/platform.js";
import * as PerfUI from "../../ui/legacy/components/perf_ui/perf_ui.js";
import * as UI3 from "../../ui/legacy/legacy.js";
import * as ThemeSupport from "../../ui/legacy/theme_support/theme_support.js";
import { Directives, html as html2, render as render2 } from "../../ui/lit/lit.js";
import * as VisualLogging2 from "../../ui/visual_logging/visual_logging.js";
var { ref } = Directives;
var DEFAULT_VIEW2 = (input, output, target) => {
  if (!output.overviewGrid) {
    const overviewGrid = new PerfUI.OverviewGrid.OverviewGrid("heap-recording", input.overviewCalculator);
    overviewGrid.element.classList.add("fill");
    overviewGrid.addEventListener(PerfUI.OverviewGrid.Events.WINDOW_CHANGED, input.onWindowChanged);
    output.overviewGrid = overviewGrid;
  }
  render2(html2`
    <style>${heapProfiler_css_default}</style>
    <div class="heap-overview-container" ${ref((el) => {
    output.overviewContainer = el instanceof HTMLElement ? el : void 0;
  })}>
      <canvas class="heap-recording-overview-canvas" ${ref((el) => {
    output.overviewCanvas = el instanceof HTMLCanvasElement ? el : void 0;
  })}></canvas>
      ${output.overviewGrid.element}
    </div>
  `, target, {
    container: {
      classes: ["heap-tracking-overview"],
      attributes: {
        id: "heap-recording-view",
        jslog: `${VisualLogging2.section("heap-tracking-overview")}`
      }
    }
  });
};
var HeapTimelineOverviewBase = Common3.ObjectWrapper.eventMixin(
  UI3.Widget.VBox
);
var HeapTimelineOverview = class extends HeapTimelineOverviewBase {
  overviewCalculator;
  overviewContainer;
  overviewGrid;
  overviewCanvas;
  windowLeftRatio;
  windowRightRatio;
  yScale;
  xScale;
  profileSamples;
  running;
  updateOverviewCanvas;
  updateGridTimerId;
  updateTimerId;
  windowWidthRatio;
  #view;
  #viewOutput = {};
  #onWindowChangedBound = this.onWindowChanged.bind(this);
  #onThemeChanged = () => this.update();
  #resizeObserver = new ResizeObserver(() => this.scheduleUpdate());
  constructor(element, view = DEFAULT_VIEW2) {
    super(element);
    this.#view = view;
    this.overviewCalculator = new OverviewCalculator();
    this.#render();
    this.windowLeftRatio = 0;
    this.windowRightRatio = 1;
    this.overviewGrid.setWindowRatio(this.windowLeftRatio, this.windowRightRatio);
    this.yScale = new SmoothScale();
    this.xScale = new SmoothScale();
    this.profileSamples = new Samples();
  }
  #render() {
    this.#view(
      {
        overviewCalculator: this.overviewCalculator,
        onWindowChanged: this.#onWindowChangedBound
      },
      this.#viewOutput,
      this.contentElement
    );
    if (this.#viewOutput.overviewContainer) {
      this.overviewContainer = this.#viewOutput.overviewContainer;
    }
    if (this.#viewOutput.overviewCanvas) {
      this.overviewCanvas = this.#viewOutput.overviewCanvas;
    }
    if (this.#viewOutput.overviewGrid) {
      this.overviewGrid = this.#viewOutput.overviewGrid;
    }
  }
  start() {
    this.running = true;
    const drawFrame = () => {
      this.update();
      if (this.running) {
        this.element.window().requestAnimationFrame(drawFrame);
      }
    };
    drawFrame();
  }
  stop() {
    this.running = false;
  }
  get samples() {
    return this.profileSamples;
  }
  set samples(samples) {
    if (this.profileSamples === samples) {
      return;
    }
    this.setSamples(samples);
    this.updateGrid();
  }
  get isRunning() {
    return Boolean(this.running);
  }
  set isRunning(running) {
    if (Boolean(this.running) === running) {
      return;
    }
    if (running) {
      this.start();
    } else {
      this.stop();
    }
  }
  setSamples(samples) {
    this.profileSamples = samples;
    if (!this.running) {
      this.update();
    }
  }
  drawOverviewCanvas(width, height) {
    if (!this.profileSamples) {
      return;
    }
    const profileSamples = this.profileSamples;
    const sizes = profileSamples.sizes;
    const topSizes = profileSamples.max;
    const timestamps = profileSamples.timestamps;
    const startTime = timestamps[0];
    const scaleFactor = this.xScale.nextScale(width / profileSamples.totalTime);
    let maxSize = 0;
    function aggregateAndCall(sizes2, callback) {
      let size = 0;
      let currentX = 0;
      for (let i = 1; i < timestamps.length; ++i) {
        const x = Math.floor((timestamps[i] - startTime) * scaleFactor);
        if (x !== currentX) {
          if (size) {
            callback(currentX, size);
          }
          size = 0;
          currentX = x;
        }
        size += sizes2[i];
      }
      callback(currentX, size);
    }
    function maxSizeCallback(_x, size) {
      maxSize = Math.max(maxSize, size);
    }
    aggregateAndCall(sizes, maxSizeCallback);
    const yScaleFactor = this.yScale.nextScale(maxSize ? height / (maxSize * 1.1) : 0);
    this.overviewCanvas.width = width * window.devicePixelRatio;
    this.overviewCanvas.height = height * window.devicePixelRatio;
    this.overviewCanvas.style.width = width + "px";
    this.overviewCanvas.style.height = height + "px";
    const maybeContext = this.overviewCanvas.getContext("2d");
    if (!maybeContext) {
      throw new Error("Failed to get canvas context");
    }
    const context = maybeContext;
    context.scale(window.devicePixelRatio, window.devicePixelRatio);
    if (this.running) {
      context.beginPath();
      context.lineWidth = 2;
      context.strokeStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--sys-color-neutral-outline");
      const currentX = (Date.now() - startTime) * scaleFactor;
      context.moveTo(currentX, height - 1);
      context.lineTo(currentX, 0);
      context.stroke();
      context.closePath();
    }
    let gridY = 0;
    let gridValue;
    const gridLabelHeight = 14;
    if (yScaleFactor) {
      const maxGridValue = (height - gridLabelHeight) / yScaleFactor;
      gridValue = Math.pow(1024, Math.floor(Math.log(maxGridValue) / Math.log(1024)));
      gridValue *= Math.pow(10, Math.floor(Math.log(maxGridValue / gridValue) / Math.LN10));
      if (gridValue * 5 <= maxGridValue) {
        gridValue *= 5;
      }
      gridY = Math.round(height - gridValue * yScaleFactor - 0.5) + 0.5;
      context.beginPath();
      context.lineWidth = 1;
      context.strokeStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--sys-color-on-surface-subtle");
      context.moveTo(0, gridY);
      context.lineTo(width, gridY);
      context.stroke();
      context.closePath();
    }
    function drawBarCallback(x, size) {
      context.moveTo(x, height - 1);
      context.lineTo(x, Math.round(height - size * yScaleFactor - 1));
    }
    context.beginPath();
    context.lineWidth = 2;
    context.strokeStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--sys-color-neutral-outline");
    aggregateAndCall(topSizes, drawBarCallback);
    context.stroke();
    context.closePath();
    context.beginPath();
    context.lineWidth = 2;
    context.strokeStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--sys-color-primary-bright");
    aggregateAndCall(sizes, drawBarCallback);
    context.stroke();
    context.closePath();
    if (gridValue) {
      const label = i18n3.ByteUtilities.bytesToString(gridValue);
      const labelPadding = 4;
      const labelX = 0;
      const labelY = gridY - 0.5;
      const labelWidth = 2 * labelPadding + context.measureText(label).width;
      context.beginPath();
      context.textBaseline = "bottom";
      context.font = "10px " + window.getComputedStyle(this.element, null).getPropertyValue("font-family");
      context.fillStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--color-background-opacity-80");
      context.fillRect(labelX, labelY - gridLabelHeight, labelWidth, gridLabelHeight);
      context.fillStyle = ThemeSupport.ThemeSupport.instance().getComputedValue("--sys-color-on-surface-subtle");
      context.fillText(label, labelX + labelPadding, labelY);
      context.fill();
      context.closePath();
    }
  }
  wasShown() {
    super.wasShown();
    ThemeSupport.ThemeSupport.instance().addEventListener(
      ThemeSupport.ThemeChangeEvent.eventName,
      this.#onThemeChanged
    );
    this.#resizeObserver.observe(this.overviewContainer);
    this.scheduleUpdate();
  }
  willHide() {
    this.#resizeObserver.disconnect();
    ThemeSupport.ThemeSupport.instance().removeEventListener(
      ThemeSupport.ThemeChangeEvent.eventName,
      this.#onThemeChanged
    );
    super.willHide();
  }
  onResize() {
    this.updateOverviewCanvas = true;
    this.scheduleUpdate();
  }
  onWindowChanged() {
    if (!this.updateGridTimerId) {
      this.updateGridTimerId = window.setTimeout(this.updateGrid.bind(this), 10);
    }
  }
  scheduleUpdate() {
    if (this.updateTimerId) {
      return;
    }
    this.updateTimerId = window.setTimeout(this.update.bind(this), 10);
  }
  updateBoundaries() {
    this.windowLeftRatio = this.overviewGrid.windowLeftRatio();
    this.windowRightRatio = this.overviewGrid.windowRightRatio();
    this.windowWidthRatio = this.windowRightRatio - this.windowLeftRatio;
  }
  performUpdate() {
    this.update();
  }
  update() {
    this.updateTimerId = null;
    if (this.isHidden()) {
      return;
    }
    this.updateBoundaries();
    this.overviewCalculator.updateBoundaries(this);
    this.overviewGrid.updateDividers(this.overviewCalculator);
    this.drawOverviewCanvas(this.overviewContainer.clientWidth, this.overviewContainer.clientHeight - 20);
  }
  updateGrid() {
    this.updateGridTimerId = 0;
    this.updateBoundaries();
    const ids = this.profileSamples.ids;
    if (!ids.length) {
      return;
    }
    const timestamps = this.profileSamples.timestamps;
    const sizes = this.profileSamples.sizes;
    const startTime = timestamps[0];
    const totalTime = this.profileSamples.totalTime;
    const timeLeft = startTime + totalTime * this.windowLeftRatio;
    const timeRight = startTime + totalTime * this.windowRightRatio;
    const minIndex = Platform3.ArrayUtilities.lowerBound(timestamps, timeLeft, Platform3.ArrayUtilities.DEFAULT_COMPARATOR);
    const maxIndex = Platform3.ArrayUtilities.upperBound(timestamps, timeRight, Platform3.ArrayUtilities.DEFAULT_COMPARATOR);
    let size = 0;
    for (let i = minIndex; i < maxIndex; ++i) {
      size += sizes[i];
    }
    const minId = minIndex > 0 ? ids[minIndex - 1] : 0;
    const maxId = maxIndex < ids.length ? ids[maxIndex] : Infinity;
    this.dispatchEventToListeners("IdsRangeChanged" /* IDS_RANGE_CHANGED */, { minId, maxId, size });
  }
};
var Events2 = /* @__PURE__ */ ((Events4) => {
  Events4["IDS_RANGE_CHANGED"] = "IdsRangeChanged";
  return Events4;
})(Events2 || {});
var SmoothScale = class {
  lastUpdate;
  currentScale;
  constructor() {
    this.lastUpdate = 0;
    this.currentScale = 0;
  }
  nextScale(target) {
    target = target || this.currentScale;
    if (this.currentScale) {
      const now = Date.now();
      const timeDeltaMs = now - this.lastUpdate;
      this.lastUpdate = now;
      const maxChangePerSec = 20;
      const maxChangePerDelta = Math.pow(maxChangePerSec, timeDeltaMs / 1e3);
      const scaleChange = target / this.currentScale;
      this.currentScale *= Platform3.NumberUtilities.clamp(scaleChange, 1 / maxChangePerDelta, maxChangePerDelta);
    } else {
      this.currentScale = target;
    }
    return this.currentScale;
  }
};
var Samples = class {
  sizes;
  ids;
  timestamps;
  max;
  totalTime;
  constructor() {
    this.sizes = [];
    this.ids = [];
    this.timestamps = [];
    this.max = [];
    this.totalTime = 3e4;
  }
};
var OverviewCalculator = class {
  maximumBoundaries;
  minimumBoundaries;
  xScaleFactor;
  constructor() {
    this.maximumBoundaries = 0;
    this.minimumBoundaries = 0;
    this.xScaleFactor = 0;
  }
  updateBoundaries(chart) {
    this.minimumBoundaries = 0;
    this.maximumBoundaries = chart.profileSamples.totalTime;
    this.xScaleFactor = chart.overviewContainer.clientWidth / this.maximumBoundaries;
  }
  computePosition(time) {
    return (time - this.minimumBoundaries) * this.xScaleFactor;
  }
  formatValue(value2, precision) {
    return i18n3.TimeUtilities.secondsToString(value2 / 1e3, Boolean(precision));
  }
  maximumBoundary() {
    return this.maximumBoundaries;
  }
  minimumBoundary() {
    return this.minimumBoundaries;
  }
  zeroTime() {
    return this.minimumBoundaries;
  }
  boundarySpan() {
    return this.maximumBoundaries - this.minimumBoundaries;
  }
};

// ../../front_end/panels/profiler/ProfileFlameChartDataProvider.ts
var ProfileFlameChartDataProvider_exports = {};
__export(ProfileFlameChartDataProvider_exports, {
  DEFAULT_OVERVIEW_PANE_VIEW: () => DEFAULT_OVERVIEW_PANE_VIEW,
  DEFAULT_VIEW: () => DEFAULT_VIEW3,
  OverviewCalculator: () => OverviewCalculator2,
  OverviewPane: () => OverviewPane,
  OverviewPaneEvents: () => OverviewPaneEvents,
  ProfileFlameChart: () => ProfileFlameChart,
  ProfileFlameChartDataProvider: () => ProfileFlameChartDataProvider
});
import * as Common4 from "../../core/common/common.js";
import * as i18n4 from "../../core/i18n/i18n.js";
import * as Platform4 from "../../core/platform/platform.js";
import * as PerfUI2 from "../../ui/legacy/components/perf_ui/perf_ui.js";
import * as UI4 from "../../ui/legacy/legacy.js";
import { Directives as Directives2, html as html3, render as render3 } from "../../ui/lit/lit.js";

// gen/front_end/panels/profiler/profilesPanel.css.js
var profilesPanel_css_default = `/*
 * Copyright (C) 2006, 2007, 2008 Apple Inc.  All rights reserved.
 * Copyright (C) 2009 Anthony Ricaud <rik@webkit.org>
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 *
 * 1.  Redistributions of source code must retain the above copyright
 *     notice, this list of conditions and the following disclaimer.
 * 2.  Redistributions in binary form must reproduce the above copyright
 *     notice, this list of conditions and the following disclaimer in the
 *     documentation and/or other materials provided with the distribution.
 * 3.  Neither the name of Apple Computer, Inc. ("Apple") nor the names of
 *     its contributors may be used to endorse or promote products derived
 *     from this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY APPLE AND ITS CONTRIBUTORS "AS IS" AND ANY
 * EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL APPLE OR ITS CONTRIBUTORS BE LIABLE FOR ANY
 * DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
 * (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
 * LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
 * ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
 * THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

@scope to (devtools-widget > *) {
  #profile-views {
    flex: auto;
    position: relative;
    overflow: hidden;
  }

  .data-grid table.data {
    background: var(--sys-color-cdt-base-container);
  }

  .data-grid tr:hover td:not(.bottom-filler-td) {
    background-color: var(--sys-color-state-hover-on-subtle);
  }

  .data-grid td.numeric-column {
    text-align: right;
  }

  .data-grid div.profile-multiple-values {
    float: right;
  }

  .data-grid span.percent-column {
    color: var(--sys-color-token-subtle);
    width: 9ex;
    display: inline-block;
  }

  .data-grid tr.selected span,
  .data-grid tr.selected .profile-node-file {
    color: inherit;

    --text-link: currentcolor;
  }

  .profiles-toolbar {
    background-color: var(--sys-color-cdt-base-container);
    border-bottom: var(--sys-size-1) solid var(--sys-color-divider);
    flex-shrink: 0;
  }

  .profiles-tree-sidebar {
    flex: auto;
    overflow: hidden;
  }

  .profiles-sidebar-tree-box {
    overflow-y: auto;
  }

  .data-grid {
    border: none;
    flex: auto;
  }

  .data-grid th.self-column,
  .data-grid th.total-column {
    text-align: center;
  }

  .profile-node-file {
    float: right;
    color: var(--sys-color-token-subtle);

    --text-link: var(--sys-color-token-subtle);
  }

  .profile-warn-marker {
    vertical-align: calc(-1 * var(--sys-size-1));
    margin-right: var(--sys-size-2);
  }

  .cpu-profile-flame-chart-overview-container {
    overflow: hidden;
    position: absolute;
    top: 0;
    width: 100%;
    height: var(--sys-size-19);
  }

  #cpu-profile-flame-chart-overview-container {
    border-bottom: var(--sys-size-1) solid var(--sys-color-divider);
    overflow: hidden;
  }

  .cpu-profile-flame-chart-overview-canvas {
    position: absolute;
    inset: var(--sys-size-9) 0 0;
  }

  #cpu-profile-flame-chart-overview-grid .resources-dividers-label-bar {
    pointer-events: auto;
  }

  :scope.cpu-profile-flame-chart-overview-pane,
  .cpu-profile-flame-chart-overview-pane {
    flex: 0 0 var(--sys-size-19) !important; /* stylelint-disable-line declaration-no-important */
  }

  @media (forced-colors: active) {
    :scope .data-grid tr:hover td:not(.bottom-filler-td) {
      background: Highlight;
    }

    :scope .data-grid table.data {
      background: transparent;
    }
  }
}

/*# sourceURL=${import.meta.resolve("./profilesPanel.css")} */`;

// ../../front_end/panels/profiler/ProfileFlameChartDataProvider.ts
var colorGeneratorInstance = null;
var ProfileFlameChartDataProvider = class _ProfileFlameChartDataProvider {
  #colorGenerator;
  maxStackDepthInternal;
  timelineDataInternal;
  entryNodes;
  #font;
  boldFont;
  constructor() {
    this.#colorGenerator = _ProfileFlameChartDataProvider.colorGenerator();
    this.maxStackDepthInternal = 0;
    this.timelineDataInternal = null;
    this.entryNodes = [];
    this.#font = `${PerfUI2.Font.DEFAULT_FONT_SIZE} ${PerfUI2.Font.getFontFamilyForCanvas()}`;
  }
  static colorGenerator() {
    if (!colorGeneratorInstance) {
      colorGeneratorInstance = new Common4.Color.Generator(
        {
          min: 30,
          max: 330
        },
        {
          min: 50,
          max: 80,
          count: 5
        },
        {
          min: 80,
          max: 90,
          count: 3
        }
      );
      colorGeneratorInstance.setColorForID("(idle)", "hsl(0, 0%, 94%)");
      colorGeneratorInstance.setColorForID("(program)", "hsl(0, 0%, 80%)");
      colorGeneratorInstance.setColorForID("(garbage collector)", "hsl(0, 0%, 80%)");
    }
    return colorGeneratorInstance;
  }
  minimumBoundary() {
    throw new Error("Not implemented");
  }
  totalTime() {
    throw new Error("Not implemented");
  }
  formatValue(value2, precision) {
    return i18n4.TimeUtilities.preciseMillisToString(value2, precision);
  }
  maxStackDepth() {
    return this.maxStackDepthInternal;
  }
  hasTrackConfigurationMode() {
    return false;
  }
  timelineData() {
    return this.timelineDataInternal || this.calculateTimelineData();
  }
  calculateTimelineData() {
    throw new Error("Not implemented");
  }
  preparePopoverElement(_entryIndex) {
    throw new Error("Not implemented");
  }
  canJumpToEntry(entryIndex) {
    return this.entryNodes[entryIndex].scriptId !== "0";
  }
  entryTitle(entryIndex) {
    const node = this.entryNodes[entryIndex];
    return UI4.UIUtils.beautifyFunctionName(node.functionName);
  }
  entryFont(entryIndex) {
    const boldFont = "bold " + this.#font;
    return this.entryHasDeoptReason(entryIndex) ? boldFont : this.#font;
  }
  entryHasDeoptReason(_entryIndex) {
    throw new Error("Not implemented");
  }
  entryColor(entryIndex) {
    const node = this.entryNodes[entryIndex];
    return this.#colorGenerator.colorForID(node.url || (node.scriptId !== "0" ? node.scriptId : node.functionName));
  }
  decorateEntry(_entryIndex, _context, _text, _barX, _barY, _barWidth, _barHeight) {
    return false;
  }
  forceDecoration(_entryIndex) {
    return false;
  }
  textColor(_entryIndex) {
    return "#333";
  }
  entryNodesLength() {
    return this.entryNodes.length;
  }
};
var DEFAULT_VIEW3 = (input, _output, target) => {
  render3(html3`
    <style>${profilesPanel_css_default}</style>
    <devtools-widget class="cpu-profile-flame-chart-overview-pane">${input.overviewPane.element}</devtools-widget>
    <devtools-widget class="vbox flex-auto">${input.mainPane.element}</devtools-widget>
  `, target, { container: { attributes: { id: "cpu-flame-chart" } } });
};
var ProfileFlameChartBase = Common4.ObjectWrapper.eventMixin(
  UI4.Widget.VBox
);
var ProfileFlameChart = class extends ProfileFlameChartBase {
  searchableView;
  overviewPane;
  mainPane;
  entrySelected;
  dataProvider;
  searchResults;
  searchResultIndex = -1;
  #view;
  constructor(searchableView, dataProvider, element, view = DEFAULT_VIEW3) {
    super(element);
    this.#view = view;
    this.searchableView = searchableView;
    this.overviewPane = new OverviewPane(dataProvider);
    this.mainPane = new PerfUI2.FlameChart.FlameChart(dataProvider, this.overviewPane);
    this.mainPane.setBarHeight(15);
    this.mainPane.setTextBaseline(4);
    this.mainPane.setTextPadding(2);
    this.mainPane.addEventListener(PerfUI2.FlameChart.Events.ENTRY_SELECTED, this.onEntrySelected, this);
    this.mainPane.addEventListener(PerfUI2.FlameChart.Events.ENTRY_INVOKED, this.onEntryInvoked, this);
    this.entrySelected = false;
    this.mainPane.addEventListener(PerfUI2.FlameChart.Events.CANVAS_FOCUSED, this.onEntrySelected, this);
    this.overviewPane.addEventListener("WindowChanged" /* WINDOW_CHANGED */, this.onWindowChanged, this);
    this.dataProvider = dataProvider;
    this.searchResults = [];
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  performUpdate() {
    this.#view(
      {
        overviewPane: this.overviewPane,
        mainPane: this.mainPane
      },
      void 0,
      this.contentElement
    );
  }
  focus() {
    this.mainPane.focus();
  }
  onWindowChanged(event) {
    const { windowTimeLeft: windowLeft, windowTimeRight: windowRight } = event.data;
    this.mainPane.setWindowTimes(
      windowLeft,
      windowRight,
      /* animate */
      true
    );
  }
  get range() {
    return {
      left: this.overviewPane.windowTimeLeft ?? 0,
      right: this.overviewPane.windowTimeRight ?? 0
    };
  }
  set range(limits) {
    if (!limits) {
      return;
    }
    this.overviewPane.selectRange(limits.left, limits.right);
  }
  onEntrySelected(event) {
    if (event.data) {
      const eventIndex = event.data;
      this.mainPane.setSelectedEntry(eventIndex);
      if (eventIndex === -1) {
        this.entrySelected = false;
      } else {
        this.entrySelected = true;
      }
    } else if (!this.entrySelected) {
      this.mainPane.setSelectedEntry(0);
      this.entrySelected = true;
    }
  }
  onEntryInvoked(event) {
    this.onEntrySelected(event);
    this.dispatchEventToListeners(PerfUI2.FlameChart.Events.ENTRY_INVOKED, event.data);
  }
  update() {
    this.overviewPane.update();
    this.mainPane.update();
  }
  performSearch(searchConfig, _shouldJump, jumpBackwards) {
    const matcher = Platform4.StringUtilities.createPlainTextSearchRegex(searchConfig.query, searchConfig.caseSensitive ? "" : "i");
    const selectedEntryIndex = this.searchResultIndex !== -1 ? this.searchResults[this.searchResultIndex] : -1;
    this.searchResults = [];
    const entriesCount = this.dataProvider.entryNodesLength();
    for (let index = 0; index < entriesCount; ++index) {
      if (this.dataProvider.entryTitle(index).match(matcher)) {
        this.searchResults.push(index);
      }
    }
    if (this.searchResults.length) {
      this.searchResultIndex = this.searchResults.indexOf(selectedEntryIndex);
      if (this.searchResultIndex === -1) {
        this.searchResultIndex = jumpBackwards ? this.searchResults.length - 1 : 0;
      }
      this.mainPane.setSelectedEntry(this.searchResults[this.searchResultIndex]);
    } else {
      this.onSearchCanceled();
    }
    this.searchableView.updateSearchMatchesCount(this.searchResults.length);
    this.searchableView.updateCurrentMatchIndex(this.searchResultIndex);
  }
  onSearchCanceled() {
    this.mainPane.setSelectedEntry(-1);
    this.searchResults = [];
    this.searchResultIndex = -1;
  }
  jumpToNextSearchResult() {
    this.searchResultIndex = (this.searchResultIndex + 1) % this.searchResults.length;
    this.mainPane.setSelectedEntry(this.searchResults[this.searchResultIndex]);
    this.searchableView.updateCurrentMatchIndex(this.searchResultIndex);
  }
  jumpToPreviousSearchResult() {
    this.searchResultIndex = (this.searchResultIndex - 1 + this.searchResults.length) % this.searchResults.length;
    this.mainPane.setSelectedEntry(this.searchResults[this.searchResultIndex]);
    this.searchableView.updateCurrentMatchIndex(this.searchResultIndex);
  }
  supportsCaseSensitiveSearch() {
    return true;
  }
  supportsWholeWordSearch() {
    return false;
  }
  supportsRegexSearch() {
    return false;
  }
};
var OverviewCalculator2 = class {
  formatter;
  minimumBoundaries;
  maximumBoundaries;
  xScaleFactor;
  constructor(formatter) {
    this.formatter = formatter;
  }
  updateBoundaries(overviewPane) {
    this.minimumBoundaries = overviewPane.dataProvider.minimumBoundary();
    const totalTime = overviewPane.dataProvider.totalTime();
    this.maximumBoundaries = this.minimumBoundaries + totalTime;
    this.xScaleFactor = overviewPane.overviewContainer.clientWidth / totalTime;
  }
  computePosition(time) {
    return (time - this.minimumBoundaries) * this.xScaleFactor;
  }
  formatValue(value2, precision) {
    return this.formatter(value2 - this.minimumBoundaries, precision);
  }
  maximumBoundary() {
    return this.maximumBoundaries;
  }
  minimumBoundary() {
    return this.minimumBoundaries;
  }
  zeroTime() {
    return this.minimumBoundaries;
  }
  boundarySpan() {
    return this.maximumBoundaries - this.minimumBoundaries;
  }
};
var DEFAULT_OVERVIEW_PANE_VIEW = (input, output, target) => {
  render3(html3`
    <style>${profilesPanel_css_default}</style>
    <div class="cpu-profile-flame-chart-overview-container" ${Directives2.ref((el) => {
    output.container = el;
  })}>
      <canvas class="cpu-profile-flame-chart-overview-canvas" ${Directives2.ref((el) => {
    output.canvas = el;
  })}></canvas>
      ${input.overviewGridElement}
    </div>
  `, target, { container: { classes: ["cpu-profile-flame-chart-overview-pane"] } });
};
var OverviewPaneBase = Common4.ObjectWrapper.eventMixin(
  UI4.Widget.VBox
);
var OverviewPane = class extends OverviewPaneBase {
  #view;
  #viewOutput = {};
  overviewCalculator;
  overviewGrid;
  dataProvider;
  windowTimeLeft;
  windowTimeRight;
  updateTimerId;
  constructor(dataProvider, element, view = DEFAULT_OVERVIEW_PANE_VIEW) {
    super(element);
    this.#view = view;
    this.overviewCalculator = new OverviewCalculator2(dataProvider.formatValue);
    this.overviewGrid = new PerfUI2.OverviewGrid.OverviewGrid("cpu-profile-flame-chart", this.overviewCalculator);
    this.overviewGrid.element.classList.add("fill");
    this.dataProvider = dataProvider;
    this.overviewGrid.addEventListener(
      PerfUI2.OverviewGrid.Events.WINDOW_CHANGED_WITH_POSITION,
      this.onWindowChanged,
      this
    );
  }
  get overviewContainer() {
    if (!this.#viewOutput.container) {
      this.performUpdate();
    }
    return this.#viewOutput.container ?? this.contentElement;
  }
  get overviewCanvas() {
    if (!this.#viewOutput.canvas) {
      this.performUpdate();
    }
    return this.#viewOutput.canvas;
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  performUpdate() {
    this.#view(
      {
        overviewGridElement: this.overviewGrid.element
      },
      this.#viewOutput,
      this.contentElement
    );
  }
  windowChanged(windowStartTime, windowEndTime) {
    this.selectRange(windowStartTime, windowEndTime);
  }
  updateRangeSelection(_startTime, _endTime) {
  }
  updateSelectedGroup(_flameChart, _group) {
  }
  selectRange(timeLeft, timeRight) {
    const startTime = this.dataProvider.minimumBoundary();
    const totalTime = this.dataProvider.totalTime();
    this.overviewGrid.setWindowRatio((timeLeft - startTime) / totalTime, (timeRight - startTime) / totalTime);
  }
  onWindowChanged(event) {
    const windowPosition = { windowTimeLeft: event.data.rawStartValue, windowTimeRight: event.data.rawEndValue };
    this.windowTimeLeft = windowPosition.windowTimeLeft;
    this.windowTimeRight = windowPosition.windowTimeRight;
    this.dispatchEventToListeners("WindowChanged" /* WINDOW_CHANGED */, windowPosition);
  }
  timelineData() {
    return this.dataProvider.timelineData();
  }
  onResize() {
    this.scheduleUpdate();
  }
  scheduleUpdate() {
    if (this.updateTimerId) {
      return;
    }
    this.updateTimerId = this.element.window().requestAnimationFrame(this.update.bind(this));
  }
  update() {
    this.updateTimerId = 0;
    const timelineData = this.timelineData();
    if (!timelineData || !this.overviewCanvas) {
      return;
    }
    this.resetCanvas(
      this.overviewContainer.clientWidth,
      this.overviewContainer.clientHeight - PerfUI2.FlameChart.RulerHeight
    );
    this.overviewCalculator.updateBoundaries(this);
    this.overviewGrid.updateDividers(this.overviewCalculator);
    this.drawOverviewCanvas();
  }
  drawOverviewCanvas() {
    if (!this.overviewCanvas) {
      return;
    }
    const canvasWidth = this.overviewCanvas.width;
    const canvasHeight = this.overviewCanvas.height;
    const drawData = this.calculateDrawData(canvasWidth);
    const context = this.overviewCanvas.getContext("2d");
    if (!context) {
      throw new Error("Failed to get canvas context");
    }
    const ratio = window.devicePixelRatio;
    const offsetFromBottom = ratio;
    const lineWidth = 1;
    const yScaleFactor = canvasHeight / (this.dataProvider.maxStackDepth() * 1.1);
    context.lineWidth = lineWidth;
    context.translate(0.5, 0.5);
    context.strokeStyle = "rgba(20,0,0,0.4)";
    context.fillStyle = "rgba(214,225,254,0.8)";
    context.moveTo(-lineWidth, canvasHeight + lineWidth);
    context.lineTo(-lineWidth, Math.round(canvasHeight - drawData[0] * yScaleFactor - offsetFromBottom));
    let value2 = 0;
    for (let x = 0; x < canvasWidth; ++x) {
      value2 = Math.round(canvasHeight - drawData[x] * yScaleFactor - offsetFromBottom);
      context.lineTo(x, value2);
    }
    context.lineTo(canvasWidth + lineWidth, value2);
    context.lineTo(canvasWidth + lineWidth, canvasHeight + lineWidth);
    context.fill();
    context.stroke();
    context.closePath();
  }
  calculateDrawData(width) {
    const dataProvider = this.dataProvider;
    const timelineData = this.timelineData();
    const entryStartTimes = timelineData.entryStartTimes;
    const entryTotalTimes = timelineData.entryTotalTimes;
    const entryLevels = timelineData.entryLevels;
    const length = entryStartTimes.length;
    const minimumBoundary = this.dataProvider.minimumBoundary();
    const drawData = new Uint8Array(width);
    const scaleFactor = width / dataProvider.totalTime();
    for (let entryIndex = 0; entryIndex < length; ++entryIndex) {
      const start = Math.floor((entryStartTimes[entryIndex] - minimumBoundary) * scaleFactor);
      const finish = Math.floor((entryStartTimes[entryIndex] - minimumBoundary + entryTotalTimes[entryIndex]) * scaleFactor);
      for (let x = start; x <= finish; ++x) {
        drawData[x] = Math.max(drawData[x], entryLevels[entryIndex] + 1);
      }
    }
    return drawData;
  }
  resetCanvas(width, height) {
    if (!this.overviewCanvas) {
      return;
    }
    const ratio = window.devicePixelRatio;
    this.overviewCanvas.width = width * ratio;
    this.overviewCanvas.height = height * ratio;
    this.overviewCanvas.style.width = width + "px";
    this.overviewCanvas.style.height = height + "px";
  }
};
var OverviewPaneEvents = /* @__PURE__ */ ((OverviewPaneEvents2) => {
  OverviewPaneEvents2["WINDOW_CHANGED"] = "WindowChanged";
  return OverviewPaneEvents2;
})(OverviewPaneEvents || {});

// ../../front_end/panels/profiler/TopDownProfileDataGrid.ts
var TopDownProfileDataGrid_exports = {};
__export(TopDownProfileDataGrid_exports, {
  TopDownProfileDataGridTree: () => TopDownProfileDataGridTree,
  TopDownProfileEntry: () => TopDownProfileEntry
});
var TopDownProfileEntry = class _TopDownProfileEntry extends ProfileEntry {
  remainingChildren;
  constructor(profileNode, owningTree) {
    const hasChildren = Boolean(profileNode.children?.length);
    super(profileNode, owningTree, hasChildren);
    this.remainingChildren = profileNode.children;
  }
  static sharedPopulate(container) {
    const children = container.remainingChildren;
    const childrenLength = children.length;
    for (let i = 0; i < childrenLength; ++i) {
      container.appendChild(new _TopDownProfileEntry(children[i], container.tree));
    }
    container.remainingChildren = [];
  }
  static excludeRecursively(container, aCallUID) {
    if (container.remainingChildren.length > 0) {
      container.populate();
    }
    container.save();
    const children = container.children;
    let index = container.children.length;
    while (index--) {
      _TopDownProfileEntry.excludeRecursively(children[index], aCallUID);
    }
    const child = container.childrenByCallUID.get(aCallUID);
    if (child) {
      ProfileEntry.merge(container, child, true);
    }
  }
  populateChildren() {
    _TopDownProfileEntry.sharedPopulate(this);
  }
};
var TopDownProfileDataGridTree = class extends ProfileDataGridTree {
  remainingChildren;
  constructor(formatter, searchableView, rootProfileNode, total) {
    super(formatter, searchableView, total);
    this.remainingChildren = rootProfileNode.children;
    ProfileEntry.populate(this);
  }
  focus(profileDataGridNode) {
    if (!profileDataGridNode) {
      return;
    }
    this.save();
    profileDataGridNode.savePosition();
    this.removeChildren();
    this.appendChild(profileDataGridNode);
    this.total = profileDataGridNode.total;
  }
  exclude(profileDataGridNode) {
    if (!profileDataGridNode) {
      return;
    }
    this.save();
    TopDownProfileEntry.excludeRecursively(this, profileDataGridNode.callUID);
  }
  restore() {
    if (!this.savedChildren) {
      return;
    }
    this.children[0]?.restorePosition();
    super.restore();
  }
  populateChildren() {
    TopDownProfileEntry.sharedPopulate(this);
  }
};

// ../../front_end/panels/profiler/WritableProfileHeader.ts
var WritableProfileHeader_exports = {};
__export(WritableProfileHeader_exports, {
  WritableProfileHeader: () => WritableProfileHeader
});
import * as Common5 from "../../core/common/common.js";
import * as i18n5 from "../../core/i18n/i18n.js";
import * as Platform5 from "../../core/platform/platform.js";
import * as Bindings from "../../models/bindings/bindings.js";
import * as Workspace from "../../models/workspace/workspace.js";
var UIStrings2 = {
  /**
   * @description Name of a profile.
   * @example {2} PH1
   */
  profileD: "Profile {PH1}",
  /**
   * @description Status update showing data loaded size while reading a profile file from disk.
   * @example {4 MB} PH1
   */
  loadingD: "Loading\u2026 {PH1}",
  /**
   * @description Error message shown when reading a profile file from disk fails.
   * @example {example.file} PH1
   * @example {cannot open file} PH2
   */
  fileSReadErrorS: 'File "{PH1}" read error: {PH2}',
  /**
   * @description Text when something is loading.
   */
  loading: "Loading\u2026",
  /**
   * @description Error message when loading a profile file fails.
   */
  failedToReadFile: "Failed to read file",
  /**
   * @description Status update message while parsing profile JSON content.
   */
  parsing: "Parsing\u2026",
  /**
   * @description Status indicator in the JS Profiler to show that a file has been successfully loaded
   * from file, as opposed to a profile that has been captured locally.
   */
  loaded: "Loaded"
};
var str_2 = i18n5.i18n.registerUIStrings("panels/profiler/WritableProfileHeader.ts", UIStrings2);
var i18nString2 = i18n5.i18n.getLocalizedString.bind(void 0, str_2);
var WritableProfileHeader = class extends ProfileHeader {
  debuggerModel;
  fileName;
  jsonifiedProfile;
  profile;
  protocolProfileInternal;
  #profileReceivedPromise = Promise.withResolvers();
  constructor(debuggerModel, type, title) {
    super(type, title || i18nString2(UIStrings2.profileD, { PH1: type.nextProfileUid() }));
    this.debuggerModel = debuggerModel;
  }
  onChunkTransferred(_reader) {
    if (this.jsonifiedProfile) {
      this.updateStatus(
        i18nString2(UIStrings2.loadingD, { PH1: i18n5.ByteUtilities.bytesToString(this.jsonifiedProfile.length) })
      );
    }
  }
  onError(reader) {
    const error = reader.error();
    if (error) {
      this.updateStatus(i18nString2(UIStrings2.fileSReadErrorS, { PH1: reader.fileName(), PH2: error.message }));
    }
  }
  async write(text) {
    this.jsonifiedProfile += text;
  }
  async close() {
  }
  dispose() {
    this.removeTempFile();
  }
  canSaveToFile() {
    return !this.fromFile();
  }
  async saveToFile() {
    await this.#profileReceivedPromise.promise;
    const fileOutputStream = new Bindings.FileUtils.FileOutputStream(Workspace.FileManager.FileManager.instance());
    if (!this.fileName) {
      const now = Platform5.DateUtilities.toISO8601Compact(/* @__PURE__ */ new Date());
      const fileExtension = this.profileType().fileExtension();
      this.fileName = `${this.profileType().typeName()}-${now}${fileExtension}`;
    }
    const accepted = await fileOutputStream.open(this.fileName);
    if (!accepted || !this.tempFile) {
      return;
    }
    const data = await this.tempFile.read();
    if (data) {
      await fileOutputStream.write(data);
    }
    void fileOutputStream.close();
  }
  async loadFromFile(file) {
    this.updateStatus(i18nString2(UIStrings2.loading), true);
    const fileReader = new Bindings.FileUtils.ChunkedFileReader(file, 1e7, this.onChunkTransferred.bind(this));
    this.jsonifiedProfile = "";
    const success = await fileReader.read(this);
    if (!success) {
      this.onError(fileReader);
      return new Error(i18nString2(UIStrings2.failedToReadFile));
    }
    this.updateStatus(i18nString2(UIStrings2.parsing), true);
    let error = null;
    try {
      this.profile = JSON.parse(this.jsonifiedProfile);
      this.setProfile(this.profile);
      this.updateStatus(i18nString2(UIStrings2.loaded), false);
    } catch (e) {
      error = e;
      this.profileType().removeProfile(this);
    }
    this.jsonifiedProfile = null;
    if (this.profileType().profileBeingRecorded() === this) {
      this.profileType().setProfileBeingRecorded(null);
    }
    return error;
  }
  setProtocolProfile(profile) {
    this.setProfile(profile);
    this.protocolProfileInternal = profile;
    this.tempFile = new Bindings.TempFile.TempFile(Common5.Console.Console.instance());
    this.tempFile.write([JSON.stringify(profile)]);
    this.#profileReceivedPromise.resolve();
  }
};

// ../../front_end/panels/profiler/HeapProfileView.ts
var { repeat, ref: ref2 } = Directives3;
var { widget: widget2, widgetRef } = UI5.Widget;
var UIStrings3 = {
  /**
   * @description The reported total size used in the selected time frame of the allocation sampling profile.
   * @example {3 MB} PH1
   */
  selectedSizeS: "Selected size: {PH1}",
  /**
   * @description Column header that reports the size (in bytes) used for a particular part of the heap, excluding the size of child nodes.
   */
  selfSizeBytes: "Self size",
  /**
   * @description Column header that reports the total size (in bytes) used for a particular part of the heap.
   */
  totalSizeBytes: "Total size",
  /**
   * @description Button text to stop profiling the heap.
   */
  stopHeapProfiling: "Stop heap profiling",
  /**
   * @description Button text to start profiling the heap.
   */
  startHeapProfiling: "Start heap profiling",
  /**
   * @description Progress update that the profiler is recording the contents of the heap.
   */
  recording: "Recording\u2026",
  /**
   * @description Tooltip and status text for the recording icon when the heap profiler is actively recording.
   */
  heapProfilerIsRecording: "Heap profiler is recording",
  /**
   * @description Progress update that the profiler is in the process of stopping its recording of the heap.
   */
  stopping: "Stopping\u2026",
  /**
   * @description Sampling category to only profile allocations happening on the heap.
   */
  allocationSampling: "Allocation sampling",
  /**
   * @description The title for the collection of profiles that are gathered from various snapshots of the heap, using a sampling (e.g. every 1/100) technique.
   */
  samplingProfiles: "Sampling profiles",
  /**
   * @description Description for the allocation sampling profiling option in the Memory panel.
   */
  recordMemoryAllocations: "Approximate memory allocations by sampling long operations with minimal overhead and get a breakdown by JavaScript execution stack",
  /**
   * @description Name of a profile.
   * @example {2} PH1
   */
  profileD: "Profile {PH1}",
  /**
   * @description Accessible text for the value in bytes in the allocation view or coverage view.
   * @example {12345} PH1
   */
  sBytes: "{PH1} bytes",
  /**
   * @description Formatting template for displaying a percentage value in heap and CPU profile views.
   * @example {21.33} PH1
   */
  formatPercent: "{PH1}\xA0%",
  /**
   * @description The formatted size in kilobytes, abbreviated to kB.
   * @example {1,021} PH1
   */
  skb: "{PH1}\xA0kB",
  /**
   * @description Text for the name of something.
   */
  name: "Name",
  /**
   * @description Tooltip for a cell reporting the size used for a particular part of the heap, excluding the size of child nodes.
   */
  selfSize: "Self size",
  /**
   * @description Tooltip for a cell reporting the total size used for a particular part of the heap.
   */
  totalSize: "Total size",
  /**
   * @description Text for web URLs.
   */
  url: "URL",
  /**
   * @description Label for a checkbox in the Memory panel to enable sampling heap profiler timeline.
   */
  samplingHeapProfilerTimeline: "Sampling heap profiler timeline",
  /**
   * @description Tab title for an individual heap profile view in the Memory panel.
   */
  profile: "Profile",
  /**
   * @description Placeholder text in the search box of the JavaScript profiler tool. Users can search
   * the results by the cost in milliseconds, the name of the function, or the file name.
   */
  findByCostMsNameOrFile: "Find by cost (>50ms), name or file",
  /**
   * @description Text for a programming function.
   */
  function: "Function",
  /**
   * @description Title of the Profiler tool.
   */
  profiler: "Profiler",
  /**
   * @description Aria-label for profiles view combobox in Memory panel.
   */
  profileViewMode: "Profile view mode",
  /**
   * @description Tooltip text that appears when hovering over the focus button in the heap profile view toolbar.
   */
  focusSelectedFunction: "Focus selected function",
  /**
   * @description Tooltip text that appears when hovering over the exclude button in the heap profile view toolbar.
   */
  excludeSelectedFunction: "Exclude selected function",
  /**
   * @description Tooltip text that appears when hovering over the restore button in the heap profile view toolbar.
   */
  restoreAllFunctions: "Restore all functions",
  /**
   * @description Option in the view mode dropdown to display the heap profile as a flame chart.
   */
  chart: "Chart",
  /**
   * @description Option in the view mode dropdown to display the heap profile as a bottom-up call tree.
   */
  heavyBottomUp: "Heavy (bottom up)",
  /**
   * @description Option in the view mode dropdown to display the heap profile as a top-down call tree.
   */
  treeTopDown: "Tree (top down)",
  /**
   * @description Tooltip to alert developers that some parts of code in execution were not optimized.
   * @example {Optimized too many times} PH1
   */
  notOptimizedS: "Not optimized: {PH1}"
};
var str_3 = i18n7.i18n.registerUIStrings("panels/profiler/HeapProfileView.ts", UIStrings3);
var i18nString3 = i18n7.i18n.getLocalizedString.bind(void 0, str_3);
function convertToSamplingHeapProfile(profileHeader) {
  return profileHeader.profile || profileHeader.protocolProfile();
}
var maxLinkLength = 30;
var ViewTypes = /* @__PURE__ */ ((ViewTypes2) => {
  ViewTypes2["FLAME"] = "Flame";
  ViewTypes2["TREE"] = "Tree";
  ViewTypes2["HEAVY"] = "Heavy";
  return ViewTypes2;
})(ViewTypes || {});
var DEFAULT_VIEW4 = (input, output, target) => {
  const { searchableView, dataProvider } = input;
  render4(html4`
    ${input.hasTemporaryView ? html4`
      <devtools-widget ${widget2(() => input.timelineOverview)}></devtools-widget>` : nothing}
    <devtools-widget ${widget2((element) => {
    const searchableViewWidget = new UI5.SearchableView.SearchableView(input.searchable, null, void 0, element);
    searchableViewWidget.setPlaceholder(i18nString3(UIStrings3.findByCostMsNameOrFile));
    return searchableViewWidget;
  })}
      ${widgetRef(UI5.SearchableView.SearchableView, input.onSearchableViewMount)}>
      ${input.viewType === "Flame" /* FLAME */ && searchableView && dataProvider ? html4`
          <devtools-widget
            autofocus
            ${widget2((e) => new ProfileFlameChart(searchableView, dataProvider, e), { range: input.range })}
            @EntryInvoked=${(e) => input.onFlameChartEntryInvoked(e.detail)}
            ${widgetRef(ProfileFlameChart, (widget6) => {
    output.performSearch = widget6.performSearch.bind(widget6);
    output.jumpToNextSearchResult = widget6.jumpToNextSearchResult.bind(widget6);
    output.jumpToPreviousSearchResult = widget6.jumpToPreviousSearchResult.bind(widget6);
    output.onSearchCanceled = widget6.onSearchCanceled.bind(widget6);
  })}>
          </devtools-widget>` : input.profileDataGridTree ? html4`
          <div class="data-grid-target vbox flex-auto">${renderDataGrid(input)}</div>` : nothing}
    </devtools-widget>`, target);
};
function renderDataGrid(input) {
  if (!input.profileDataGridTree) {
    return nothing;
  }
  let highlightIndex = -1;
  if (input.profileDataGridTree && input.profileDataGridTree.searchResults) {
    highlightIndex = input.profileDataGridTree.searchResultIndex + 1;
  }
  return html4`
    <devtools-data-grid class="flex-auto" name=${i18nString3(UIStrings3.profiler)} striped autofocus resize="last"
                        highlight=${highlightIndex >= 1 ? highlightIndex : nothing}
                        @deselect=${input.onDeselect} .template=${html4`
      <style>${profilesPanel_css_default}</style>
      <table>
        <tr>
          <th id="self" width="120px" fixed weight="1" sortable sort="descending">
            ${input.columnHeader("self")}
          </th>
          <th id="total" width="120px" fixed weight="1" sortable>
            ${input.columnHeader("total")}
          </th>
          <th id="function" weight="3" sortable disclosure>
            ${i18nString3(UIStrings3.function)}
          </th>
        </tr>
        ${repeat(
    input.profileDataGridTree.children,
    (node) => node.callUID,
    (node) => renderNode(node, input)
  )}
      </table>`}>
    </devtools-data-grid>`;
}
function renderNode(node, input) {
  const onSelect = () => {
    input.onSelect(node);
  };
  const onContextMenu = (event) => {
    input.onContextMenu(event, node);
  };
  const onExpand = () => {
    input.onExpand(node);
  };
  const onCollapse = () => {
    input.onCollapse(node);
  };
  return html4`
  <tr data-uid=${node.callUID} ?selected=${input.selectedNode === node} ?expanded=${node.expanded}
      ?highlighted=${node.searchMatchedSelfColumn || node.searchMatchedTotalColumn || node.searchMatchedFunctionColumn}
      @select=${onSelect}
      @contextmenu=${onContextMenu}
      @expand=${onExpand} @collapse=${onCollapse}>
    <td data-value=${node.self} class="numeric-column ${node.searchMatchedSelfColumn ? "highlight" : ""}"
        aria-label=${`${input.nodeFormatter.formatValueAccessibleText(node.self, node)}, ${input.nodeFormatter.formatPercent(node.selfPercent, node)}`}>
      <div class="profile-multiple-values">
        <span>${input.nodeFormatter.formatValue(node.self, node)}</span>
        <span class="percent-column">${input.nodeFormatter.formatPercent(node.selfPercent, node)}</span>
      </div>
    </td>
    <td data-value=${node.total} class="numeric-column ${node.searchMatchedTotalColumn ? "highlight" : ""}"
        aria-label=${`${input.nodeFormatter.formatValueAccessibleText(node.total, node)}, ${input.nodeFormatter.formatPercent(node.totalPercent, node)}`}>
      <div class="profile-multiple-values">
        <span>${input.nodeFormatter.formatValue(node.total, node)}</span>
        <span class="percent-column">${input.nodeFormatter.formatPercent(node.totalPercent, node)}</span>
      </div>
    </td>
    <td data-value=${node.functionName} class="${node.searchMatchedFunctionColumn ? "highlight" : ""} ${node.deoptReason ? "not-optimized" : ""}">
      ${node.deoptReason ? html4`
        <devtools-icon name="warning-filled" class="profile-warn-marker small"
                        title=${i18nString3(UIStrings3.notOptimizedS, { PH1: node.deoptReason })}>
        </devtools-icon>` : nothing}
      ${node.functionName}
      ${node.profileNode.scriptId !== "0" && node.profileNode.callFrame ? html4`<devtools-widget
        class="profile-node-file"
        ${widget2(Components.Linkifier.ScriptLocationLink, {
    target: input.target ?? void 0,
    scriptId: node.profileNode.callFrame.scriptId,
    sourceURL: node.profileNode.callFrame.url,
    lineNumber: node.profileNode.callFrame.lineNumber,
    options: {
      columnNumber: node.profileNode.callFrame.columnNumber,
      maxLength: maxLinkLength,
      className: "profile-node-file"
    }
  })}></devtools-widget>` : nothing}
    </td>
    ${node.hasChildren() ? html4`
      <td><table>
        ${node.expanded ? html4`${repeat(
    node.children,
    (child) => child.callUID,
    (child) => renderNode(child, input)
  )}` : nothing}
      </table></td>` : nothing}
  </tr>`;
}
var HeapProfileView = class extends UI5.View.SimpleView {
  profileHeader;
  profileType;
  adjustedTotal;
  selectedSizeText;
  timestamps = [];
  sizes = [];
  max = [];
  ordinals = [];
  totalTime = 0;
  lastOrdinal = 0;
  timelineOverview = new HeapTimelineOverview();
  profileInternal = null;
  searchableViewInternal;
  viewSelectComboBox;
  focusButton;
  excludeButton;
  resetButton;
  #selectedNode = null;
  linkifierInternal = new Components.Linkifier.Linkifier(maxLinkLength);
  viewType;
  bottomUpProfileDataGridTree;
  topDownProfileDataGridTree;
  currentSearchResultIndex;
  dataProvider;
  profileDataGridTree;
  #isNodeSelected = false;
  #view;
  #viewOutput = {};
  #isResetEnabled = false;
  #selectedSize = null;
  #minId = null;
  #maxId = null;
  #range;
  #lastAppliedRange = null;
  #lastAppliedViewType = null;
  constructor(profileHeader, view = DEFAULT_VIEW4) {
    super({
      title: i18nString3(UIStrings3.profile),
      viewId: "profile"
    });
    this.#view = view;
    this.profileHeader = profileHeader;
    this.profileType = profileHeader.profileType();
    this.initialize();
    const profile = new SamplingHeapProfileModel(convertToSamplingHeapProfile(profileHeader));
    this.adjustedTotal = profile.total;
    this.setProfile(profile);
    this.#setupTimelineOverview();
  }
  #setupTimelineOverview() {
    if (this.profileType.hasTemporaryView() && !this.profileHeader.fromFile() && this.profileType.profileBeingRecorded() === this.profileHeader) {
      this.timelineOverview.addEventListener("IdsRangeChanged" /* IDS_RANGE_CHANGED */, this.onIdsRangeChanged.bind(this));
      this.timelineOverview.start();
      this.profileType.addEventListener(SamplingHeapProfileType.Events.STATS_UPDATE, this.onStatsUpdate, this);
      this.profileType.addEventListener("profile-complete" /* PROFILE_COMPLETE */, this.#onProfileComplete, this);
      this.profileType.addEventListener("remove-profile-header" /* REMOVE_PROFILE_HEADER */, this.#onProfileRemoved, this);
    }
  }
  #onProfileComplete({ data: profile }) {
    if (profile !== this.profileHeader) {
      return;
    }
    this.#stopTimelineTracking();
    this.timelineOverview.updateGrid();
  }
  #onProfileRemoved({ data: profile }) {
    if (profile === this.profileHeader) {
      this.#stopTimelineTracking();
    }
  }
  #stopTimelineTracking() {
    this.profileType.removeEventListener(SamplingHeapProfileType.Events.STATS_UPDATE, this.onStatsUpdate, this);
    this.profileType.removeEventListener("profile-complete" /* PROFILE_COMPLETE */, this.#onProfileComplete, this);
    this.profileType.removeEventListener("remove-profile-header" /* REMOVE_PROFILE_HEADER */, this.#onProfileRemoved, this);
    this.timelineOverview.stop();
  }
  async toolbarItems() {
    const currentViewType = this.viewType.get();
    const isFlame = currentViewType === "Flame" /* FLAME */;
    return html4`
      <select title=${i18nString3(UIStrings3.profileViewMode)} aria-label=${i18nString3(UIStrings3.profileViewMode)}
              @change=${this.changeView.bind(this)}
              jslog=${VisualLogging3.dropDown("profile-view.selected-view").track({ change: true })}
              ${ref2((e) => {
      this.viewSelectComboBox = e;
    })}>
        <option value=${"Flame" /* FLAME */} .selected=${currentViewType === "Flame" /* FLAME */}>
          ${i18nString3(UIStrings3.chart)}
        </option>
        <option value=${"Heavy" /* HEAVY */} .selected=${currentViewType === "Heavy" /* HEAVY */}>
          ${i18nString3(UIStrings3.heavyBottomUp)}
        </option>
        <option value=${"Tree" /* TREE */} .selected=${currentViewType === "Tree" /* TREE */}>
          ${i18nString3(UIStrings3.treeTopDown)}
        </option>
      </select>
      <devtools-button .data=${{
      iconName: "eye",
      variant: Buttons.Button.Variant.TOOLBAR,
      title: i18nString3(UIStrings3.focusSelectedFunction),
      jslogContext: "profile-view.focus-selected-function",
      disabled: !this.#isNodeSelected
    }}
                       @click=${this.focusClicked.bind(this)}
                       ?hidden=${isFlame}
                       ${ref2((e) => {
      this.focusButton = e;
    })}>
      </devtools-button>
      <devtools-button .data=${{
      iconName: "cross",
      variant: Buttons.Button.Variant.TOOLBAR,
      title: i18nString3(UIStrings3.excludeSelectedFunction),
      jslogContext: "profile-view.exclude-selected-function",
      disabled: !this.#isNodeSelected
    }}
                       @click=${this.excludeClicked.bind(this)}
                       ?hidden=${isFlame}
                       ${ref2((e) => {
      this.excludeButton = e;
    })}>
      </devtools-button>
      <devtools-button .data=${{
      iconName: "refresh",
      variant: Buttons.Button.Variant.TOOLBAR,
      title: i18nString3(UIStrings3.restoreAllFunctions),
      jslogContext: "profile-view.restore-all-functions",
      disabled: !this.#isResetEnabled
    }}
                       @click=${this.resetClicked.bind(this)}
                       ?hidden=${isFlame}
                       ${ref2((e) => {
      this.resetButton = e;
    })}>
        </devtools-button>
      <span ${ref2((e) => {
      this.selectedSizeText = e;
    })}>
        ${this.#selectedSize !== null ? i18nString3(UIStrings3.selectedSizeS, { PH1: i18n7.ByteUtilities.bytesToString(this.#selectedSize) }) : nothing}
      </span>`;
  }
  onIdsRangeChanged(event) {
    const { minId, maxId } = event.data;
    this.#selectedSize = event.data.size;
    this.#minId = minId;
    this.#maxId = maxId;
    this.performUpdate();
  }
  setSelectionRange(minId, maxId) {
    const profileData = convertToSamplingHeapProfile(this.profileHeader);
    const profile = new SamplingHeapProfileModel(profileData, minId, maxId);
    this.adjustedTotal = profile.total;
    this.setProfile(profile);
  }
  onStatsUpdate(event) {
    const profile = event.data;
    if (!this.totalTime) {
      this.timestamps = [];
      this.sizes = [];
      this.max = [];
      this.ordinals = [];
      this.totalTime = 3e4;
      this.lastOrdinal = 0;
    }
    this.sizes.fill(0);
    this.sizes.push(0);
    this.timestamps.push(Date.now());
    this.ordinals.push(this.lastOrdinal + 1);
    for (const sample of profile?.samples ?? []) {
      this.lastOrdinal = Math.max(this.lastOrdinal, sample.ordinal);
      const bucket = Platform6.ArrayUtilities.upperBound(
        this.ordinals,
        sample.ordinal,
        Platform6.ArrayUtilities.DEFAULT_COMPARATOR
      ) - 1;
      this.sizes[bucket] += sample.size;
    }
    this.max.push(this.sizes[this.sizes.length - 1]);
    const lastTimestamp = this.timestamps[this.timestamps.length - 1];
    if (lastTimestamp - this.timestamps[0] > this.totalTime) {
      this.totalTime *= 2;
    }
    this.performUpdate();
  }
  columnHeader(columnId) {
    switch (columnId) {
      case "self":
        return i18nString3(UIStrings3.selfSizeBytes);
      case "total":
        return i18nString3(UIStrings3.totalSizeBytes);
    }
    return Common6.UIString.LocalizedEmptyString;
  }
  createFlameChartDataProvider() {
    return new HeapFlameChartDataProvider(
      this.profile(),
      this.profileHeader.heapProfilerModel()
    );
  }
  static buildPopoverTable(popoverInfo) {
    return html4`<table>
      ${popoverInfo.map((entry) => html4`
        <tr>
          <td>${entry.title}</td>
          <td>${entry.value}</td>
        </tr>
      `)}
    </table>`;
  }
  setProfile(profile) {
    this.profileInternal = profile;
    this.bottomUpProfileDataGridTree = null;
    this.topDownProfileDataGridTree = null;
    this.changeView();
    this.refresh();
  }
  profile() {
    return this.profileInternal;
  }
  initialize() {
    this.viewType = Common6.Settings.Settings.instance().createSetting("profile-view", "Heavy" /* HEAVY */);
    this.changeView();
  }
  selectRange(timeLeft, timeRight) {
    this.#range = { left: timeLeft, right: timeRight };
    this.performUpdate();
  }
  getBottomUpProfileDataGridTree() {
    if (!this.searchableViewInternal) {
      return void 0;
    }
    if (!this.bottomUpProfileDataGridTree) {
      this.bottomUpProfileDataGridTree = new BottomUpProfileDataGridTree(
        nodeFormatter,
        this.searchableViewInternal,
        this.profileInternal.root,
        this.adjustedTotal
      );
    }
    return this.bottomUpProfileDataGridTree;
  }
  getTopDownProfileDataGridTree() {
    if (!this.searchableViewInternal) {
      return void 0;
    }
    if (!this.topDownProfileDataGridTree) {
      this.topDownProfileDataGridTree = new TopDownProfileDataGridTree(
        nodeFormatter,
        this.searchableViewInternal,
        this.profileInternal.root,
        this.adjustedTotal
      );
    }
    return this.topDownProfileDataGridTree;
  }
  populateContextMenu(contextMenu, node) {
    const heapProfilerModel = this.profileHeader.heapProfilerModel();
    const target = heapProfilerModel ? heapProfilerModel.target() : null;
    const tempLinkifier = new Components.Linkifier.Linkifier();
    const linkElement = tempLinkifier.maybeLinkifyConsoleCallFrame(target, node.profileNode.callFrame);
    if (linkElement) {
      contextMenu.appendApplicableItems(linkElement);
    }
    tempLinkifier.dispose();
  }
  willHide() {
    super.willHide();
    this.currentSearchResultIndex = -1;
  }
  refresh() {
    if (!this.profileDataGridTree) {
      return;
    }
    this.performUpdate();
  }
  refreshVisibleData() {
    this.performUpdate();
  }
  searchableView() {
    return this.searchableViewInternal || null;
  }
  supportsCaseSensitiveSearch() {
    return true;
  }
  supportsWholeWordSearch() {
    return false;
  }
  supportsRegexSearch() {
    return false;
  }
  onSearchCanceled() {
    if (this.viewType.get() === "Flame" /* FLAME */) {
      this.#viewOutput.onSearchCanceled?.();
    } else if (this.profileDataGridTree) {
      this.profileDataGridTree.onSearchCanceled();
    }
    this.refresh();
  }
  performSearch(searchConfig, shouldJump, jumpBackwards) {
    if (this.viewType.get() !== "Flame" /* FLAME */ && this.profileDataGridTree) {
      this.profileDataGridTree.performSearch(searchConfig, shouldJump, jumpBackwards);
      if (this.profileDataGridTree.deepSearch) {
        for (const match of this.profileDataGridTree.searchResults) {
          let parent = match.profileNode.parent;
          while (parent && !(parent instanceof ProfileDataGridTree)) {
            parent.expanded = true;
            parent = parent.parent;
          }
        }
      }
      this.refresh();
    } else if (this.viewType.get() === "Flame" /* FLAME */) {
      this.#viewOutput.performSearch?.(searchConfig, shouldJump, jumpBackwards);
      this.refresh();
    }
  }
  jumpToNextSearchResult() {
    if (this.viewType.get() !== "Flame" /* FLAME */ && this.profileDataGridTree) {
      if (!this.profileDataGridTree.searchResults?.length) {
        return;
      }
      this.profileDataGridTree.searchResultIndex = (this.profileDataGridTree.searchResultIndex + 1) % this.profileDataGridTree.searchResults.length;
      this.searchableViewInternal.updateCurrentMatchIndex(this.profileDataGridTree.searchResultIndex);
      this.refresh();
    } else if (this.viewType.get() === "Flame" /* FLAME */) {
      this.#viewOutput.jumpToNextSearchResult?.();
    }
  }
  jumpToPreviousSearchResult() {
    if (this.viewType.get() !== "Flame" /* FLAME */ && this.profileDataGridTree) {
      if (!this.profileDataGridTree.searchResults?.length) {
        return;
      }
      this.profileDataGridTree.searchResultIndex = (this.profileDataGridTree.searchResultIndex - 1 + this.profileDataGridTree.searchResults.length) % this.profileDataGridTree.searchResults.length;
      this.searchableViewInternal.updateCurrentMatchIndex(this.profileDataGridTree.searchResultIndex);
      this.refresh();
    } else if (this.viewType.get() === "Flame" /* FLAME */) {
      this.#viewOutput.jumpToPreviousSearchResult?.();
    }
  }
  linkifier() {
    return this.linkifierInternal;
  }
  ensureFlameChartCreated() {
    if (this.dataProvider || !this.searchableViewInternal) {
      return;
    }
    this.dataProvider = this.createFlameChartDataProvider();
  }
  async onEntryInvoked(entryIndex) {
    if (!this.dataProvider) {
      return;
    }
    const node = this.dataProvider.entryNodes[entryIndex];
    const debuggerModel = this.profileHeader.debuggerModel;
    if (!node || !node.scriptId || !debuggerModel) {
      return;
    }
    const script = debuggerModel.scriptForId(node.scriptId);
    if (!script) {
      return;
    }
    const location = debuggerModel.createRawLocation(script, node.lineNumber, node.columnNumber);
    const uiLocation = await Bindings2.DebuggerWorkspaceBinding.DebuggerWorkspaceBinding.instance().rawLocationToUILocation(location);
    void Common6.Revealer.reveal(uiLocation);
  }
  changeView(e) {
    if (!this.profileInternal) {
      return;
    }
    if (e) {
      const select = e.target;
      this.viewType.set(select.value);
    }
    this.#selectedNode = null;
    this.#isNodeSelected = false;
    this.performUpdate();
  }
  nodeSelected(selected) {
    this.#isNodeSelected = selected;
    this.performUpdate();
  }
  focusClicked() {
    if (!this.#selectedNode) {
      return;
    }
    this.#isResetEnabled = true;
    this.performUpdate();
    this.resetButton?.focus();
    if (this.profileDataGridTree) {
      this.profileDataGridTree.focus(this.#selectedNode);
    }
    this.refresh();
    this.refreshVisibleData();
    Host.userMetrics.actionTaken(Host.UserMetrics.Action.CpuProfileNodeFocused);
  }
  excludeClicked() {
    const selectedNode = this.#selectedNode;
    if (!selectedNode) {
      return;
    }
    this.#isResetEnabled = true;
    this.performUpdate();
    this.resetButton?.focus();
    this.#selectedNode = null;
    this.nodeSelected(false);
    if (this.profileDataGridTree) {
      this.profileDataGridTree.exclude(selectedNode);
    }
    this.refresh();
    this.refreshVisibleData();
    Host.userMetrics.actionTaken(Host.UserMetrics.Action.CpuProfileNodeExcluded);
  }
  resetClicked() {
    this.viewSelectComboBox?.focus();
    this.#isResetEnabled = false;
    this.#selectedNode = null;
    this.#isNodeSelected = false;
    this.performUpdate();
    if (this.profileDataGridTree) {
      this.profileDataGridTree.restore();
    }
    this.linkifierInternal.reset();
    this.refresh();
    this.refreshVisibleData();
  }
  performUpdate() {
    const currentViewType = this.viewType ? this.viewType.get() : null;
    if (currentViewType && currentViewType !== this.#lastAppliedViewType) {
      this.searchableViewInternal?.closeSearch();
      switch (currentViewType) {
        case "Flame" /* FLAME */:
          this.ensureFlameChartCreated();
          break;
        case "Tree" /* TREE */:
          this.profileDataGridTree = this.getTopDownProfileDataGridTree();
          break;
        case "Heavy" /* HEAVY */:
          this.profileDataGridTree = this.getBottomUpProfileDataGridTree();
          break;
      }
      const initialized = currentViewType === "Flame" /* FLAME */ ? !!this.dataProvider : !!this.profileDataGridTree;
      if (initialized) {
        this.#lastAppliedViewType = currentViewType;
      }
    }
    const isFlame = currentViewType === "Flame" /* FLAME */;
    if (this.focusButton) {
      this.focusButton.hidden = isFlame;
      this.focusButton.disabled = !this.#isNodeSelected;
    }
    if (this.excludeButton) {
      this.excludeButton.hidden = isFlame;
      this.excludeButton.disabled = !this.#isNodeSelected;
    }
    if (this.resetButton) {
      this.resetButton.hidden = isFlame;
      this.resetButton.disabled = !this.#isResetEnabled;
    }
    if (this.#selectedSize !== null && this.selectedSizeText) {
      this.selectedSizeText.textContent = i18nString3(UIStrings3.selectedSizeS, { PH1: i18n7.ByteUtilities.bytesToString(this.#selectedSize) });
    }
    if (this.#minId !== null && this.#maxId !== null) {
      const rangeChanged = !this.#lastAppliedRange || this.#lastAppliedRange.minId !== this.#minId || this.#lastAppliedRange.maxId !== this.#maxId;
      if (rangeChanged) {
        this.setSelectionRange(this.#minId, this.#maxId);
        this.#lastAppliedRange = { minId: this.#minId, maxId: this.#maxId };
      }
    }
    if (this.sizes.length > 0) {
      const samples = {
        sizes: this.sizes,
        max: this.max,
        ids: this.ordinals,
        timestamps: this.timestamps,
        totalTime: this.totalTime
      };
      this.timelineOverview.setSamples(samples);
    }
    const input = {
      timelineOverview: this.timelineOverview,
      searchable: this,
      hasTemporaryView: this.profileType.hasTemporaryView(),
      viewType: currentViewType,
      range: this.#range,
      profileDataGridTree: this.profileDataGridTree,
      selectedNode: this.#selectedNode,
      nodeFormatter,
      columnHeader: this.columnHeader.bind(this),
      searchableView: this.searchableViewInternal,
      dataProvider: this.dataProvider,
      target: this.profileHeader.heapProfilerModel()?.target() ?? null,
      onExpand: (node) => {
        node.expanded = true;
        node.populate();
        this.refresh();
      },
      onCollapse: (node) => {
        node.expanded = false;
        this.refresh();
      },
      onSelect: (node) => {
        this.#selectedNode = node;
        this.nodeSelected(true);
      },
      onDeselect: () => {
        this.#selectedNode = null;
        this.nodeSelected(false);
      },
      onContextMenu: (event, node) => {
        this.populateContextMenu(event.detail, node);
      },
      onSearchableViewMount: (widget6) => {
        if (this.searchableViewInternal !== widget6) {
          this.searchableViewInternal = widget6;
          this.requestUpdate();
        }
      },
      onFlameChartEntryInvoked: (entryIndex) => {
        void this.onEntryInvoked(entryIndex);
      }
    };
    this.#view(input, this.#viewOutput, this.contentElement);
  }
};
var SamplingHeapProfileTypeBaseBase = Common6.ObjectWrapper.eventMixin(
  ProfileType
);
var SamplingHeapProfileTypeBase = class extends SamplingHeapProfileTypeBaseBase {
  recording;
  clearedDuringRecording;
  constructor(typeId, description) {
    super(typeId, description);
    this.recording = false;
    this.clearedDuringRecording = false;
  }
  profileBeingRecorded() {
    return super.profileBeingRecorded();
  }
  typeName() {
    return "Heap";
  }
  fileExtension() {
    return ".heapprofile";
  }
  get buttonTooltip() {
    return this.recording ? i18nString3(UIStrings3.stopHeapProfiling) : i18nString3(UIStrings3.startHeapProfiling);
  }
  buttonClicked() {
    if (this.recording) {
      void this.stopRecordingProfile();
    } else {
      void this.startRecordingProfile();
    }
    return this.recording;
  }
  async startRecordingProfile() {
    const heapProfilerModel = UI5.Context.Context.instance().flavor(SDK2.HeapProfilerModel.HeapProfilerModel);
    if (this.profileBeingRecorded() || !heapProfilerModel) {
      return;
    }
    const profileHeader = new SamplingHeapProfileHeader(heapProfilerModel, this);
    this.setProfileBeingRecorded(profileHeader);
    this.addProfile(profileHeader);
    profileHeader.updateStatus(i18nString3(UIStrings3.recording));
    const warnings = [i18nString3(UIStrings3.heapProfilerIsRecording)];
    UI5.InspectorView.InspectorView.instance().setPanelWarnings("heap-profiler", warnings);
    this.recording = true;
    this.startSampling();
  }
  async stopRecordingProfile() {
    this.recording = false;
    const recordedProfile = this.profileBeingRecorded();
    if (!recordedProfile?.heapProfilerModel()) {
      return;
    }
    recordedProfile.updateStatus(i18nString3(UIStrings3.stopping));
    const profile = await this.stopSampling();
    if (recordedProfile) {
      console.assert(profile !== void 0);
      recordedProfile.setProtocolProfile(profile);
      recordedProfile.updateStatus("");
      this.setProfileBeingRecorded(null);
    }
    UI5.InspectorView.InspectorView.instance().setPanelWarnings("heap-profiler", []);
    const wasClearedDuringRecording = this.clearedDuringRecording;
    this.clearedDuringRecording = false;
    if (wasClearedDuringRecording) {
      return;
    }
    this.dispatchEventToListeners("profile-complete" /* PROFILE_COMPLETE */, recordedProfile);
  }
  createProfileLoadedFromFile(title) {
    return new SamplingHeapProfileHeader(null, this, title);
  }
  profileBeingRecordedRemoved() {
    this.clearedDuringRecording = true;
    void this.stopRecordingProfile();
  }
  startSampling() {
    throw new Error("Not implemented");
  }
  stopSampling() {
    throw new Error("Not implemented");
  }
};
var samplingHeapProfileTypeInstance;
var SamplingHeapProfileType = class _SamplingHeapProfileType extends SamplingHeapProfileTypeBase {
  updateTimer;
  updateIntervalMs;
  #recordTimelineSetting;
  customContentInternal = null;
  constructor() {
    super(_SamplingHeapProfileType.TypeId, i18nString3(UIStrings3.allocationSampling));
    if (!samplingHeapProfileTypeInstance) {
      samplingHeapProfileTypeInstance = this;
    }
    this.updateTimer = 0;
    this.updateIntervalMs = 200;
    this.#recordTimelineSetting = Common6.Settings.Settings.instance().createSetting("record-sampling-heap-profiler-timeline", false);
  }
  static get instance() {
    return samplingHeapProfileTypeInstance;
  }
  get treeItemTitle() {
    return i18nString3(UIStrings3.samplingProfiles);
  }
  get description() {
    return i18nString3(UIStrings3.recordMemoryAllocations);
  }
  hasTemporaryView() {
    return this.#recordTimelineSetting.get();
  }
  customContent() {
    if (!this.customContentInternal) {
      const checkboxSetting = SettingsUI.SettingsUI.createSettingCheckbox(
        i18nString3(UIStrings3.samplingHeapProfilerTimeline),
        this.#recordTimelineSetting
      );
      this.customContentInternal = checkboxSetting;
      checkboxSetting.setAttribute(
        "jslog",
        `${VisualLogging3.toggle("record-sampling-heap-profiler-timeline").track({ click: true })}`
      );
    }
    return this.customContentInternal;
  }
  setCustomContentEnabled(enable) {
    if (this.customContentInternal) {
      this.customContentInternal.disabled = !enable;
    }
  }
  startSampling() {
    const heapProfilerModel = this.obtainRecordingProfile();
    if (!heapProfilerModel) {
      return;
    }
    void heapProfilerModel.startSampling();
    if (this.#recordTimelineSetting.get()) {
      this.updateTimer = window.setTimeout(() => {
        void this.updateStats();
      }, this.updateIntervalMs);
    }
  }
  obtainRecordingProfile() {
    const recordingProfile = this.profileBeingRecorded();
    if (recordingProfile) {
      const heapProfilerModel = recordingProfile.heapProfilerModel();
      return heapProfilerModel;
    }
    return null;
  }
  async stopSampling() {
    window.clearTimeout(this.updateTimer);
    this.updateTimer = 0;
    this.dispatchEventToListeners(_SamplingHeapProfileType.Events.RECORDING_STOPPED);
    const heapProfilerModel = this.obtainRecordingProfile();
    if (!heapProfilerModel) {
      throw new Error("No heap profiler model");
    }
    const samplingProfile = await heapProfilerModel.stopSampling();
    if (!samplingProfile) {
      throw new Error("No sampling profile found");
    }
    return samplingProfile;
  }
  async updateStats() {
    const heapProfilerModel = this.obtainRecordingProfile();
    if (!heapProfilerModel) {
      return;
    }
    const profile = await heapProfilerModel.getSamplingProfile();
    if (!this.updateTimer) {
      return;
    }
    this.dispatchEventToListeners(_SamplingHeapProfileType.Events.STATS_UPDATE, profile);
    this.updateTimer = window.setTimeout(() => {
      void this.updateStats();
    }, this.updateIntervalMs);
  }
  // eslint-disable-next-line @typescript-eslint/naming-convention
  static TypeId = "SamplingHeap";
};
((SamplingHeapProfileType2) => {
  let Events4;
  ((Events5) => {
    Events5["RECORDING_STOPPED"] = "RecordingStopped";
    Events5["STATS_UPDATE"] = "StatsUpdate";
  })(Events4 = SamplingHeapProfileType2.Events || (SamplingHeapProfileType2.Events = {}));
})(SamplingHeapProfileType || (SamplingHeapProfileType = {}));
var SamplingHeapProfileHeader = class extends WritableProfileHeader {
  heapProfilerModelInternal;
  protocolProfileInternal;
  constructor(heapProfilerModel, type, title) {
    super(
      heapProfilerModel?.debuggerModel() ?? null,
      type,
      title || i18nString3(UIStrings3.profileD, { PH1: type.nextProfileUid() })
    );
    this.heapProfilerModelInternal = heapProfilerModel;
    this.protocolProfileInternal = {
      head: {
        callFrame: {
          functionName: "",
          scriptId: "",
          url: "",
          lineNumber: 0,
          columnNumber: 0
        },
        children: [],
        selfSize: 0,
        id: 0
      },
      samples: [],
      startTime: 0,
      endTime: 0,
      nodes: []
    };
  }
  protocolProfile() {
    return this.protocolProfileInternal;
  }
  heapProfilerModel() {
    return this.heapProfilerModelInternal;
  }
  profileType() {
    return super.profileType();
  }
};
var SamplingHeapProfileNode = class extends CPUProfile.ProfileTreeModel.ProfileNode {
  self;
  constructor(node) {
    const legacyNode = node;
    const callFrame = node.callFrame || {
      functionName: legacyNode.functionName,
      scriptId: legacyNode.scriptId,
      url: legacyNode.url,
      lineNumber: legacyNode.lineNumber - 1,
      columnNumber: legacyNode.columnNumber - 1
    };
    super(callFrame);
    this.self = node.selfSize;
  }
};
var SamplingHeapProfileModel = class extends CPUProfile.ProfileTreeModel.ProfileTreeModel {
  constructor(profile, minOrdinal, maxOrdinal) {
    super();
    let nodeIdToSizeMap = null;
    if (minOrdinal || maxOrdinal) {
      nodeIdToSizeMap = /* @__PURE__ */ new Map();
      minOrdinal = minOrdinal || 0;
      maxOrdinal = maxOrdinal || Infinity;
      for (const sample of profile.samples) {
        if (sample.ordinal < minOrdinal || sample.ordinal > maxOrdinal) {
          continue;
        }
        const size = nodeIdToSizeMap.get(sample.nodeId) || 0;
        nodeIdToSizeMap.set(sample.nodeId, size + sample.size);
      }
    }
    this.initialize(translateProfileTree(profile.head));
    function translateProfileTree(root) {
      const resultRoot = new SamplingHeapProfileNode(root);
      const sourceNodeStack = [root];
      const targetNodeStack = [resultRoot];
      while (sourceNodeStack.length) {
        const sourceNode = sourceNodeStack.pop();
        const targetNode = targetNodeStack.pop();
        targetNode.children = sourceNode.children.map((child) => {
          const targetChild = new SamplingHeapProfileNode(child);
          if (nodeIdToSizeMap) {
            targetChild.self = nodeIdToSizeMap.get(child.id) || 0;
          }
          return targetChild;
        });
        sourceNodeStack.push(...sourceNode.children);
        targetNodeStack.push(...targetNode.children);
      }
      pruneEmptyBranches(resultRoot);
      return resultRoot;
    }
    function pruneEmptyBranches(node) {
      node.children = node.children.filter(pruneEmptyBranches);
      return Boolean(node.children.length || node.self);
    }
  }
};
var NodeFormatter = class {
  #formattedValueCache = /* @__PURE__ */ new Map();
  #formattedValueAccessibleTextCache = /* @__PURE__ */ new Map();
  #formattedPercentCache = /* @__PURE__ */ new Map();
  formatValue(value2) {
    let result = this.#formattedValueCache.get(value2);
    if (!result) {
      result = i18n7.ByteUtilities.bytesToString(value2);
      this.#formattedValueCache.set(value2, result);
    }
    return result;
  }
  formatValueAccessibleText(value2) {
    let result = this.#formattedValueAccessibleTextCache.get(value2);
    if (!result) {
      result = i18nString3(UIStrings3.sBytes, { PH1: value2 });
      this.#formattedValueAccessibleTextCache.set(value2, result);
    }
    return result;
  }
  formatPercent(value2, _node) {
    let result = this.#formattedPercentCache.get(value2);
    if (!result) {
      result = i18nString3(UIStrings3.formatPercent, { PH1: value2.toFixed(2) });
      this.#formattedPercentCache.set(value2, result);
    }
    return result;
  }
};
var nodeFormatter = new NodeFormatter();
var HeapFlameChartDataProvider = class extends ProfileFlameChartDataProvider {
  profile;
  heapProfilerModel;
  constructor(profile, heapProfilerModel) {
    super();
    this.profile = profile;
    this.heapProfilerModel = heapProfilerModel;
  }
  minimumBoundary() {
    return 0;
  }
  totalTime() {
    return this.profile.root.total;
  }
  entryHasDeoptReason(_entryIndex) {
    return false;
  }
  formatValue(value2, _precision) {
    return i18nString3(UIStrings3.skb, { PH1: Platform6.NumberUtilities.withThousandsSeparator(value2 / 1e3) });
  }
  calculateTimelineData() {
    function nodesCount(node) {
      return node.children.reduce((count2, node2) => count2 + nodesCount(node2), 1);
    }
    const count = nodesCount(this.profile.root);
    const entryNodes = new Array(count);
    const entryLevels = new Uint16Array(count);
    const entryTotalTimes = new Float32Array(count);
    const entryStartTimes = new Float64Array(count);
    let depth = 0;
    let maxDepth = 0;
    let position = 0;
    let index = 0;
    function addNode(node) {
      const start = position;
      entryNodes[index] = node;
      entryLevels[index] = depth;
      entryTotalTimes[index] = node.total;
      entryStartTimes[index] = position;
      ++index;
      ++depth;
      node.children.forEach(addNode);
      --depth;
      maxDepth = Math.max(maxDepth, depth);
      position = start + node.total;
    }
    addNode(this.profile.root);
    this.maxStackDepthInternal = maxDepth + 1;
    this.entryNodes = entryNodes;
    this.timelineDataInternal = PerfUI3.FlameChart.FlameChartTimelineData.create({ entryLevels, entryTotalTimes, entryStartTimes, groups: null });
    return this.timelineDataInternal;
  }
  preparePopoverElement(entryIndex) {
    const node = this.entryNodes[entryIndex];
    if (!node) {
      return null;
    }
    const popoverInfo = [];
    function pushRow(title, value2) {
      popoverInfo.push({ title, value: value2 });
    }
    pushRow(i18nString3(UIStrings3.name), UI5.UIUtils.beautifyFunctionName(node.functionName));
    pushRow(i18nString3(UIStrings3.selfSize), i18n7.ByteUtilities.bytesToString(node.self));
    pushRow(i18nString3(UIStrings3.totalSize), i18n7.ByteUtilities.bytesToString(node.total));
    const linkifier = new Components.Linkifier.Linkifier();
    const link = linkifier.maybeLinkifyConsoleCallFrame(
      this.heapProfilerModel ? this.heapProfilerModel.target() : null,
      node.callFrame
    );
    if (link) {
      pushRow(i18nString3(UIStrings3.url), link.textContent);
    }
    linkifier.dispose();
    return HeapProfileView.buildPopoverTable(popoverInfo);
  }
};

// ../../front_end/panels/profiler/HeapSnapshotView.ts
var HeapSnapshotView_exports = {};
__export(HeapSnapshotView_exports, {
  ALLOCATION_STACK_DEFAULT_VIEW: () => ALLOCATION_STACK_DEFAULT_VIEW,
  AllocationPerspective: () => AllocationPerspective,
  ComparisonPerspective: () => ComparisonPerspective,
  ContainmentPerspective: () => ContainmentPerspective,
  DEFAULT_VIEW: () => DEFAULT_VIEW7,
  HeapAllocationStackView: () => HeapAllocationStackView,
  HeapProfileHeader: () => HeapProfileHeader,
  HeapSnapshotProfileType: () => HeapSnapshotProfileType,
  HeapSnapshotProfileTypeEvents: () => HeapSnapshotProfileTypeEvents,
  HeapSnapshotStatisticsView: () => HeapSnapshotStatisticsView,
  HeapSnapshotView: () => HeapSnapshotView,
  Perspective: () => Perspective,
  PerspectiveType: () => PerspectiveType,
  STATISTICS_DEFAULT_VIEW: () => STATISTICS_DEFAULT_VIEW,
  StatisticsPerspective: () => StatisticsPerspective,
  SummaryPerspective: () => SummaryPerspective,
  TrackingHeapSnapshotProfileType: () => TrackingHeapSnapshotProfileType,
  TrackingHeapSnapshotProfileTypeEvents: () => TrackingHeapSnapshotProfileTypeEvents
});
import "../../ui/legacy/components/perf_ui/perf_ui.js";
import * as Common9 from "../../core/common/common.js";
import * as Host2 from "../../core/host/host.js";
import * as i18n15 from "../../core/i18n/i18n.js";
import * as Platform8 from "../../core/platform/platform.js";
import * as SDK4 from "../../core/sdk/sdk.js";
import * as Bindings3 from "../../models/bindings/bindings.js";
import * as HeapSnapshotModel5 from "../../models/heap_snapshot/heap_snapshot.js";
import * as Workspace2 from "../../models/workspace/workspace.js";
import * as DataGrid7 from "../../ui/legacy/components/data_grid/data_grid.js";
import * as ObjectUI from "../../ui/legacy/components/object_ui/object_ui.js";

// gen/front_end/ui/legacy/components/object_ui/objectValue.css.js
var objectValue_css_default = `/*
 * Copyright 2015 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

.value.object-value-node:hover {
  background-color: var(--sys-color-state-hover-on-subtle);
}

.object-value-function-prefix {
  color: var(--sys-color-token-attribute-value);
}

.object-value-function {
  font-style: italic;
}

.object-value-function.linkified:hover {
  background-color: var(--app-color-object-function-hover-background);
  cursor: pointer;
}

.object-value-number,
.object-value-boolean {
  color: var(--app-color-object-primitive);
}

.object-value-bigint {
  color: var(--sys-color-token-comment);
}

.object-value-string,
.object-value-regexp,
.object-value-symbol {
  white-space: pre;
  unicode-bidi: isolate;
  color: var(--sys-color-token-property-special);
}

.object-value-node {
  position: relative;
  vertical-align: baseline;
  color: var(--sys-color-token-variable);
  white-space: nowrap;
}

.object-value-null,
.object-value-undefined {
  color: var(--sys-color-state-disabled);
}

.object-value-unavailable {
  color: var(--sys-color-token-tag);
}

.object-value-calculate-value-button:hover {
  text-decoration: underline;
}

.object-properties-section-custom-section {
  display: inline-flex;
  flex-direction: column;
}

.object-properties-section .object-description {
  color: var(--sys-color-token-subtle);
}

.value .object-properties-preview {
  white-space: nowrap;
}

.name {
  color: var(--sys-color-token-tag);
  flex-shrink: 0;
  unicode-bidi: isolate;
}

.object-properties-preview .name {
  color: var(--sys-color-token-subtle);
}

@media (forced-colors: active) {
  .object-value-calculate-value-button:hover {
    forced-color-adjust: none;
    color: Highlight;
  }
}

/*# sourceURL=${import.meta.resolve("./objectValue.css")} */`;

// ../../front_end/panels/profiler/HeapSnapshotView.ts
import * as SettingsUI3 from "../../ui/legacy/components/settings_ui/settings_ui.js";
import * as Components3 from "../../ui/legacy/components/utils/utils.js";
import * as UI8 from "../../ui/legacy/legacy.js";
import * as Lit2 from "../../ui/lit/lit.js";
import * as VisualLogging5 from "../../ui/visual_logging/visual_logging.js";

// ../../front_end/panels/profiler/HeapSnapshotDataGrids.ts
var HeapSnapshotDataGrids_exports = {};
__export(HeapSnapshotDataGrids_exports, {
  AllocationDataGrid: () => AllocationDataGrid,
  HeapSnapshotConstructorsDataGrid: () => HeapSnapshotConstructorsDataGrid,
  HeapSnapshotContainmentDataGrid: () => HeapSnapshotContainmentDataGrid,
  HeapSnapshotDiffDataGrid: () => HeapSnapshotDiffDataGrid,
  HeapSnapshotRetainmentDataGrid: () => HeapSnapshotRetainmentDataGrid,
  HeapSnapshotRetainmentDataGridEvents: () => HeapSnapshotRetainmentDataGridEvents,
  HeapSnapshotSortableDataGrid: () => HeapSnapshotSortableDataGrid,
  HeapSnapshotSortableDataGridEvents: () => HeapSnapshotSortableDataGridEvents,
  HeapSnapshotViewportDataGrid: () => HeapSnapshotViewportDataGrid
});
import * as Common8 from "../../core/common/common.js";
import * as i18n13 from "../../core/i18n/i18n.js";
import * as HeapSnapshotModel3 from "../../models/heap_snapshot/heap_snapshot.js";
import * as DataGrid5 from "../../ui/legacy/components/data_grid/data_grid.js";
import * as UI7 from "../../ui/legacy/legacy.js";

// ../../front_end/panels/profiler/HeapSnapshotGridNodes.ts
var HeapSnapshotGridNodes_exports = {};
__export(HeapSnapshotGridNodes_exports, {
  AllocationGridNode: () => AllocationGridNode,
  DEFAULT_VIEW: () => DEFAULT_VIEW6,
  HeapSnapshotConstructorNode: () => HeapSnapshotConstructorNode,
  HeapSnapshotDiffNode: () => HeapSnapshotDiffNode,
  HeapSnapshotDiffNodesProvider: () => HeapSnapshotDiffNodesProvider,
  HeapSnapshotGenericObjectNode: () => HeapSnapshotGenericObjectNode,
  HeapSnapshotGridNode: () => HeapSnapshotGridNode,
  HeapSnapshotInstanceNode: () => HeapSnapshotInstanceNode,
  HeapSnapshotObjectNode: () => HeapSnapshotObjectNode,
  HeapSnapshotRetainingObjectNode: () => HeapSnapshotRetainingObjectNode
});
import "../../ui/kit/kit.js";
import * as Common7 from "../../core/common/common.js";
import * as i18n11 from "../../core/i18n/i18n.js";
import * as Platform7 from "../../core/platform/platform.js";
import * as SDK3 from "../../core/sdk/sdk.js";
import * as HeapSnapshotModel from "../../models/heap_snapshot/heap_snapshot.js";
import * as DataGrid3 from "../../ui/legacy/components/data_grid/data_grid.js";
import * as Components2 from "../../ui/legacy/components/utils/utils.js";
import * as UI6 from "../../ui/legacy/legacy.js";
import { Directives as Directives4, html as html6, nothing as nothing3, render as render6 } from "../../ui/lit/lit.js";
import * as VisualLogging4 from "../../ui/visual_logging/visual_logging.js";

// ../../front_end/panels/profiler/ShowMoreDataGridNode.ts
var ShowMoreDataGridNode_exports = {};
__export(ShowMoreDataGridNode_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW5,
  ShowMoreDataGridNode: () => ShowMoreDataGridNode
});
import * as i18n9 from "../../core/i18n/i18n.js";
import * as Buttons2 from "../../ui/components/buttons/buttons.js";
import * as DataGrid from "../../ui/legacy/components/data_grid/data_grid.js";
import { html as html5, nothing as nothing2, render as render5 } from "../../ui/lit/lit.js";
var UIStrings4 = {
  /**
   * @description Button label in a datagrid to show more rows before the current position.
   * @example {5} PH1
   */
  showDBefore: "Show {PH1} before",
  /**
   * @description Button label in a datagrid to show more rows after the current position.
   * @example {5} PH1
   */
  showDAfter: "Show {PH1} after",
  /**
   * @description Button label in a datagrid to show all remaining hidden rows.
   * @example {50} PH1
   */
  showAllD: "Show all {PH1}"
};
var str_4 = i18n9.i18n.registerUIStrings("panels/profiler/ShowMoreDataGridNode.ts", UIStrings4);
var i18nString4 = i18n9.i18n.getLocalizedString.bind(void 0, str_4);
var showNextLabel = (chunkSize) => i18nString4(UIStrings4.showDBefore, { PH1: chunkSize });
var showAllLabel = (totalSize) => i18nString4(UIStrings4.showAllD, { PH1: totalSize });
var showLastLabel = (chunkSize) => i18nString4(UIStrings4.showDAfter, { PH1: chunkSize });
var DEFAULT_VIEW5 = (input, _output, target) => {
  if (!input.showButtons) {
    render5(nothing2, target, { container: { classes: ["show-more"] } });
    return;
  }
  const attributes = input.indent ? { style: `padding-left: ${input.indent}px` } : {};
  const hasMultipleChunks = input.totalSize > input.chunkSize;
  render5(
    html5`
    <devtools-button
        .variant=${Buttons2.Button.Variant.OUTLINED}
        .jslogContext=${"show-more"}
        ?hidden=${!hasMultipleChunks}
        @click=${input.onShowNextChunk}>
      ${showNextLabel(input.chunkSize)}
    </devtools-button>
    <devtools-button
        .variant=${Buttons2.Button.Variant.OUTLINED}
        .jslogContext=${"show-all"}
        @click=${input.onShowAll}>
      ${showAllLabel(input.totalSize)}
    </devtools-button>
    <devtools-button
        .variant=${Buttons2.Button.Variant.OUTLINED}
        .jslogContext=${"show-more"}
        ?hidden=${!hasMultipleChunks}
        @click=${input.onShowLastChunk}>
      ${showLastLabel(input.chunkSize)}
    </devtools-button>`,
    target,
    { container: { classes: ["show-more"], attributes } }
  );
};
var ShowMoreDataGridNode = class extends DataGrid.DataGrid.DataGridNode {
  #callback;
  #startPosition;
  #endPosition;
  #chunkSize;
  selectable;
  #view;
  #buttonsCell = null;
  constructor(callback, startPosition, endPosition, chunkSize, view = DEFAULT_VIEW5) {
    super({ summaryRow: true }, false);
    this.#callback = callback;
    this.#startPosition = startPosition;
    this.#endPosition = endPosition;
    this.#chunkSize = chunkSize;
    this.#view = view;
    this.selectable = false;
  }
  get showNext() {
    return { textContent: showNextLabel(this.#chunkSize), click: () => this.#showNextChunk() };
  }
  get showAll() {
    return { textContent: showAllLabel(this.#endPosition - this.#startPosition), click: () => this.#showAll() };
  }
  get showLast() {
    return { textContent: showLastLabel(this.#chunkSize), click: () => this.#showLastChunk() };
  }
  #showNextChunk() {
    void this.#callback(this.#startPosition, this.#startPosition + this.#chunkSize);
  }
  #showAll() {
    void this.#callback(this.#startPosition, this.#endPosition);
  }
  #showLastChunk() {
    void this.#callback(this.#endPosition - this.#chunkSize, this.#endPosition);
  }
  #renderCell(cell, showButtons) {
    const input = {
      showButtons,
      indent: this.dataGrid ? this.depth * this.dataGrid.indentWidth : 0,
      chunkSize: this.#chunkSize,
      totalSize: this.#endPosition - this.#startPosition,
      onShowNextChunk: this.#showNextChunk.bind(this),
      onShowAll: this.#showAll.bind(this),
      onShowLastChunk: this.#showLastChunk.bind(this)
    };
    this.#view(input, void 0, cell);
  }
  #updateLabels() {
    if (this.#buttonsCell) {
      this.#renderCell(this.#buttonsCell, true);
    }
  }
  createCells(element) {
    this.#buttonsCell = null;
    super.createCells(element);
  }
  createCell(columnIdentifier) {
    const cell = this.createTD(columnIdentifier);
    const showButtons = !this.#buttonsCell;
    if (showButtons) {
      this.#buttonsCell = cell;
    }
    this.#renderCell(cell, showButtons);
    return cell;
  }
  setStartPosition(from) {
    this.#startPosition = from;
    this.#updateLabels();
  }
  setEndPosition(to) {
    this.#endPosition = to;
    this.#updateLabels();
  }
  nodeSelfHeight() {
    return 40;
  }
  dispose() {
  }
};

// ../../front_end/panels/profiler/HeapSnapshotGridNodes.ts
var UIStrings5 = {
  /**
   * @description Accessible name template combining a numeric value and its percentage (e.g. "1,613,680, 44%").
   * @example {1 613 680} PH1
   * @example {44 %} PH2
   */
  genericStringsTwoPlaceholders: "{PH1}, {PH2}",
  /**
   * @description Display text for internal array objects without a constructor name in heap snapshot trees.
   */
  internalArray: "(internal array)[]",
  /**
   * @description Tooltip for an icon indicating that an object is reachable from the global window object.
   */
  userObjectReachableFromWindow: "User object reachable from window",
  /**
   * @description Tooltip for an icon indicating that a DOM node is detached from the DOM tree.
   */
  detachedFromDomTree: "Detached from DOM tree",
  /**
   * @description Text displayed when a preview for a heap snapshot object cannot be retrieved.
   */
  previewIsNotAvailable: "Preview isn\u2019t available",
  /**
   * @description Context menu item to reveal the selected object in the summary perspective.
   */
  revealInSummaryView: "Reveal in summary view",
  /**
   * @description Title of the perspective showing objects grouped by constructor.
   */
  summary: "Summary",
  /**
   * @description Context menu item to reveal a specific object by name and snapshot ID in the summary perspective.
   * @example {SomeClassConstructor} PH1
   * @example {12345} PH2
   */
  revealObjectSWithIdSInSummary: 'Reveal object "{PH1}" with id @{PH2} in summary view',
  /**
   * @description Text to store an HTML element or JavaScript variable or expression result as a global variable.
   */
  storeAsGlobalVariable: "Store as global variable",
  /**
   * @description Context menu item to ignore a reference in the retainers view.
   */
  ignoreThisRetainer: "Ignore this retainer",
  /**
   * @description Text to undo the "Ignore this retainer" action.
   */
  stopIgnoringThisRetainer: "Stop ignoring this retainer",
  /**
   * @description Text indicating that a node has been ignored with the "Ignore this retainer" action.
   */
  ignored: "ignored",
  /**
   * @description Preposition used in object retaining paths to show containment relationships (e.g. "myProp in Object" or "HTMLDivElement in HTMLBodyElement").
   */
  inElement: "in",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#compiled-code.
   */
  compiledCodeSummary: "Internal data which V8 uses to run functions defined by JavaScript or WebAssembly",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#concatenated-string.
   */
  concatenatedStringSummary: "A string which represents the contents of two other strings joined together",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#system-context.
   */
  contextSummary: "An internal object containing variables from a JavaScript scope which may be needed by a function created within that scope",
  /**
   * @description A short description of the data type internal type DescriptorArray, which is described more fully at https://v8.dev/blog/fast-properties.
   */
  descriptorArraySummary: "A list of the property names used by a JavaScript Object",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#array.
   */
  internalArraySummary: "An internal array-like data structure (not a JavaScript Array)",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#internal-node.
   */
  internalNodeSummary: "An object allocated by a component other than V8, such as C++ objects defined by Blink",
  /**
   * @description A short description of the data type "system / Map" described at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#object-shape.
   */
  mapSummary: "An internal object representing the shape of a JavaScript Object (not a JavaScript Map)",
  /**
   * @description A short summary of the "(object elements)[]" described at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#array.
   */
  objectElementsSummary: "An internal object which stores the indexed properties in a JavaScript Object, such as the contents of an Array",
  /**
   * @description A short summary of the "(object properties)[]" described at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#array.
   */
  objectPropertiesSummary: "An internal object which stores the named properties in a JavaScript Object",
  /**
   * @description A short summary of the text at https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#sliced-string.
   */
  slicedStringSummary: "A string which represents some of the characters from another string",
  /**
   * @description Accessible text indicating the depth level of a row in a hierarchical datagrid.
   * @example {1} PH1
   */
  levelS: "Level {PH1}"
};
var str_5 = i18n11.i18n.registerUIStrings("panels/profiler/HeapSnapshotGridNodes.ts", UIStrings5);
var i18nString5 = i18n11.i18n.getLocalizedString.bind(void 0, str_5);
var { classMap, ifDefined, styleMap, until } = Directives4;
function renderValueCell(input) {
  return html6`<td class="numeric-column"
                  aria-label=${ifDefined(input.accessibleName)}
                  jslog=${VisualLogging4.tableCell("numeric-column").track({ click: true })}>${input.value === null ? nothing3 : input.percent ? html6`
      <div class="profile-multiple-values" aria-hidden="true">
        <span aria-hidden="true" title=${ifDefined(input.tooltip)}>${input.value}</span>
        <span class="percent-column" aria-hidden="true">${input.percent}</span>
      </div>` : html6`
      <div>
        <span title=${ifDefined(input.tooltip)}>${input.value}</span>
      </div>`}</td>`;
}
function renderSourceLink(sourceLink) {
  return html6`${until(
    sourceLink.then((link) => link ? html6`<span class="heap-object-source-link">${link}</span>` : nothing3),
    html6`<span class="heap-object-source-link"></span>`
  )}`;
}
function renderObjectCell(input) {
  const classes = {
    "source-code": true,
    "event-properties": true,
    "cycled-ancestor-node": input.isCycledWithAncestor,
    "unreachable-ancestor-node": input.isUnreachable
  };
  return html6`<td class="object-column disclosure"
                  style=${styleMap({ "padding-left": input.indent ? `${input.indent}px` : void 0 })}
                  jslog=${VisualLogging4.tableCell("object-column").track({ click: true })}>
    <div class=${classMap(classes)} style="overflow: visible;">
      ${input.prefix ? html6`
        <span class="property-name ${input.prefix.nameClass}">${input.prefix.name}</span><span class="grayed">${input.prefix.separator}</span>` : nothing3}
      <span class="value object-value-${input.valueStyle}">${input.value}</span>
      <span class="object-value-id">@${input.snapshotNodeId}</span>
      ${input.reachableFromWindow ? html6`
        <devtools-icon name="frame" class="heap-object-tag"
            title=${i18nString5(UIStrings5.userObjectReachableFromWindow)}></devtools-icon>` : nothing3}
      ${input.detachedFromDOMTree ? html6`
        <devtools-icon name="scissors" class="heap-object-tag"
            title=${i18nString5(UIStrings5.detachedFromDomTree)}></devtools-icon>` : nothing3}
      ${renderSourceLink(input.sourceLink)}
    </div>
  </td>`;
}
function renderTextCell(input) {
  const classes = {
    [`${input.columnId}-column`]: true,
    disclosure: input.disclosure,
    "numeric-column": input.numeric
  };
  return html6`<td class=${classMap(classes)}
                  style=${styleMap({ "padding-left": input.disclosure && input.indent ? `${input.indent}px` : void 0 })}
                  jslog=${VisualLogging4.tableCell().track({ click: true }).context(
    Platform7.StringUtilities.toKebabCase(input.columnId)
  )}>${input.text}${input.objectsCount !== null ? html6`
      <span class="objects-count">×${input.objectsCount}</span>` : nothing3}</td>`;
}
function renderAllocationNameCell(input) {
  const location = input.scriptLocation;
  return html6`<td class="name-column disclosure"
                  style=${styleMap({ "padding-left": input.indent ? `${input.indent}px` : void 0 })}
                  jslog=${VisualLogging4.tableCell().track({ click: true }).context("name")}>${location ? html6`<devtools-widget class="profile-node-file" ${UI6.Widget.widget(Components2.Linkifier.ScriptLocationLink, location)}></devtools-widget>` : nothing3}${input.name}</td>`;
}
function renderCell(input) {
  switch (input.type) {
    case "value":
      return renderValueCell(input);
    case "object":
      return renderObjectCell(input);
    case "text":
      return renderTextCell(input);
    case "allocation-name":
      return renderAllocationNameCell(input);
    default:
      Platform7.assertNever(input, `Unknown cell type: ${JSON.stringify(input)}`);
  }
}
var DEFAULT_VIEW6 = (input, _output, target) => {
  render6(
    input.cells.length === 0 ? nothing3 : html6`${input.cells.map(renderCell)}<td class="corner" aria-hidden="true"></td>`,
    target
  );
};
var HeapSnapshotGridNodeRawBase = class extends DataGrid3.DataGrid.DataGridNode {
};
var HeapSnapshotGridNodeBase = Common7.ObjectWrapper.eventMixin(
  HeapSnapshotGridNodeRawBase
);
var HeapSnapshotGridNode = class _HeapSnapshotGridNode extends HeapSnapshotGridNodeBase {
  dataGridInternal;
  instanceCount = 0;
  savedChildren = /* @__PURE__ */ new Map();
  /**
   * List of position ranges for all visible nodes: [startPos1, endPos1),...,[startPosN, endPosN)
   * Position is an item position in the provider.
   */
  retrievedChildrenRanges = [];
  providerObject = null;
  reachableFromWindow = false;
  populated;
  constructor(tree, hasChildren) {
    super(null, hasChildren);
    this.dataGridInternal = tree;
  }
  get name() {
    return void 0;
  }
  createProvider() {
    throw new Error("Not implemented.");
  }
  comparator() {
    throw new Error("Not implemented.");
  }
  getHash() {
    throw new Error("Not implemented.");
  }
  createChildNode(_item) {
    throw new Error("Not implemented.");
  }
  retainersDataSource() {
    return null;
  }
  provider() {
    if (!this.providerObject) {
      this.providerObject = this.createProvider();
    }
    return this.providerObject;
  }
  collapse() {
    super.collapse();
    this.dataGridInternal.updateVisibleNodes(true);
  }
  expand() {
    super.expand();
    this.dataGridInternal.updateVisibleNodes(true);
  }
  dispose() {
    if (this.providerObject) {
      this.providerObject.dispose();
    }
    for (let node = this.children[0]; node; node = node.traverseNextNode(true, this, true)) {
      node.dispose();
    }
  }
  queryObjectContent(_heapProfilerModel, _objectGroupName) {
    throw new Error("Not implemented.");
  }
  tryQueryObjectContent(_heapProfilerModel, _objectGroupName) {
    throw new Error("Not implemented.");
  }
  populateContextMenu(_contextMenu, _dataDisplayDelegate, _heapProfilerModel) {
  }
  toPercentString(num) {
    return num.toFixed(0) + "\xA0%";
  }
  toUIDistance(distance) {
    const baseSystemDistance = HeapSnapshotModel.HeapSnapshotModel.baseSystemDistance;
    return distance >= 0 && distance < baseSystemDistance ? distance.toString() : "\u2212";
  }
  allChildren() {
    return this.dataGridInternal.allChildren(this);
  }
  removeChildByIndex(index) {
    this.dataGridInternal.removeChildByIndex(this, index);
  }
  childForPosition(nodePosition) {
    let indexOfFirstChildInRange = 0;
    for (let i = 0; i < this.retrievedChildrenRanges.length; i++) {
      const range = this.retrievedChildrenRanges[i];
      if (range.from <= nodePosition && nodePosition < range.to) {
        const childIndex = indexOfFirstChildInRange + nodePosition - range.from;
        return this.allChildren()[childIndex];
      }
      indexOfFirstChildInRange += range.to - range.from + 1;
    }
    return null;
  }
  createCells(element) {
    if (!this.dataGrid || !this.parent) {
      DEFAULT_VIEW6({ cells: [] }, void 0, element);
      return;
    }
    const columnsArray = this.dataGrid.visibleColumnsArray;
    const cells = columnsArray.map((column) => {
      const cellInput = this.cellViewInput(column.id);
      if (cellInput.type === "value" && cellInput.accessibleName) {
        this.cellAccessibleTextMap.set(column.id, cellInput.accessibleName);
      }
      return cellInput;
    });
    DEFAULT_VIEW6({ cells }, void 0, element);
    const accessibleTextArray = [];
    if (this.hasChildren() || !this.parent.isRoot) {
      accessibleTextArray.push(i18nString5(UIStrings5.levelS, { PH1: this.depth + 1 }));
    }
    for (let i = 0; i < columnsArray.length; ++i) {
      const column = columnsArray[i];
      const cell = element.children[i];
      accessibleTextArray.push(
        `${column.title}: ${this.cellAccessibleTextMap.get(column.id) || cell?.textContent || ""}`
      );
    }
    this.nodeAccessibleText = accessibleTextArray.join(", ");
  }
  cellViewInput(columnId) {
    return this.valueCellViewInput(columnId);
  }
  valueCellViewInput(columnId) {
    const dataGrid = this.dataGrid;
    if (!dataGrid.snapshot || dataGrid.snapshot.totalSize === 0) {
      return { type: "value", value: null };
    }
    const value2 = this.data[columnId];
    const percent = this.data[columnId + "-percent"];
    const tooltip = this.data[`${columnId}-tooltip`];
    if (!percent) {
      return { type: "value", value: value2, tooltip };
    }
    const accessibleName = i18nString5(UIStrings5.genericStringsTwoPlaceholders, { PH1: value2, PH2: percent });
    return { type: "value", value: value2, percent, tooltip, accessibleName };
  }
  populate() {
    if (this.populated) {
      return;
    }
    this.populated = true;
    void this.provider().sortAndRewind(this.comparator()).then(() => this.populateChildren());
  }
  expandWithoutPopulate() {
    this.populated = true;
    this.expand();
    return this.provider().sortAndRewind(this.comparator());
  }
  childHashForEntity(entity) {
    if ("edgeIndex" in entity) {
      return entity.edgeIndex;
    }
    return entity.id;
  }
  populateChildren(fromPosition, toPosition) {
    return new Promise((resolve) => {
      fromPosition = fromPosition || 0;
      toPosition = toPosition || fromPosition + this.dataGridInternal.defaultPopulateCount();
      let firstNotSerializedPosition = fromPosition;
      serializeNextChunk.call(this, toPosition);
      function serializeNextChunk(toPosition2) {
        if (firstNotSerializedPosition >= toPosition2) {
          return;
        }
        const end = Math.min(firstNotSerializedPosition + this.dataGridInternal.defaultPopulateCount(), toPosition2);
        void this.provider().serializeItemsRange(firstNotSerializedPosition, end).then((itemsRange) => childrenRetrieved.call(this, itemsRange, toPosition2));
        firstNotSerializedPosition = end;
      }
      function insertRetrievedChild(item3, insertionIndex) {
        if (this.savedChildren) {
          const hash = this.childHashForEntity(item3);
          const child = this.savedChildren.get(hash);
          if (child) {
            this.dataGridInternal.insertChild(this, child, insertionIndex);
            return;
          }
        }
        this.dataGridInternal.insertChild(this, this.createChildNode(item3), insertionIndex);
      }
      function insertShowMoreButton(from, to, insertionIndex) {
        const button = new ShowMoreDataGridNode(
          this.populateChildren.bind(this),
          from,
          to,
          this.dataGridInternal.defaultPopulateCount()
        );
        this.dataGridInternal.insertChild(this, button, insertionIndex);
      }
      function childrenRetrieved(itemsRange, toPosition2) {
        let itemIndex = 0;
        let itemPosition = itemsRange.startPosition;
        const items = itemsRange.items;
        let insertionIndex = 0;
        if (!this.retrievedChildrenRanges.length) {
          if (itemsRange.startPosition > 0) {
            this.retrievedChildrenRanges.push({ from: 0, to: 0 });
            insertShowMoreButton.call(this, 0, itemsRange.startPosition, insertionIndex++);
          }
          this.retrievedChildrenRanges.push({ from: itemsRange.startPosition, to: itemsRange.endPosition });
          for (let i = 0, l = items.length; i < l; ++i) {
            insertRetrievedChild.call(this, items[i], insertionIndex++);
          }
          if (itemsRange.endPosition < itemsRange.totalLength) {
            insertShowMoreButton.call(this, itemsRange.endPosition, itemsRange.totalLength, insertionIndex++);
          }
        } else {
          let rangeIndex = 0;
          let found = false;
          let range = { from: 0, to: 0 };
          while (rangeIndex < this.retrievedChildrenRanges.length) {
            range = this.retrievedChildrenRanges[rangeIndex];
            if (range.to >= itemPosition) {
              found = true;
              break;
            }
            insertionIndex += range.to - range.from;
            if (range.to < itemsRange.totalLength) {
              insertionIndex += 1;
            }
            ++rangeIndex;
          }
          if (!found || itemsRange.startPosition < range.from) {
            const button = this.allChildren()[insertionIndex - 1];
            button.setEndPosition(itemsRange.startPosition);
            insertShowMoreButton.call(
              this,
              itemsRange.startPosition,
              found ? range.from : itemsRange.totalLength,
              insertionIndex
            );
            range = { from: itemsRange.startPosition, to: itemsRange.startPosition };
            if (!found) {
              rangeIndex = this.retrievedChildrenRanges.length;
            }
            this.retrievedChildrenRanges.splice(rangeIndex, 0, range);
          } else {
            insertionIndex += itemPosition - range.from;
          }
          while (range.to < itemsRange.endPosition) {
            const skipCount = range.to - itemPosition;
            insertionIndex += skipCount;
            itemIndex += skipCount;
            itemPosition = range.to;
            const nextRange = this.retrievedChildrenRanges[rangeIndex + 1];
            let newEndOfRange = nextRange ? nextRange.from : itemsRange.totalLength;
            if (newEndOfRange > itemsRange.endPosition) {
              newEndOfRange = itemsRange.endPosition;
            }
            while (itemPosition < newEndOfRange) {
              insertRetrievedChild.call(this, items[itemIndex++], insertionIndex++);
              ++itemPosition;
            }
            if (newEndOfRange === nextRange?.from) {
              range.to = nextRange.to;
              this.removeChildByIndex(insertionIndex);
              this.retrievedChildrenRanges.splice(rangeIndex + 1, 1);
            } else {
              range.to = newEndOfRange;
              if (newEndOfRange === itemsRange.totalLength) {
                this.removeChildByIndex(insertionIndex);
              } else {
                this.allChildren()[insertionIndex].setStartPosition(itemsRange.endPosition);
              }
            }
          }
        }
        this.instanceCount += items.length;
        if (firstNotSerializedPosition < toPosition2 && firstNotSerializedPosition < itemsRange.totalLength) {
          serializeNextChunk.call(this, toPosition2);
          return;
        }
        if (this.expanded) {
          this.dataGridInternal.updateVisibleNodes(true);
        }
        resolve();
        this.dispatchEventToListeners(_HeapSnapshotGridNode.Events.PopulateComplete);
      }
    });
  }
  saveChildren() {
    this.savedChildren.clear();
    const children = this.allChildren();
    for (let i = 0, l = children.length; i < l; ++i) {
      const child = children[i];
      if (!child.expanded) {
        continue;
      }
      this.savedChildren.set(child.getHash(), child);
    }
  }
  async sort() {
    this.dataGridInternal.recursiveSortingEnter();
    await this.provider().sortAndRewind(this.comparator());
    this.saveChildren();
    this.dataGridInternal.removeAllChildren(this);
    this.retrievedChildrenRanges = [];
    const instanceCount = this.instanceCount;
    this.instanceCount = 0;
    await this.populateChildren(0, instanceCount);
    for (const child of this.allChildren()) {
      if (child.expanded) {
        void child.sort();
      }
    }
    this.dataGridInternal.recursiveSortingLeave();
  }
};
((HeapSnapshotGridNode2) => {
  let Events4;
  ((Events5) => {
    Events5["PopulateComplete"] = "PopulateComplete";
  })(Events4 = HeapSnapshotGridNode2.Events || (HeapSnapshotGridNode2.Events = {}));
})(HeapSnapshotGridNode || (HeapSnapshotGridNode = {}));
var HeapSnapshotGenericObjectNode = class extends HeapSnapshotGridNode {
  referenceName;
  nameInternal;
  type;
  distance;
  shallowSize;
  retainedSize;
  snapshotNodeId;
  snapshotNodeIndex;
  detachedDOMTreeNode;
  linkElement;
  constructor(dataGrid, node) {
    super(dataGrid, false);
    if (!node) {
      return;
    }
    this.referenceName = null;
    this.nameInternal = node.name;
    this.type = node.type;
    this.distance = node.distance;
    this.shallowSize = node.selfSize;
    this.retainedSize = node.retainedSize;
    this.snapshotNodeId = node.id;
    this.snapshotNodeIndex = node.nodeIndex;
    if (this.type === "string") {
      this.reachableFromWindow = true;
    } else if (this.type === "object" && this.nameInternal.startsWith("Window")) {
      this.nameInternal = this.shortenWindowURL(this.nameInternal, false);
      this.reachableFromWindow = true;
    } else if (node.canBeQueried) {
      this.reachableFromWindow = true;
    }
    if (node.detachedDOMTreeNode) {
      this.detachedDOMTreeNode = true;
    }
    const snapshot = dataGrid.snapshot;
    const shallowSizePercent = this.shallowSize / snapshot.totalSize * 100;
    const retainedSizePercent = this.retainedSize / snapshot.totalSize * 100;
    this.data = {
      distance: this.toUIDistance(this.distance),
      shallowSize: i18n11.ByteUtilities.formatBytesToKb(this.shallowSize),
      retainedSize: i18n11.ByteUtilities.formatBytesToKb(this.retainedSize),
      "shallowSize-percent": this.toPercentString(shallowSizePercent),
      "retainedSize-percent": this.toPercentString(retainedSizePercent),
      "shallowSize-tooltip": i18n11.ByteUtilities.bytesToString(this.shallowSize),
      "retainedSize-tooltip": i18n11.ByteUtilities.bytesToString(this.retainedSize)
    };
  }
  get name() {
    return this.nameInternal;
  }
  retainersDataSource() {
    return this.snapshotNodeIndex === void 0 ? null : {
      snapshot: this.dataGridInternal.snapshot,
      snapshotNodeIndex: this.snapshotNodeIndex,
      snapshotNodeId: this.snapshotNodeId
    };
  }
  cellViewInput(columnId) {
    return columnId !== "object" ? this.valueCellViewInput(columnId) : this.#objectCellViewInput();
  }
  #objectCellViewInput() {
    let value2 = this.nameInternal;
    let valueStyle = "object";
    switch (this.type) {
      case "concatenated string":
      case "string":
        value2 = `"${value2}"`;
        valueStyle = "string";
        break;
      case "regexp":
        value2 = `/${value2}/`;
        valueStyle = "string";
        break;
      case "closure":
        value2 = `${value2}()`;
        valueStyle = "function";
        break;
      case "bigint":
        valueStyle = "bigint";
        break;
      case "number":
        valueStyle = "number";
        break;
      case "hidden":
      case "object shape":
        valueStyle = "null";
        break;
      case "array":
        value2 = value2 ? `${value2}[]` : i18nString5(UIStrings5.internalArray);
        break;
    }
    return {
      type: "object",
      value: value2 || "",
      valueStyle,
      snapshotNodeId: this.snapshotNodeId,
      ...this.prefixObjectCell(),
      reachableFromWindow: this.reachableFromWindow,
      detachedFromDOMTree: Boolean(this.detachedDOMTreeNode),
      sourceLink: this.linkifySourceLocation(),
      indent: this.leftPadding
    };
  }
  prefixObjectCell() {
    return { prefix: null, isCycledWithAncestor: false, isUnreachable: false };
  }
  async linkifySourceLocation() {
    const link = await this.dataGridInternal.dataDisplayDelegate().linkifyObject(this.snapshotNodeIndex);
    if (link) {
      link.setAttribute("tabindex", "0");
      this.linkElement = link;
    }
    return link;
  }
  async queryObjectContent(heapProfilerModel, objectGroupName) {
    const remoteObject = await this.tryQueryObjectContent(heapProfilerModel, objectGroupName);
    return remoteObject || this.tryGetTooltipDescription() || heapProfilerModel.runtimeModel().createRemoteObjectFromPrimitiveValue(
      i18nString5(UIStrings5.previewIsNotAvailable)
    );
  }
  async tryQueryObjectContent(heapProfilerModel, objectGroupName) {
    if (this.type === "string") {
      return heapProfilerModel.runtimeModel().createRemoteObjectFromPrimitiveValue(this.nameInternal);
    }
    return await heapProfilerModel.objectForSnapshotObjectId(
      String(this.snapshotNodeId),
      objectGroupName
    );
  }
  tryGetTooltipDescription() {
    const baseLink = "https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots#";
    switch (this.type) {
      case "code":
        return { description: i18nString5(UIStrings5.compiledCodeSummary), link: baseLink + "compiled-code" };
      case "concatenated string":
        return { description: i18nString5(UIStrings5.concatenatedStringSummary), link: baseLink + "concatenated-string" };
      case "sliced string":
        return { description: i18nString5(UIStrings5.slicedStringSummary), link: baseLink + "sliced-string" };
    }
    switch (this.type + ":" + this.nameInternal) {
      case "array:":
        return { description: i18nString5(UIStrings5.internalArraySummary), link: baseLink + "array" };
      case "array:(object elements)":
        return { description: i18nString5(UIStrings5.objectElementsSummary), link: baseLink + "array" };
      case "array:(object properties)":
      case "hidden:system / PropertyArray":
        return { description: i18nString5(UIStrings5.objectPropertiesSummary), link: baseLink + "array" };
      case "object:system / Context":
        return { description: i18nString5(UIStrings5.contextSummary), link: baseLink + "system-context" };
      case "object shape:system / DescriptorArray":
        return { description: i18nString5(UIStrings5.descriptorArraySummary), link: baseLink + "object-shape" };
      case "object shape:system / Map":
        return { description: i18nString5(UIStrings5.mapSummary), link: baseLink + "object-shape" };
      case "native:InternalNode":
        return { description: i18nString5(UIStrings5.internalNodeSummary), link: baseLink + "internal-node" };
    }
    return void 0;
  }
  async updateHasChildren() {
    const isEmpty = await this.provider().isEmpty();
    this.setHasChildren(!isEmpty);
  }
  shortenWindowURL(fullName, hasObjectId) {
    const startPos = fullName.indexOf("/");
    const endPos = hasObjectId ? fullName.indexOf("@") : fullName.length;
    if (startPos === -1 || endPos === -1) {
      return fullName;
    }
    const fullURL = fullName.substring(startPos + 1, endPos).trimLeft();
    let url = Platform7.StringUtilities.trimURL(fullURL);
    if (url.length > 40) {
      url = Platform7.StringUtilities.trimMiddle(url, 40);
    }
    return fullName.substr(0, startPos + 2) + url + fullName.substr(endPos);
  }
  populateContextMenu(contextMenu, dataDisplayDelegate, heapProfilerModel) {
    if (this.shallowSize !== 0) {
      contextMenu.revealSection().appendItem(i18nString5(UIStrings5.revealInSummaryView), () => {
        dataDisplayDelegate.showObject(String(this.snapshotNodeId), i18nString5(UIStrings5.summary));
      }, { jslogContext: "reveal-in-summary" });
    }
    if (this.referenceName) {
      for (const match of this.referenceName.matchAll(/\((?<objectName>[^@)]*) @(?<snapshotNodeId>\d+)\)/g)) {
        const { objectName, snapshotNodeId } = match.groups;
        contextMenu.revealSection().appendItem(
          i18nString5(UIStrings5.revealObjectSWithIdSInSummary, { PH1: objectName, PH2: snapshotNodeId }),
          () => {
            dataDisplayDelegate.showObject(snapshotNodeId, i18nString5(UIStrings5.summary));
          },
          { jslogContext: "reveal-in-summary" }
        );
      }
    }
    if (heapProfilerModel) {
      contextMenu.revealSection().appendItem(i18nString5(UIStrings5.storeAsGlobalVariable), async () => {
        const remoteObject = await this.tryQueryObjectContent(heapProfilerModel, "");
        if (!remoteObject) {
          Common7.Console.Console.instance().error(i18nString5(UIStrings5.previewIsNotAvailable));
        } else {
          const consoleModel = heapProfilerModel.target().model(SDK3.ConsoleModel.ConsoleModel);
          await consoleModel?.saveToTempVariable(
            UI6.Context.Context.instance().flavor(SDK3.RuntimeModel.ExecutionContext),
            remoteObject
          );
        }
      }, { jslogContext: "store-as-global-variable" });
    }
  }
};
var HeapSnapshotObjectNode = class _HeapSnapshotObjectNode extends HeapSnapshotGenericObjectNode {
  referenceName;
  referenceType;
  edgeIndex;
  snapshot;
  parentObjectNode;
  cycledWithAncestorGridNode;
  constructor(dataGrid, snapshot, edge, parentObjectNode) {
    super(dataGrid, edge.node);
    this.referenceName = edge.name;
    this.referenceType = edge.type;
    this.edgeIndex = edge.edgeIndex;
    this.snapshot = snapshot;
    this.parentObjectNode = parentObjectNode;
    this.cycledWithAncestorGridNode = this.findAncestorWithSameSnapshotNodeId();
    if (!this.cycledWithAncestorGridNode) {
      void this.updateHasChildren();
    }
    const data = this.data;
    data["count"] = "";
    data["addedCount"] = "";
    data["removedCount"] = "";
    data["countDelta"] = "";
    data["addedSize"] = "";
    data["removedSize"] = "";
    data["sizeDelta"] = "";
  }
  retainersDataSource() {
    return this.snapshotNodeIndex === void 0 ? null : { snapshot: this.snapshot, snapshotNodeIndex: this.snapshotNodeIndex, snapshotNodeId: this.snapshotNodeId };
  }
  createProvider() {
    if (this.snapshotNodeIndex === void 0) {
      throw new Error("Cannot create a provider on a root node");
    }
    return this.snapshot.createEdgesProvider(this.snapshotNodeIndex);
  }
  findAncestorWithSameSnapshotNodeId() {
    let ancestor = this.parentObjectNode;
    while (ancestor) {
      if (ancestor.snapshotNodeId === this.snapshotNodeId) {
        return ancestor;
      }
      ancestor = ancestor.parentObjectNode;
    }
    return null;
  }
  createChildNode(item3) {
    return new _HeapSnapshotObjectNode(
      this.dataGridInternal,
      this.snapshot,
      item3,
      this
    );
  }
  getHash() {
    return this.edgeIndex;
  }
  comparator() {
    const sortAscending = this.dataGridInternal.isSortOrderAscending();
    const sortColumnId = this.dataGridInternal.sortColumnId();
    switch (sortColumnId) {
      case "object":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "!edgeName",
          sortAscending,
          "retainedSize",
          false
        );
      case "count":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("!edgeName", true, "retainedSize", false);
      case "shallowSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "!edgeName", true);
      case "retainedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "retainedSize",
          sortAscending,
          "!edgeName",
          true
        );
      case "distance":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("distance", sortAscending, "name", true);
      default:
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("!edgeName", true, "retainedSize", false);
    }
  }
  prefixObjectCell() {
    let name = this.referenceName || "(empty)";
    let nameClass = "name";
    switch (this.referenceType) {
      case "context":
        nameClass = "object-value-number";
        break;
      case "internal":
      case "hidden":
      case "weak":
        nameClass = "object-value-null";
        break;
      case "element":
        name = `[${name}]`;
        break;
    }
    return {
      ...super.prefixObjectCell(),
      prefix: { name, nameClass, separator: this.edgeNodeSeparator() },
      isCycledWithAncestor: Boolean(this.cycledWithAncestorGridNode)
    };
  }
  edgeNodeSeparator() {
    return "::";
  }
};
var HeapSnapshotRetainingObjectNode = class _HeapSnapshotRetainingObjectNode extends HeapSnapshotObjectNode {
  #ignored;
  constructor(dataGrid, snapshot, edge, parentRetainingObjectNode) {
    super(dataGrid, snapshot, edge, parentRetainingObjectNode);
    this.#ignored = edge.node.ignored;
    if (this.#ignored) {
      this.data["distance"] = i18nString5(UIStrings5.ignored);
    }
  }
  createProvider() {
    if (this.snapshotNodeIndex === void 0) {
      throw new Error("Cannot create providers on root nodes");
    }
    return this.snapshot.createRetainingEdgesProvider(this.snapshotNodeIndex);
  }
  createChildNode(item3) {
    return new _HeapSnapshotRetainingObjectNode(
      this.dataGridInternal,
      this.snapshot,
      item3,
      this
    );
  }
  edgeNodeSeparator() {
    return i18nString5(UIStrings5.inElement);
  }
  expand() {
    this.expandRetainersChain(20);
  }
  populateContextMenu(contextMenu, dataDisplayDelegate, heapProfilerModel) {
    super.populateContextMenu(contextMenu, dataDisplayDelegate, heapProfilerModel);
    const snapshotNodeIndex = this.snapshotNodeIndex;
    if (snapshotNodeIndex === void 0) {
      return;
    }
    if (this.#ignored) {
      contextMenu.revealSection().appendItem(i18nString5(UIStrings5.stopIgnoringThisRetainer), async () => {
        await this.snapshot.unignoreNodeInRetainersView(snapshotNodeIndex);
        await this.dataGridInternal.dataSourceChanged();
      }, { jslogContext: "stop-ignoring-this-retainer" });
    } else {
      contextMenu.revealSection().appendItem(i18nString5(UIStrings5.ignoreThisRetainer), async () => {
        await this.snapshot.ignoreNodeInRetainersView(snapshotNodeIndex);
        await this.dataGridInternal.dataSourceChanged();
      }, { jslogContext: "ignore-this-retainer" });
    }
  }
  isReachable() {
    return (this.distance ?? 0) < HeapSnapshotModel.HeapSnapshotModel.baseUnreachableDistance;
  }
  prefixObjectCell() {
    return { ...super.prefixObjectCell(), isUnreachable: !this.isReachable() };
  }
  expandRetainersChain(maxExpandLevels) {
    if (!this.populated) {
      void this.once("PopulateComplete" /* PopulateComplete */).then(() => this.expandRetainersChain(maxExpandLevels));
      this.populate();
      return;
    }
    super.expand();
    if (--maxExpandLevels > 0 && this.children.length > 0) {
      const retainer = this.children[0];
      if ((retainer.distance || 0) > 1 && retainer.isReachable()) {
        retainer.expandRetainersChain(maxExpandLevels);
        return;
      }
    }
    this.dataGridInternal.dispatchEventToListeners("ExpandRetainersComplete" /* ExpandRetainersComplete */);
  }
  comparator() {
    const result = super.comparator();
    if (result.fieldName1 === "distance") {
      result.fieldName1 = "!edgeDistance";
    }
    if (result.fieldName2 === "distance") {
      result.fieldName2 = "!edgeDistance";
    }
    return result;
  }
};
var HeapSnapshotInstanceNode = class extends HeapSnapshotGenericObjectNode {
  baseSnapshotOrSnapshot;
  isDeletedNode;
  constructor(dataGrid, snapshot, node, isDeletedNode) {
    super(dataGrid, node);
    this.baseSnapshotOrSnapshot = snapshot;
    this.isDeletedNode = isDeletedNode;
    void this.updateHasChildren();
    const data = this.data;
    data["count"] = "";
    data["countDelta"] = "";
    data["sizeDelta"] = "";
    if (this.isDeletedNode) {
      data["addedCount"] = "";
      data["addedSize"] = "";
      data["removedCount"] = "\u2022";
      data["removedSize"] = i18n11.ByteUtilities.formatBytesToKb(this.shallowSize || 0);
    } else {
      data["addedCount"] = "\u2022";
      data["addedSize"] = i18n11.ByteUtilities.formatBytesToKb(this.shallowSize || 0);
      data["removedCount"] = "";
      data["removedSize"] = "";
    }
  }
  retainersDataSource() {
    return this.snapshotNodeIndex === void 0 ? null : {
      snapshot: this.baseSnapshotOrSnapshot,
      snapshotNodeIndex: this.snapshotNodeIndex,
      snapshotNodeId: this.snapshotNodeId
    };
  }
  createProvider() {
    if (this.snapshotNodeIndex === void 0) {
      throw new Error("Cannot create providers on root nodes");
    }
    return this.baseSnapshotOrSnapshot.createEdgesProvider(this.snapshotNodeIndex);
  }
  createChildNode(item3) {
    return new HeapSnapshotObjectNode(
      this.dataGridInternal,
      this.baseSnapshotOrSnapshot,
      item3,
      null
    );
  }
  getHash() {
    if (this.snapshotNodeId === void 0) {
      throw new Error("Cannot hash root nodes");
    }
    return this.snapshotNodeId;
  }
  comparator() {
    const sortAscending = this.dataGridInternal.isSortOrderAscending();
    const sortColumnId = this.dataGridInternal.sortColumnId();
    switch (sortColumnId) {
      case "object":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "!edgeName",
          sortAscending,
          "retainedSize",
          false
        );
      case "distance":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "distance",
          sortAscending,
          "retainedSize",
          false
        );
      case "count":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("!edgeName", true, "retainedSize", false);
      case "addedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "!edgeName", true);
      case "removedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "!edgeName", true);
      case "shallowSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "!edgeName", true);
      case "retainedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "retainedSize",
          sortAscending,
          "!edgeName",
          true
        );
      default:
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("!edgeName", true, "retainedSize", false);
    }
  }
};
var HeapSnapshotConstructorNode = class extends HeapSnapshotGridNode {
  nameInternal;
  nodeFilter;
  distance;
  count;
  shallowSize;
  retainedSize;
  classKey;
  #numberFormatter = new Intl.NumberFormat(i18n11.DevToolsLocale.DevToolsLocale.instance().locale);
  constructor(dataGrid, classKey, aggregate, nodeFilter) {
    super(dataGrid, aggregate.count > 0);
    this.nameInternal = aggregate.name;
    this.nodeFilter = nodeFilter;
    this.distance = aggregate.distance;
    this.count = aggregate.count;
    this.shallowSize = aggregate.self;
    this.retainedSize = aggregate.maxRet;
    this.classKey = classKey;
    const snapshot = dataGrid.snapshot;
    const retainedSizePercent = this.retainedSize / snapshot.totalSize * 100;
    const shallowSizePercent = this.shallowSize / snapshot.totalSize * 100;
    this.data = {
      object: this.nameInternal,
      count: this.#numberFormatter.format(this.count),
      distance: this.toUIDistance(this.distance),
      shallowSize: i18n11.ByteUtilities.formatBytesToKb(this.shallowSize),
      retainedSize: i18n11.ByteUtilities.formatBytesToKb(this.retainedSize),
      "shallowSize-percent": this.toPercentString(shallowSizePercent),
      "retainedSize-percent": this.toPercentString(retainedSizePercent),
      "shallowSize-tooltip": i18n11.ByteUtilities.bytesToString(this.shallowSize),
      "retainedSize-tooltip": i18n11.ByteUtilities.bytesToString(this.retainedSize)
    };
  }
  get name() {
    return this.nameInternal;
  }
  createProvider() {
    return this.dataGridInternal.snapshot.createNodesProviderForClass(this.classKey, this.nodeFilter);
  }
  async populateNodeBySnapshotObjectId(snapshotObjectId) {
    this.dataGridInternal.resetNameFilter();
    await this.expandWithoutPopulate();
    const nodePosition = await this.provider().nodePosition(snapshotObjectId);
    if (nodePosition === -1) {
      this.collapse();
      return [];
    }
    await this.populateChildren(nodePosition, null);
    const node = this.childForPosition(nodePosition);
    return node ? [this, node] : [];
  }
  filteredOut(filterValue) {
    return this.nameInternal.toLowerCase().indexOf(filterValue) === -1;
  }
  cellViewInput(columnId) {
    if (columnId !== "object") {
      return this.valueCellViewInput(columnId);
    }
    return {
      type: "text",
      columnId,
      text: this.data.object,
      numeric: false,
      disclosure: columnId === this.dataGrid?.disclosureColumnId,
      indent: this.leftPadding,
      objectsCount: this.count > 1 ? this.data.count : null
    };
  }
  createChildNode(item3) {
    return new HeapSnapshotInstanceNode(
      this.dataGridInternal,
      this.dataGridInternal.snapshot,
      item3,
      false
    );
  }
  comparator() {
    const sortAscending = this.dataGridInternal.isSortOrderAscending();
    const sortColumnId = this.dataGridInternal.sortColumnId();
    switch (sortColumnId) {
      case "object":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("name", sortAscending, "id", true);
      case "distance":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig(
          "distance",
          sortAscending,
          "retainedSize",
          false
        );
      case "shallowSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "id", true);
      case "retainedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("retainedSize", sortAscending, "id", true);
      default:
        throw new Error(`Invalid sort column id ${sortColumnId}`);
    }
  }
};
var HeapSnapshotDiffNodesProvider = class {
  addedNodesProvider;
  deletedNodesProvider;
  addedCount;
  removedCount;
  constructor(addedNodesProvider, deletedNodesProvider, addedCount, removedCount) {
    this.addedNodesProvider = addedNodesProvider;
    this.deletedNodesProvider = deletedNodesProvider;
    this.addedCount = addedCount;
    this.removedCount = removedCount;
  }
  dispose() {
    this.addedNodesProvider.dispose();
    this.deletedNodesProvider.dispose();
  }
  nodePosition(_snapshotObjectId) {
    throw new Error("Unreachable");
  }
  isEmpty() {
    return Promise.resolve(false);
  }
  async serializeItemsRange(beginPosition, endPosition) {
    let itemsRange;
    let addedItems;
    if (beginPosition < this.addedCount) {
      itemsRange = await this.addedNodesProvider.serializeItemsRange(beginPosition, endPosition);
      for (const item3 of itemsRange.items) {
        item3.isAddedNotRemoved = true;
      }
      if (itemsRange.endPosition >= endPosition) {
        itemsRange.totalLength = this.addedCount + this.removedCount;
        return itemsRange;
      }
      addedItems = itemsRange;
      itemsRange = await this.deletedNodesProvider.serializeItemsRange(0, endPosition - itemsRange.endPosition);
    } else {
      addedItems = new HeapSnapshotModel.HeapSnapshotModel.ItemsRange(0, 0, 0, []);
      itemsRange = await this.deletedNodesProvider.serializeItemsRange(
        beginPosition - this.addedCount,
        endPosition - this.addedCount
      );
    }
    if (!addedItems.items.length) {
      addedItems.startPosition = this.addedCount + itemsRange.startPosition;
    }
    for (const item3 of itemsRange.items) {
      item3.isAddedNotRemoved = false;
    }
    addedItems.items.push(...itemsRange.items);
    addedItems.endPosition = this.addedCount + itemsRange.endPosition;
    addedItems.totalLength = this.addedCount + this.removedCount;
    return addedItems;
  }
  async sortAndRewind(comparator) {
    await this.addedNodesProvider.sortAndRewind(comparator);
    await this.deletedNodesProvider.sortAndRewind(comparator);
  }
};
var HeapSnapshotDiffNode = class extends HeapSnapshotGridNode {
  nameInternal;
  addedCount;
  removedCount;
  countDelta;
  addedSize;
  removedSize;
  sizeDelta;
  deletedIndexes;
  classKey;
  constructor(dataGrid, classKey, diffForClass) {
    super(dataGrid, true);
    this.nameInternal = diffForClass.name;
    this.addedCount = diffForClass.addedCount;
    this.removedCount = diffForClass.removedCount;
    this.countDelta = diffForClass.countDelta;
    this.addedSize = diffForClass.addedSize;
    this.removedSize = diffForClass.removedSize;
    this.sizeDelta = diffForClass.sizeDelta;
    this.deletedIndexes = diffForClass.deletedIndexes;
    this.classKey = classKey;
    this.data = {
      object: this.nameInternal,
      addedCount: Platform7.NumberUtilities.withThousandsSeparator(this.addedCount),
      removedCount: Platform7.NumberUtilities.withThousandsSeparator(this.removedCount),
      countDelta: this.signForDelta(this.countDelta) + Platform7.NumberUtilities.withThousandsSeparator(Math.abs(this.countDelta)),
      addedSize: i18n11.ByteUtilities.bytesToString(this.addedSize),
      removedSize: i18n11.ByteUtilities.bytesToString(this.removedSize),
      sizeDelta: this.signForDelta(this.sizeDelta) + i18n11.ByteUtilities.bytesToString(Math.abs(this.sizeDelta))
    };
  }
  get name() {
    return this.nameInternal;
  }
  createProvider() {
    const tree = this.dataGridInternal;
    if (tree.snapshot === null || tree.baseSnapshot?.uid === void 0) {
      throw new Error("Data sources have not been set correctly");
    }
    const addedNodesProvider = tree.snapshot.createAddedNodesProvider(tree.baseSnapshot.uid, this.classKey);
    const deletedNodesProvider = tree.baseSnapshot.createDeletedNodesProvider(this.deletedIndexes);
    if (!addedNodesProvider || !deletedNodesProvider) {
      throw new Error("Failed to create node providers");
    }
    return new HeapSnapshotDiffNodesProvider(
      addedNodesProvider,
      deletedNodesProvider,
      this.addedCount,
      this.removedCount
    );
  }
  cellViewInput(columnId) {
    return {
      type: "text",
      columnId,
      text: this.data[columnId],
      numeric: columnId !== "object",
      disclosure: columnId === this.dataGrid?.disclosureColumnId,
      indent: this.leftPadding,
      objectsCount: null
    };
  }
  createChildNode(item3) {
    const dataGrid = this.dataGridInternal;
    if (item3.isAddedNotRemoved) {
      if (dataGrid.snapshot === null) {
        throw new Error("Data sources have not been set correctly");
      }
      return new HeapSnapshotInstanceNode(
        this.dataGridInternal,
        dataGrid.snapshot,
        item3,
        false
      );
    }
    if (dataGrid.baseSnapshot === void 0) {
      throw new Error("Data sources have not been set correctly");
    }
    return new HeapSnapshotInstanceNode(
      this.dataGridInternal,
      dataGrid.baseSnapshot,
      item3,
      true
    );
  }
  comparator() {
    const sortAscending = this.dataGridInternal.isSortOrderAscending();
    const sortColumnId = this.dataGridInternal.sortColumnId();
    switch (sortColumnId) {
      case "object":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("name", sortAscending, "id", true);
      case "addedCount":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("name", true, "id", true);
      case "removedCount":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("name", true, "id", true);
      case "countDelta":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("name", true, "id", true);
      case "addedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "id", true);
      case "removedSize":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "id", true);
      case "sizeDelta":
        return new HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig("selfSize", sortAscending, "id", true);
      default:
        throw new Error(`Invalid sort column ${sortColumnId}`);
    }
  }
  filteredOut(filterValue) {
    return this.nameInternal.toLowerCase().indexOf(filterValue) === -1;
  }
  signForDelta(delta) {
    if (delta === 0) {
      return "";
    }
    if (delta > 0) {
      return "+";
    }
    return "\u2212";
  }
};
var AllocationGridNode = class _AllocationGridNode extends HeapSnapshotGridNode {
  populated;
  allocationNode;
  #scriptLocationOptions;
  constructor(dataGrid, data) {
    super(dataGrid, data.hasChildren);
    this.populated = false;
    this.allocationNode = data;
    this.#scriptLocationOptions = {
      columnNumber: data.column - 1,
      className: "profile-node-file"
    };
    this.data = {
      liveCount: Platform7.NumberUtilities.withThousandsSeparator(data.liveCount),
      count: Platform7.NumberUtilities.withThousandsSeparator(data.count),
      liveSize: i18n11.ByteUtilities.bytesToString(data.liveSize),
      size: i18n11.ByteUtilities.bytesToString(data.size),
      name: data.name
    };
  }
  populate() {
    if (this.populated) {
      return;
    }
    void this.doPopulate();
  }
  async doPopulate() {
    this.populated = true;
    const callers = await this.dataGridInternal.snapshot.allocationNodeCallers(this.allocationNode.id);
    const callersChain = callers.nodesWithSingleCaller;
    let parentNode = this;
    const dataGrid = this.dataGridInternal;
    for (const caller of callersChain) {
      const child = new _AllocationGridNode(dataGrid, caller);
      dataGrid.appendNode(parentNode, child);
      parentNode = child;
      parentNode.populated = true;
      if (this.expanded) {
        parentNode.expand();
      }
    }
    const callersBranch = callers.branchingCallers;
    callersBranch.sort(this.dataGridInternal.createComparator());
    for (const caller of callersBranch) {
      dataGrid.appendNode(parentNode, new _AllocationGridNode(dataGrid, caller));
    }
    dataGrid.updateVisibleNodes(true);
  }
  expand() {
    super.expand();
    if (this.children.length === 1) {
      this.children[0].expand();
    }
  }
  cellViewInput(columnId) {
    if (columnId !== "name") {
      return this.valueCellViewInput(columnId);
    }
    return {
      type: "allocation-name",
      name: this.data.name,
      scriptLocation: this.#scriptLocation(),
      indent: this.leftPadding
    };
  }
  #scriptLocation() {
    const allocationNode = this.allocationNode;
    if (!allocationNode.scriptId) {
      return null;
    }
    const heapProfilerModel = this.dataGridInternal.heapProfilerModel();
    return {
      target: heapProfilerModel?.target() ?? void 0,
      scriptId: String(allocationNode.scriptId),
      sourceURL: allocationNode.scriptName,
      lineNumber: allocationNode.line - 1,
      options: this.#scriptLocationOptions
    };
  }
  allocationNodeId() {
    return this.allocationNode.id;
  }
};

// ../../front_end/panels/profiler/HeapSnapshotDataGrids.ts
var UIStrings6 = {
  /**
   * @description Tooltip for the distance column header in heap snapshot data grids.
   */
  distanceFromWindowObject: "Distance from window object",
  /**
   * @description Tooltip for the shallow size column header in heap snapshot data grids.
   */
  sizeOfTheObjectItselfInBytes: "Size of the object itself in bytes",
  /**
   * @description Tooltip for the retained size column header in heap snapshot data grids.
   */
  sizeOfTheObjectPlusTheGraphIt: "Size of the object plus the graph it retains in bytes",
  /**
   * @description Column header displaying JavaScript object names in heap snapshot data grids.
   */
  object: "Object",
  /**
   * @description Column header displaying distance from root window object in heap snapshot data grids.
   */
  distance: "Distance",
  /**
   * @description Column header displaying shallow size in heap snapshot data grids.
   */
  shallowSize: "Shallow size",
  /**
   * @description Column header displaying retained size in heap snapshot data grids.
   */
  retainedSize: "Retained size",
  /**
   * @description Title for a section in the heap snapshot view. This title is for a table which
   * shows retaining relationships between JavaScript objects. One object retains another if it holds
   * a reference to it, keeping it alive.
   */
  heapSnapshotRetainment: "Heap snapshot retainment",
  /**
   * @description Column header displaying JavaScript constructor names in heap snapshot data grids.
   */
  constructorString: "Constructor",
  /**
   * @description Data grid name for heap snapshot constructors data grids.
   */
  heapSnapshotConstructors: "Heap snapshot constructors",
  /**
   * @description Column header in heap snapshot diff table displaying the number of new objects.
   */
  New: "# New",
  /**
   * @description Column header in heap snapshot diff table displaying the number of deleted objects.
   */
  Deleted: "# Deleted",
  /**
   * @description Column header in heap snapshot diff table displaying net object count change.
   */
  Delta: "# Delta",
  /**
   * @description Column header in heap snapshot diff table displaying total allocated size.
   */
  allocSize: "Alloc. size",
  /**
   * @description Column header in heap snapshot diff table displaying total freed size.
   */
  freedSize: "Freed size",
  /**
   * @description Column header in heap snapshot diff table displaying difference in size between snapshots. 'Delta' means difference.
   */
  sizeDelta: "Size delta",
  /**
   * @description Data grid name for heap snapshot diff data grids.
   */
  heapSnapshotDiff: "Heap snapshot diff",
  /**
   * @description Column header in allocation data grid displaying the number of live objects.
   */
  liveCount: "Live count",
  /**
   * @description Column header in allocation data grid displaying total allocation count.
   */
  count: "Count",
  /**
   * @description Column header in allocation data grid displaying total live size.
   */
  liveSize: "Live size",
  /**
   * @description Text for the size of something.
   */
  size: "Size",
  /**
   * @description Text for a programming function.
   */
  function: "Function",
  /**
   * @description Data grid name for allocation view in heap snapshots.
   */
  allocation: "Allocation"
};
var str_6 = i18n13.i18n.registerUIStrings("panels/profiler/HeapSnapshotDataGrids.ts", UIStrings6);
var i18nString6 = i18n13.i18n.getLocalizedString.bind(void 0, str_6);
var adjacencyMap = /* @__PURE__ */ new WeakMap();
var HeapSnapshotSortableDataGridRawBase = class extends DataGrid5.DataGrid.DataGridImpl {
};
var HeapSnapshotSortableDataGridBase = Common8.ObjectWrapper.eventMixin(
  HeapSnapshotSortableDataGridRawBase
);
var HeapSnapshotSortableDataGrid = class extends HeapSnapshotSortableDataGridBase {
  snapshot = null;
  selectedNode = null;
  heapProfilerModelInternal;
  dataDisplayDelegateInternal;
  recursiveSortingDepth = 0;
  populatedAndSorted = false;
  nameFilter = null;
  nodeFilterInternal;
  lastSortColumnId;
  lastSortAscending;
  constructor(heapProfilerModel, dataDisplayDelegate, dataGridParameters) {
    super(dataGridParameters);
    this.heapProfilerModelInternal = heapProfilerModel;
    this.dataDisplayDelegateInternal = dataDisplayDelegate;
    const tooltips = [
      ["distance", i18nString6(UIStrings6.distanceFromWindowObject)],
      ["shallowSize", i18nString6(UIStrings6.sizeOfTheObjectItselfInBytes)],
      ["retainedSize", i18nString6(UIStrings6.sizeOfTheObjectPlusTheGraphIt)]
    ];
    for (const info of tooltips) {
      const headerCell = this.headerTableHeader(info[0]);
      if (headerCell) {
        headerCell.setAttribute("title", info[1]);
      }
    }
    this.recursiveSortingDepth = 0;
    this.populatedAndSorted = false;
    this.nameFilter = null;
    this.nodeFilterInternal = new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter();
    this.addEventListener("SortingComplete" /* SortingComplete */, this.sortingComplete, this);
    this.addEventListener(DataGrid5.DataGrid.Events.SORTING_CHANGED, this.sortingChanged, this);
    this.setRowContextMenuCallback(this.populateContextMenu.bind(this));
  }
  async setDataSource(_snapshot, _nodeIndex) {
  }
  isFilteredOut(node) {
    const nameFilterValue = this.nameFilter ? this.nameFilter.value().toLowerCase() : "";
    if (nameFilterValue && (node instanceof HeapSnapshotDiffNode || node instanceof HeapSnapshotConstructorNode) && node.filteredOut(nameFilterValue)) {
      return true;
    }
    return false;
  }
  heapProfilerModel() {
    return this.heapProfilerModelInternal;
  }
  dataDisplayDelegate() {
    return this.dataDisplayDelegateInternal;
  }
  nodeFilter() {
    return this.nodeFilterInternal;
  }
  setNameFilter(nameFilter) {
    this.nameFilter = nameFilter;
  }
  defaultPopulateCount() {
    return 100;
  }
  disposeAllNodes() {
    const children = this.topLevelNodes();
    for (let i = 0, l = children.length; i < l; ++i) {
      children[i].dispose();
    }
  }
  wasShown() {
    super.wasShown();
    if (this.nameFilter) {
      this.nameFilter.addEventListener(UI7.Toolbar.ToolbarInput.Event.TEXT_CHANGED, this.onNameFilterChanged, this);
      this.updateVisibleNodes(true);
    }
    if (this.populatedAndSorted) {
      this.dispatchEventToListeners("ContentShown" /* ContentShown */, this);
    }
  }
  sortingComplete() {
    this.removeEventListener("SortingComplete" /* SortingComplete */, this.sortingComplete, this);
    this.populatedAndSorted = true;
    this.dispatchEventToListeners("ContentShown" /* ContentShown */, this);
  }
  willHide() {
    super.willHide();
    if (this.nameFilter) {
      this.nameFilter.removeEventListener(UI7.Toolbar.ToolbarInput.Event.TEXT_CHANGED, this.onNameFilterChanged, this);
    }
  }
  populateContextMenu(contextMenu, gridNode) {
    const node = gridNode;
    node.populateContextMenu(contextMenu, this.dataDisplayDelegateInternal, this.heapProfilerModel());
    if (node instanceof HeapSnapshotGenericObjectNode && node.linkElement) {
      contextMenu.appendApplicableItems(node.linkElement);
    }
  }
  resetSortingCache() {
    delete this.lastSortColumnId;
    delete this.lastSortAscending;
  }
  topLevelNodes() {
    return this.rootNode().children;
  }
  revealObjectByHeapSnapshotId(_heapSnapshotObjectId) {
    return Promise.resolve(null);
  }
  resetNameFilter() {
    if (this.nameFilter) {
      this.nameFilter.setValue("");
    }
  }
  onNameFilterChanged() {
    this.updateVisibleNodes(true);
    this.deselectFilteredNodes();
  }
  deselectFilteredNodes() {
    let currentNode = this.selectedNode;
    while (currentNode) {
      if (this.selectedNode && this.isFilteredOut(currentNode)) {
        this.selectedNode.deselect();
        this.selectedNode = null;
        return;
      }
      currentNode = currentNode.parent;
    }
  }
  sortFields(_sortColumnId, _ascending) {
    throw new Error("Not implemented");
  }
  sortingChanged() {
    const sortAscending = this.isSortOrderAscending();
    const sortColumnId = this.sortColumnId();
    if (this.lastSortColumnId === sortColumnId && this.lastSortAscending === sortAscending) {
      return;
    }
    this.lastSortColumnId = sortColumnId;
    this.lastSortAscending = sortAscending;
    const sortFields = this.sortFields(sortColumnId || "", sortAscending);
    function sortByTwoFields(nodeA, nodeB) {
      let field1 = nodeA[sortFields.fieldName1];
      let field2 = nodeB[sortFields.fieldName1];
      let result = field1 < field2 ? -1 : field1 > field2 ? 1 : 0;
      if (!sortFields.ascending1) {
        result = -result;
      }
      if (result !== 0) {
        return result;
      }
      field1 = nodeA[sortFields.fieldName2];
      field2 = nodeB[sortFields.fieldName2];
      result = field1 < field2 ? -1 : field1 > field2 ? 1 : 0;
      if (!sortFields.ascending2) {
        result = -result;
      }
      return result;
    }
    this.performSorting(sortByTwoFields);
  }
  performSorting(sortFunction) {
    this.recursiveSortingEnter();
    const children = this.allChildren(this.rootNode());
    this.rootNode().removeChildren();
    children.sort(sortFunction);
    for (let i = 0, l = children.length; i < l; ++i) {
      const child = children[i];
      this.appendChildAfterSorting(child);
      if (child.populated) {
        void child.sort();
      }
    }
    this.recursiveSortingLeave();
  }
  appendChildAfterSorting(child) {
    const revealed = child.revealed;
    this.rootNode().appendChild(child);
    child.revealed = revealed;
  }
  recursiveSortingEnter() {
    ++this.recursiveSortingDepth;
  }
  recursiveSortingLeave() {
    if (!this.recursiveSortingDepth) {
      return;
    }
    if (--this.recursiveSortingDepth) {
      return;
    }
    this.updateVisibleNodes(true);
    this.dispatchEventToListeners("SortingComplete" /* SortingComplete */);
  }
  updateVisibleNodes(_force) {
  }
  allChildren(parent) {
    return parent.children;
  }
  insertChild(parent, node, index) {
    parent.insertChild(node, index);
  }
  removeChildByIndex(parent, index) {
    parent.removeChild(parent.children[index]);
  }
  removeAllChildren(parent) {
    parent.removeChildren();
  }
  async dataSourceChanged() {
    throw new Error("Not implemented");
  }
};
var HeapSnapshotSortableDataGridEvents = /* @__PURE__ */ ((HeapSnapshotSortableDataGridEvents2) => {
  HeapSnapshotSortableDataGridEvents2["ContentShown"] = "ContentShown";
  HeapSnapshotSortableDataGridEvents2["SortingComplete"] = "SortingComplete";
  HeapSnapshotSortableDataGridEvents2["ExpandRetainersComplete"] = "ExpandRetainersComplete";
  HeapSnapshotSortableDataGridEvents2["AggregatesReceived"] = "AggregatesReceived";
  return HeapSnapshotSortableDataGridEvents2;
})(HeapSnapshotSortableDataGridEvents || {});
var HeapSnapshotViewportDataGrid = class extends HeapSnapshotSortableDataGrid {
  topPaddingHeight;
  bottomPaddingHeight;
  selectedNode;
  scrollToResolveCallback;
  constructor(heapProfilerModel, dataDisplayDelegate, dataGridParameters) {
    super(heapProfilerModel, dataDisplayDelegate, dataGridParameters);
    this.scrollContainer.addEventListener("scroll", this.onScroll.bind(this), true);
    this.topPaddingHeight = 0;
    this.bottomPaddingHeight = 0;
    this.selectedNode = null;
  }
  topLevelNodes() {
    return this.allChildren(this.rootNode());
  }
  appendChildAfterSorting(_child) {
  }
  updateVisibleNodes(force) {
    const guardZoneHeight = 40;
    const scrollHeight = this.scrollContainer.scrollHeight;
    let scrollTop = this.scrollContainer.scrollTop;
    let scrollBottom = scrollHeight - scrollTop - this.scrollContainer.offsetHeight;
    scrollTop = Math.max(0, scrollTop - guardZoneHeight);
    scrollBottom = Math.max(0, scrollBottom - guardZoneHeight);
    let viewPortHeight = scrollHeight - scrollTop - scrollBottom;
    if (!force && scrollTop >= this.topPaddingHeight && scrollBottom >= this.bottomPaddingHeight) {
      return;
    }
    const hysteresisHeight = 500;
    scrollTop -= hysteresisHeight;
    viewPortHeight += 2 * hysteresisHeight;
    const selectedNode = this.selectedNode;
    this.rootNode().removeChildren();
    this.topPaddingHeight = 0;
    this.bottomPaddingHeight = 0;
    this.addVisibleNodes(this.rootNode(), scrollTop, scrollTop + viewPortHeight);
    this.setVerticalPadding(this.topPaddingHeight, this.bottomPaddingHeight);
    if (selectedNode) {
      if (selectedNode.parent) {
        selectedNode.select(true);
      } else {
        this.selectedNode = selectedNode;
      }
    }
  }
  addVisibleNodes(parentNode, topBound, bottomBound) {
    if (!parentNode.expanded) {
      return 0;
    }
    const children = this.allChildren(parentNode);
    let topPadding = 0;
    let i = 0;
    for (; i < children.length; ++i) {
      const child = children[i];
      if (this.isFilteredOut(child)) {
        continue;
      }
      const newTop = topPadding + this.nodeHeight(child);
      if (newTop > topBound) {
        break;
      }
      topPadding = newTop;
    }
    let position = topPadding;
    for (; i < children.length && position < bottomBound; ++i) {
      const child = children[i];
      if (this.isFilteredOut(child)) {
        continue;
      }
      const hasChildren = child.hasChildren();
      child.removeChildren();
      child.setHasChildren(hasChildren);
      parentNode.appendChild(child);
      position += child.nodeSelfHeight();
      position += this.addVisibleNodes(child, topBound - position, bottomBound - position);
    }
    let bottomPadding = 0;
    for (; i < children.length; ++i) {
      const child = children[i];
      if (this.isFilteredOut(child)) {
        continue;
      }
      bottomPadding += this.nodeHeight(child);
    }
    this.topPaddingHeight += topPadding;
    this.bottomPaddingHeight += bottomPadding;
    return position + bottomPadding;
  }
  nodeHeight(node) {
    let result = node.nodeSelfHeight();
    if (!node.expanded) {
      return result;
    }
    const children = this.allChildren(node);
    for (let i = 0; i < children.length; i++) {
      result += this.nodeHeight(children[i]);
    }
    return result;
  }
  revealTreeNode(pathToReveal) {
    const height = this.calculateOffset(pathToReveal);
    const node = pathToReveal[pathToReveal.length - 1];
    const scrollTop = this.scrollContainer.scrollTop;
    const scrollBottom = scrollTop + this.scrollContainer.offsetHeight;
    if (height >= scrollTop && height < scrollBottom) {
      if (!node.dataGrid) {
        this.updateVisibleNodes(true);
      }
      return Promise.resolve(node);
    }
    const scrollGap = 40;
    this.scrollContainer.scrollTop = Math.max(0, height - scrollGap);
    this.updateVisibleNodes(true);
    if (!node.dataGrid) {
      this.scrollContainer.scrollTop = Math.max(0, height - scrollGap);
      this.updateVisibleNodes(true);
    }
    return new Promise((resolve) => {
      if (this.scrollToResolveCallback) {
        this.scrollToResolveCallback();
      }
      this.scrollToResolveCallback = resolve.bind(null, node);
      this.scrollContainer.window().requestAnimationFrame(() => {
        if (!this.scrollToResolveCallback) {
          return;
        }
        this.updateVisibleNodes(!node.dataGrid);
        this.scrollToResolveCallback();
        this.scrollToResolveCallback = null;
      });
    });
  }
  calculateOffset(pathToReveal) {
    let parentNode = this.rootNode();
    let height = 0;
    if (pathToReveal.length === 0) {
      return 0;
    }
    for (let i = 0; i < pathToReveal.length; ++i) {
      const node = pathToReveal[i];
      const children = this.allChildren(parentNode);
      for (let j = 0; j < children.length; ++j) {
        const child = children[j];
        if (node === child) {
          height += node.nodeSelfHeight();
          break;
        }
        height += this.nodeHeight(child);
      }
      parentNode = node;
    }
    return height - pathToReveal[pathToReveal.length - 1].nodeSelfHeight();
  }
  allChildren(parent) {
    const children = adjacencyMap.get(parent) || [];
    if (!adjacencyMap.has(parent)) {
      adjacencyMap.set(parent, children);
    }
    return children;
  }
  appendNode(parent, node) {
    this.allChildren(parent).push(node);
  }
  insertChild(parent, node, index) {
    this.allChildren(parent).splice(index, 0, node);
  }
  removeChildByIndex(parent, index) {
    this.allChildren(parent).splice(index, 1);
  }
  removeAllChildren(parent) {
    adjacencyMap.delete(parent);
  }
  removeTopLevelNodes() {
    this.disposeAllNodes();
    this.rootNode().removeChildren();
    this.removeAllChildren(this.rootNode());
  }
  onResize() {
    super.onResize();
    this.updateVisibleNodes(false);
  }
  onScroll(_event) {
    this.updateVisibleNodes(false);
    if (this.scrollToResolveCallback) {
      this.scrollToResolveCallback();
      this.scrollToResolveCallback = null;
    }
  }
};
var HeapSnapshotContainmentDataGrid = class extends HeapSnapshotSortableDataGrid {
  constructor(heapProfilerModel, dataDisplayDelegate, displayName, columns) {
    const defaultColumns = [
      { id: "object", title: i18nString6(UIStrings6.object), disclosure: true, sortable: true },
      { id: "distance", title: i18nString6(UIStrings6.distance), width: "70px", sortable: true, fixedWidth: true },
      {
        id: "shallowSize",
        title: i18nString6(UIStrings6.shallowSize),
        width: "110px",
        sortable: true,
        fixedWidth: true
      },
      {
        id: "retainedSize",
        title: i18nString6(UIStrings6.retainedSize),
        width: "110px",
        sortable: true,
        fixedWidth: true,
        sort: DataGrid5.DataGrid.Order.Descending
      }
    ];
    columns = columns || defaultColumns;
    super(heapProfilerModel, dataDisplayDelegate, { displayName, columns });
  }
  async setDataSource(snapshot, nodeIndex, nodeId) {
    this.snapshot = snapshot;
    const node = new HeapSnapshotModel3.HeapSnapshotModel.Node(
      nodeId ?? -1,
      "root",
      0,
      nodeIndex || snapshot.rootNodeIndex,
      0,
      0,
      ""
    );
    this.setRootNode(this.createRootNode(snapshot, node));
    void this.rootNode().sort();
  }
  createRootNode(snapshot, node) {
    const fakeEdge = new HeapSnapshotModel3.HeapSnapshotModel.Edge("", node, "", -1);
    return new HeapSnapshotObjectNode(this, snapshot, fakeEdge, null);
  }
  sortingChanged() {
    const rootNode = this.rootNode();
    if (rootNode.hasChildren()) {
      void rootNode.sort();
    }
  }
};
var HeapSnapshotRetainmentDataGrid = class extends HeapSnapshotContainmentDataGrid {
  resetRetainersButton;
  constructor(heapProfilerModel, dataDisplayDelegate) {
    const columns = [
      { id: "object", title: i18nString6(UIStrings6.object), disclosure: true, sortable: true },
      {
        id: "distance",
        title: i18nString6(UIStrings6.distance),
        width: "70px",
        sortable: true,
        fixedWidth: true,
        sort: DataGrid5.DataGrid.Order.Ascending
      },
      { id: "shallowSize", title: i18nString6(UIStrings6.shallowSize), width: "110px", sortable: true, fixedWidth: true },
      { id: "retainedSize", title: i18nString6(UIStrings6.retainedSize), width: "110px", sortable: true, fixedWidth: true }
    ];
    super(heapProfilerModel, dataDisplayDelegate, i18nString6(UIStrings6.heapSnapshotRetainment), columns);
  }
  createRootNode(snapshot, node) {
    const fakeEdge = new HeapSnapshotModel3.HeapSnapshotModel.Edge("", node, "", -1);
    return new HeapSnapshotRetainingObjectNode(this, snapshot, fakeEdge, null);
  }
  sortFields(sortColumn, sortAscending) {
    switch (sortColumn) {
      case "object":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("name", sortAscending, "count", false);
      case "count":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("count", sortAscending, "name", true);
      case "shallowSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("shallowSize", sortAscending, "name", true);
      case "retainedSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("retainedSize", sortAscending, "name", true);
      case "distance":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("distance", sortAscending, "name", true);
      default:
        throw new Error(`Unknown column ${sortColumn}`);
    }
  }
  reset() {
    this.rootNode().removeChildren();
    this.resetSortingCache();
  }
  updateResetButtonVisibility() {
    void this.snapshot?.areNodesIgnoredInRetainersView().then((value2) => {
      this.resetRetainersButton?.setVisible(value2);
    });
  }
  async setDataSource(snapshot, nodeIndex, nodeId) {
    await super.setDataSource(snapshot, nodeIndex, nodeId);
    this.rootNode().expand();
    this.updateResetButtonVisibility();
  }
  async dataSourceChanged() {
    this.reset();
    await this.rootNode().sort();
    this.rootNode().expand();
    this.updateResetButtonVisibility();
  }
};
var HeapSnapshotRetainmentDataGridEvents = /* @__PURE__ */ ((HeapSnapshotRetainmentDataGridEvents2) => {
  HeapSnapshotRetainmentDataGridEvents2["ExpandRetainersComplete"] = "ExpandRetainersComplete";
  return HeapSnapshotRetainmentDataGridEvents2;
})(HeapSnapshotRetainmentDataGridEvents || {});
var HeapSnapshotConstructorsDataGrid = class extends HeapSnapshotViewportDataGrid {
  profileIndex = -1;
  objectIdToSelect = null;
  nextRequestedFilter = null;
  lastFilter;
  filterInProgress;
  filterTotalCount;
  filterTotalSize;
  constructor(heapProfilerModel, dataDisplayDelegate) {
    const columns = [
      { id: "object", title: i18nString6(UIStrings6.constructorString), disclosure: true, sortable: true },
      { id: "distance", title: i18nString6(UIStrings6.distance), width: "70px", sortable: true, fixedWidth: true },
      {
        id: "shallowSize",
        title: i18nString6(UIStrings6.shallowSize),
        width: "110px",
        sortable: true,
        fixedWidth: true
      },
      {
        id: "retainedSize",
        title: i18nString6(UIStrings6.retainedSize),
        width: "110px",
        sort: DataGrid5.DataGrid.Order.Descending,
        sortable: true,
        fixedWidth: true
      }
    ];
    super(
      heapProfilerModel,
      dataDisplayDelegate,
      {
        displayName: i18nString6(UIStrings6.heapSnapshotConstructors).toString(),
        columns
      }
    );
  }
  sortFields(sortColumn, sortAscending) {
    switch (sortColumn) {
      case "object":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("name", sortAscending, "retainedSize", false);
      case "distance":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig(
          "distance",
          sortAscending,
          "retainedSize",
          false
        );
      case "shallowSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("shallowSize", sortAscending, "name", true);
      case "retainedSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("retainedSize", sortAscending, "name", true);
      default:
        throw new Error(`Unknown column ${sortColumn}`);
    }
  }
  async revealObjectByHeapSnapshotId(id) {
    if (!this.snapshot) {
      this.objectIdToSelect = id;
      return null;
    }
    const classKey = await this.snapshot.nodeClassKey(parseInt(id, 10));
    if (!classKey) {
      return null;
    }
    const topLevelNodes = this.topLevelNodes();
    const parent = topLevelNodes.find((classNode) => classNode.classKey === classKey);
    if (!parent) {
      return null;
    }
    const nodes = await parent.populateNodeBySnapshotObjectId(parseInt(id, 10));
    return nodes.length ? await this.revealTreeNode(nodes) : null;
  }
  clear() {
    this.nextRequestedFilter = null;
    this.lastFilter = null;
    this.removeTopLevelNodes();
  }
  async setDataSource(snapshot, _nodeIndex) {
    this.snapshot = snapshot;
    if (this.profileIndex === -1) {
      void this.populateChildren();
    }
    if (this.objectIdToSelect) {
      void this.revealObjectByHeapSnapshotId(this.objectIdToSelect);
      this.objectIdToSelect = null;
    }
  }
  setSelectionRange(minNodeId, maxNodeId) {
    this.nodeFilterInternal = new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter(minNodeId, maxNodeId);
    void this.populateChildren(this.nodeFilterInternal);
  }
  setAllocationNodeId(allocationNodeId) {
    this.nodeFilterInternal = new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter();
    this.nodeFilterInternal.allocationNodeId = allocationNodeId;
    void this.populateChildren(this.nodeFilterInternal);
  }
  aggregatesReceived(nodeFilter, aggregates) {
    this.filterInProgress = null;
    if (this.nextRequestedFilter && this.snapshot) {
      void this.snapshot.aggregatesWithFilter(this.nextRequestedFilter).then(this.aggregatesReceived.bind(this, this.nextRequestedFilter));
      this.filterInProgress = this.nextRequestedFilter;
      this.nextRequestedFilter = null;
    }
    this.removeTopLevelNodes();
    this.resetSortingCache();
    this.filterTotalCount = 0;
    this.filterTotalSize = 0;
    for (const classKey in aggregates) {
      const aggregate = aggregates[classKey];
      this.filterTotalCount += aggregate.count;
      this.filterTotalSize += aggregate.self;
      this.appendNode(
        this.rootNode(),
        new HeapSnapshotConstructorNode(this, classKey, aggregate, nodeFilter)
      );
    }
    this.sortingChanged();
    this.lastFilter = nodeFilter;
    this.dispatchEventToListeners(
      "AggregatesReceived" /* AggregatesReceived */,
      { count: this.filterTotalCount, size: this.filterTotalSize }
    );
  }
  async populateChildren(maybeNodeFilter) {
    const nodeFilter = maybeNodeFilter || new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter();
    if (this.filterInProgress) {
      this.nextRequestedFilter = this.filterInProgress.equals(nodeFilter) ? null : nodeFilter;
      return;
    }
    if (this.lastFilter?.equals(nodeFilter)) {
      return;
    }
    this.filterInProgress = nodeFilter;
    if (this.snapshot) {
      const aggregates = await this.snapshot.aggregatesWithFilter(nodeFilter);
      this.aggregatesReceived(nodeFilter, aggregates);
    }
  }
  filterSelectIndexChanged(profiles, profileIndex, filterName) {
    this.profileIndex = profileIndex;
    this.nodeFilterInternal = void 0;
    if (profileIndex !== -1) {
      const minNodeId = profileIndex > 0 ? profiles[profileIndex - 1].maxJSObjectId : 0;
      const maxNodeId = profiles[profileIndex].maxJSObjectId;
      this.nodeFilterInternal = new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter(minNodeId, maxNodeId);
    } else if (filterName !== void 0) {
      this.nodeFilterInternal = new HeapSnapshotModel3.HeapSnapshotModel.NodeFilter();
      this.nodeFilterInternal.filterName = filterName;
    }
    void this.populateChildren(this.nodeFilterInternal);
  }
};
var HeapSnapshotDiffDataGrid = class extends HeapSnapshotViewportDataGrid {
  baseSnapshot;
  constructor(heapProfilerModel, dataDisplayDelegate) {
    const columns = [
      { id: "object", title: i18nString6(UIStrings6.constructorString), disclosure: true, sortable: true },
      { id: "addedCount", title: i18nString6(UIStrings6.New), width: "75px", sortable: true, fixedWidth: true },
      { id: "removedCount", title: i18nString6(UIStrings6.Deleted), width: "75px", sortable: true, fixedWidth: true },
      { id: "countDelta", title: i18nString6(UIStrings6.Delta), width: "65px", sortable: true, fixedWidth: true },
      {
        id: "addedSize",
        title: i18nString6(UIStrings6.allocSize),
        width: "75px",
        sortable: true,
        fixedWidth: true,
        sort: DataGrid5.DataGrid.Order.Descending
      },
      { id: "removedSize", title: i18nString6(UIStrings6.freedSize), width: "75px", sortable: true, fixedWidth: true },
      { id: "sizeDelta", title: i18nString6(UIStrings6.sizeDelta), width: "75px", sortable: true, fixedWidth: true }
    ];
    super(
      heapProfilerModel,
      dataDisplayDelegate,
      { displayName: i18nString6(UIStrings6.heapSnapshotDiff).toString(), columns }
    );
  }
  defaultPopulateCount() {
    return 50;
  }
  sortFields(sortColumn, sortAscending) {
    switch (sortColumn) {
      case "object":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("name", sortAscending, "count", false);
      case "addedCount":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("addedCount", sortAscending, "name", true);
      case "removedCount":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("removedCount", sortAscending, "name", true);
      case "countDelta":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("countDelta", sortAscending, "name", true);
      case "addedSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("addedSize", sortAscending, "name", true);
      case "removedSize":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("removedSize", sortAscending, "name", true);
      case "sizeDelta":
        return new HeapSnapshotModel3.HeapSnapshotModel.ComparatorConfig("sizeDelta", sortAscending, "name", true);
      default:
        throw new Error(`Unknown column ${sortColumn}`);
    }
  }
  async setDataSource(snapshot, _nodeIndex) {
    this.snapshot = snapshot;
  }
  setBaseDataSource(baseSnapshot) {
    this.baseSnapshot = baseSnapshot;
    this.removeTopLevelNodes();
    this.resetSortingCache();
    if (this.baseSnapshot === this.snapshot) {
      this.dispatchEventToListeners("SortingComplete" /* SortingComplete */);
      return;
    }
    void this.populateChildren();
  }
  async populateChildren() {
    if (this.snapshot === null || this.baseSnapshot?.uid === void 0) {
      throw new Error("Data sources have not been set correctly");
    }
    const interfaceDefinitions = await this.snapshot.interfaceDefinitions();
    const aggregatesForDiff = await this.baseSnapshot.aggregatesForDiff(interfaceDefinitions);
    const diffByClassKey = await this.snapshot.calculateSnapshotDiff(this.baseSnapshot.uid, aggregatesForDiff);
    for (const classKey in diffByClassKey) {
      const diff = diffByClassKey[classKey];
      this.appendNode(this.rootNode(), new HeapSnapshotDiffNode(this, classKey, diff));
    }
    this.sortingChanged();
  }
};
var AllocationDataGrid = class extends HeapSnapshotViewportDataGrid {
  topNodes;
  constructor(heapProfilerModel, dataDisplayDelegate) {
    const columns = [
      { id: "liveCount", title: i18nString6(UIStrings6.liveCount), width: "75px", sortable: true, fixedWidth: true },
      { id: "count", title: i18nString6(UIStrings6.count), width: "65px", sortable: true, fixedWidth: true },
      { id: "liveSize", title: i18nString6(UIStrings6.liveSize), width: "75px", sortable: true, fixedWidth: true },
      {
        id: "size",
        title: i18nString6(UIStrings6.size),
        width: "75px",
        sortable: true,
        fixedWidth: true,
        sort: DataGrid5.DataGrid.Order.Descending
      },
      { id: "name", title: i18nString6(UIStrings6.function), disclosure: true, sortable: true }
    ];
    super(
      heapProfilerModel,
      dataDisplayDelegate,
      { displayName: i18nString6(UIStrings6.allocation).toString(), columns }
    );
  }
  async setDataSource(snapshot, _nodeIndex) {
    this.snapshot = snapshot;
    this.topNodes = await this.snapshot.allocationTracesTops();
    this.populateChildren();
  }
  populateChildren() {
    this.removeTopLevelNodes();
    const root = this.rootNode();
    const tops = this.topNodes || [];
    for (const top of tops) {
      this.appendNode(root, new AllocationGridNode(this, top));
    }
    this.updateVisibleNodes(true);
  }
  sortingChanged() {
    if (this.topNodes !== void 0) {
      this.topNodes.sort(this.createComparator());
      this.rootNode().removeChildren();
      this.populateChildren();
    }
  }
  createComparator() {
    const fieldName = this.sortColumnId();
    const compareResult = this.sortOrder() === DataGrid5.DataGrid.Order.Ascending ? 1 : -1;
    function compare(a, b) {
      if (a[fieldName] > b[fieldName]) {
        return compareResult;
      }
      if (a[fieldName] < b[fieldName]) {
        return -compareResult;
      }
      return 0;
    }
    return compare;
  }
};

// ../../front_end/panels/profiler/ModuleUIStrings.ts
var UIStrings7 = {
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  buildingEdgeIndexes: "Building edge indexes\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  buildingRetainers: "Building retainers\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  propagatingDomState: "Propagating DOM state\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel. Flag here
   * refers to the programming concept for a piece of binary data (yes/no).
   */
  calculatingNodeFlags: "Calculating node flags\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingDistances: "Calculating distances\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingShallowSizes: "Calculating shallow sizes\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingRetainedSizes: "Calculating retained sizes\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  buildingDominatedNodes: "Building dominated nodes\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   * During this step, names are assigned to objects in the heap snapshot.
   */
  calculatingObjectNames: "Calculating object names\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingStatistics: "Calculating statistics\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingSamples: "Calculating samples\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  buildingLocations: "Building locations\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  calculatingNativeContextAttribution: "Calculating native context attribution\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  finishedProcessing: "Finished processing",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  buildingAllocationStatistics: "Building allocation statistics\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  done: "Done",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  processingSnapshot: "Processing snapshot\u2026",
  /**
   * @description Text to indicate the status of a heap snapshot in the Performance panel.
   */
  parsingStrings: "Parsing strings\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingSnapshotInfo: "Loading snapshot info\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   * @example {38} PH1
   */
  loadingNodesD: "Loading nodes\u2026 {PH1}%",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   * @example {30} PH1
   */
  loadingEdgesD: "Loading edges\u2026 {PH1}%",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   * @example {30} PH1
   */
  loadingAllocationTracesD: "Loading allocation traces\u2026 {PH1}%",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingSamples: "Loading samples\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingLocations: "Loading locations\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingScopes: "Loading scopes\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingScopeContextVars: "Loading scope context vars\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingScopeUses: "Loading scope uses\u2026",
  /**
   * @description Text in heap snapshot loader of the Memory panel when taking a heap snapshot.
   */
  loadingStrings: "Loading strings\u2026"
};

// ../../front_end/panels/profiler/HeapSnapshotView.ts
var { Directives: { live }, html: html7, nothing: nothing4, render: render7 } = Lit2;
var { widget: widget3 } = UI8.Widget;
var UIStrings8 = {
  /**
   * @description Text to find an item.
   */
  find: "Find",
  /**
   * @description Perspective dropdown option to view the heap by object containment hierarchy.
   */
  containment: "Containment",
  /**
   * @description Pane title showing objects holding references to the selected object.
   */
  retainers: "Retainers",
  /**
   * @description Tab title for the allocation stack trace view in heap snapshots.
   */
  allocationStack: "Allocation stack",
  /**
   * @description Screen reader label for a select box that chooses the perspective in the Memory panel when viewing a heap snapshot.
   */
  perspective: "Perspective",
  /**
   * @description Screen reader label for a select box that chooses the snapshot to use as a base in the Memory panel when viewing a heap snapshot.
   */
  baseSnapshot: "Base snapshot",
  /**
   * @description Text to filter result items.
   */
  filter: "Filter",
  /**
   * @description Placeholder text in the filter bar to filter by JavaScript class names for a heap.
   */
  filterByClass: "Filter by class",
  /**
   * @description Label on the heap statistics pie chart representing V8 compiled code.
   */
  code: "Code",
  /**
   * @description Label on the heap statistics pie chart representing JavaScript strings.
   */
  strings: "Strings",
  /**
   * @description Label on the heap statistics pie chart representing JavaScript arrays.
   */
  jsArrays: "JS arrays",
  /**
   * @description Label on the heap statistics pie chart representing JavaScript typed arrays.
   */
  typedArrays: "Typed arrays",
  /**
   * @description Label on the heap statistics pie chart representing V8 system objects.
   */
  systemObjects: "System objects",
  /**
   * @description Label on the heap statistics pie chart representing other JavaScript objects.
   */
  otherJSObjects: "Other JS objects",
  /**
   * @description Label on the heap statistics pie chart representing non-JavaScript objects (such as HTML and CSS).
   */
  otherNonJSObjects: "Other non-JS objects (such as HTML and CSS)",
  /**
   * @description Filter dropdown option in the summary view to show all objects without filtering.
   */
  allObjects: "All objects",
  /**
   * @description Filter dropdown option to show objects allocated before a previous heap snapshot.
   * @example {Profile 2} PH1
   */
  objectsAllocatedBeforeS: "Objects allocated before {PH1}",
  /**
   * @description Filter dropdown option to show objects allocated between two specific heap snapshots.
   * @example {Profile 1} PH1
   * @example {Profile 2} PH2
   */
  objectsAllocatedBetweenSAndS: "Objects allocated between {PH1} and {PH2}",
  /**
   * @description An option which will filter the heap snapshot to show only
   * strings which exactly match at least one other string.
   */
  duplicatedStrings: "Duplicated strings",
  /**
   * @description An option which will filter the heap snapshot to show only
   * detached DOM nodes and other objects kept alive by detached DOM nodes.
   */
  objectsRetainedByDetachedDomNodes: "Objects retained by detached DOM nodes",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects kept alive by contexts.
   */
  objectsRetainedByContexts: "Objects retained by contexts",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects kept alive by the DevTools console.
   */
  objectsRetainedByConsole: "Objects retained by DevTools Console",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects retained by event handlers.
   */
  objectsRetainedByEventHandlers: "Objects retained by event handlers",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects attributed to a specific native context (roughly, a JavaScript
   * realm such as a frame). PH1 is a name identifying the context
   * (often a URL) which may be empty, PH2 is the id of the native context
   * object, and PH3 is the context's attributed size.
   * @example {https://example.com/ } PH1
   * @example {1234} PH2
   * @example {1.2 MB} PH3
   */
  objectsAttributedToNativeContextS: "Native context {PH1}@{PH2} ({PH3})",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects which are shared between multiple native contexts (roughly,
   * JavaScript realms such as frames). PH1 is their total size.
   * @example {1.2 MB} PH1
   */
  objectsSharedBetweenNativeContextsS: "Objects shared between native contexts ({PH1})",
  /**
   * @description An option which will filter the heap snapshot to show only
   * objects which could not be attributed to any single native context
   * (roughly, a JavaScript realm such as a frame). PH1 is their
   * total size.
   * @example {1.2 MB} PH1
   */
  objectsNotAttributedToNativeContextS: "Objects not attributed to a native context ({PH1})",
  /**
   * @description Perspective dropdown option to view heap snapshot objects grouped by constructor.
   */
  summary: "Summary",
  /**
   * @description Perspective dropdown option to compare differences between two heap snapshots.
   */
  comparison: "Comparison",
  /**
   * @description Perspective dropdown option to view memory allocations by function.
   */
  allocation: "Allocation",
  /**
   * @description Label for memory objects that are currently alive in the heap.
   */
  liveObjects: "Live objects",
  /**
   * @description Perspective dropdown option to view heap memory breakdown charts.
   */
  statistics: "Statistics",
  /**
   * @description Name for the heap snapshot profiling type in the Memory panel.
   */
  heapSnapshot: "Heap snapshot",
  /**
   * @description Button text to capture a new heap snapshot.
   */
  takeHeapSnapshot: "Take heap snapshot",
  /**
   * @description Header for the list of captured heap snapshot profiles.
   */
  heapSnapshots: "Heap snapshots",
  /**
   * @description Description for the heap snapshot profiling type option in the Memory panel.
   */
  heapSnapshotProfilesShowMemory: "See the memory distribution of JavaScript objects and related DOM nodes",
  /**
   * @description Progress update that the profiler is capturing a snapshot of the heap.
   */
  snapshotting: "Snapshotting\u2026",
  /**
   * @description Default title for a captured heap snapshot profile.
   * @example {1} PH1
   */
  snapshotD: "Snapshot {PH1}",
  /**
   * @description Text for a percentage value.
   * @example {13.0} PH1
   */
  percentagePlaceholder: "{PH1}%",
  /**
   * @description Name for the allocation timeline profiling option in the Memory panel.
   */
  allocationInstrumentationOn: "Allocations on timeline",
  /**
   * @description Button text to stop recording an allocation timeline or heap profile.
   */
  stopRecordingHeapProfile: "Stop recording heap profile",
  /**
   * @description Button text to start recording an allocation timeline or heap profile.
   */
  startRecordingHeapProfile: "Start recording heap profile",
  /**
   * @description Checkbox label to enable recording stack traces for memory allocations.
   * A stack trace is a list of functions that were called.
   * This option turns on recording of a stack trace at each allocation.
   * The recording itself is a somewhat expensive operation, so turning this option on, the website's performance may be affected negatively (e.g. everything becomes slower).
   */
  recordAllocationStacksExtra: "Allocation stack traces (more overhead)",
  /**
   * @description Status message displayed while recording a memory profile.
   */
  recording: "Recording\u2026",
  /**
   * @description Header for the list of captured allocation timeline profiles.
   */
  allocationTimelines: "Allocation timelines",
  /**
   * @description Description for the 'Allocation timeline' tool in the Memory panel.
   */
  AllocationTimelinesShowInstrumented: "Record memory allocations over time and isolate memory leaks by selecting intervals with allocations that are still alive",
  /**
   * @description Text when something is loading.
   */
  loading: "Loading\u2026",
  /**
   * @description Status message showing progress percentage while saving a heap snapshot file.
   * @example {30} PH1
   */
  savingD: "Saving\u2026 {PH1}%",
  /**
   * @description Title for the heap memory usage chart in allocation timeline overview.
   */
  heapMemoryUsage: "Heap memory usage",
  /**
   * @description Text of a DOM element in heap snapshot view of a profiler tool.
   */
  stackWasNotRecordedForThisObject: "Stack wasn\u2019t recorded for this object because it had been allocated before this profile recording started",
  /**
   * @description Button label in the Retainers view to restore all ignored retainers.
   * This text is on a button to undo all previous "Ignore this retainer" actions.
   */
  restoreIgnoredRetainers: "Restore ignored retainers",
  /**
   * @description Text in heap snapshot view showing summary stats (count of objects and total shallow size) for the selected filter.
   * @example {1,000} PH1
   * @example {1.5 MB} PH2
   */
  filterSummarySObjectsS: "{PH1} objects ({PH2})"
};
var str_7 = i18n15.i18n.registerUIStrings("panels/profiler/HeapSnapshotView.ts", UIStrings8);
var i18nString7 = i18n15.i18n.getLocalizedString.bind(void 0, str_7);
var moduleUIstr_ = i18n15.i18n.registerUIStrings("panels/profiler/ModuleUIStrings.ts", UIStrings7);
var moduleI18nString = i18n15.i18n.getLocalizedString.bind(void 0, moduleUIstr_);
var PerspectiveType = /* @__PURE__ */ ((PerspectiveType2) => {
  PerspectiveType2["SUMMARY"] = "Summary";
  PerspectiveType2["COMPARISON"] = "Comparison";
  PerspectiveType2["CONTAINMENT"] = "Containment";
  PerspectiveType2["ALLOCATION"] = "Allocation";
  PerspectiveType2["STATISTICS"] = "Statistics";
  return PerspectiveType2;
})(PerspectiveType || {});
var gridsByTarget = /* @__PURE__ */ new WeakMap();
function masterGridForPerspective(state, perspectiveType) {
  switch (perspectiveType) {
    case "Summary" /* SUMMARY */:
      return state.constructorsDataGrid;
    case "Comparison" /* COMPARISON */:
      return state.diffDataGrid;
    case "Containment" /* CONTAINMENT */:
      return state.containmentDataGrid;
    case "Allocation" /* ALLOCATION */:
      return state.allocationDataGrid;
    case "Statistics" /* STATISTICS */:
      return null;
  }
}
var DEFAULT_VIEW7 = (input, output, target) => {
  let state = gridsByTarget.get(target);
  if (!state) {
    const containmentDataGrid = new HeapSnapshotContainmentDataGrid(
      input.heapProfilerModel,
      input.dataDisplayDelegate,
      /* displayName */
      i18nString7(UIStrings8.containment)
    );
    const containmentWidget = containmentDataGrid.asWidget();
    containmentWidget.setMinimumSize(50, 25);
    const constructorsDataGrid = new HeapSnapshotConstructorsDataGrid(input.heapProfilerModel, input.dataDisplayDelegate);
    const constructorsWidget = constructorsDataGrid.asWidget();
    constructorsWidget.setMinimumSize(50, 25);
    const diffDataGrid = new HeapSnapshotDiffDataGrid(input.heapProfilerModel, input.dataDisplayDelegate);
    const diffWidget = diffDataGrid.asWidget();
    diffWidget.setMinimumSize(50, 25);
    const retainmentDataGrid = new HeapSnapshotRetainmentDataGrid(input.heapProfilerModel, input.dataDisplayDelegate);
    retainmentDataGrid.reset();
    const retainmentWidget = retainmentDataGrid.asWidget();
    retainmentWidget.setMinimumSize(50, 21);
    const newState = {
      containmentDataGrid,
      containmentWidget,
      constructorsDataGrid,
      constructorsWidget,
      diffDataGrid,
      diffWidget,
      allocationDataGrid: null,
      allocationWidget: null,
      retainmentDataGrid,
      retainmentWidget,
      onSelectNode: input.onSelectNode,
      onSelectAllocationNode: input.onSelectAllocationNode,
      onInspectedObjectChanged: input.onInspectedObjectChanged,
      onAggregatesReceived: input.onAggregatesReceived
    };
    containmentDataGrid.addEventListener(
      DataGrid7.DataGrid.Events.SELECTED_NODE,
      (event) => newState.onSelectNode(event.data)
    );
    constructorsDataGrid.addEventListener(
      DataGrid7.DataGrid.Events.SELECTED_NODE,
      (event) => newState.onSelectNode(event.data)
    );
    constructorsDataGrid.addEventListener(
      "AggregatesReceived" /* AggregatesReceived */,
      (event) => newState.onAggregatesReceived(event.data)
    );
    diffDataGrid.addEventListener(DataGrid7.DataGrid.Events.SELECTED_NODE, (event) => newState.onSelectNode(event.data));
    retainmentDataGrid.addEventListener(
      DataGrid7.DataGrid.Events.SELECTED_NODE,
      (event) => newState.onInspectedObjectChanged(event.data)
    );
    gridsByTarget.set(target, newState);
    state = newState;
  } else {
    state.onSelectNode = input.onSelectNode;
    state.onSelectAllocationNode = input.onSelectAllocationNode;
    state.onInspectedObjectChanged = input.onInspectedObjectChanged;
    state.onAggregatesReceived = input.onAggregatesReceived;
  }
  const currentState = state;
  if (input.isHeapTimeline && input.hasAllocationStacks && !currentState.allocationDataGrid) {
    currentState.allocationDataGrid = new AllocationDataGrid(input.heapProfilerModel, input.dataDisplayDelegate);
    currentState.allocationDataGrid.addEventListener(
      DataGrid7.DataGrid.Events.SELECTED_NODE,
      (event) => currentState.onSelectAllocationNode(event.data)
    );
    currentState.allocationWidget = currentState.allocationDataGrid.asWidget();
    currentState.allocationWidget.setMinimumSize(50, 25);
  }
  output.connectToolbarControls = (nameFilter, resetRetainersButton) => {
    for (const [grid, gridWidget] of [
      [currentState.constructorsDataGrid, currentState.constructorsWidget],
      [currentState.diffDataGrid, currentState.diffWidget]
    ]) {
      if (grid.nameFilter !== nameFilter) {
        if (grid.nameFilter && gridWidget.isShowing()) {
          grid.nameFilter.removeEventListener(
            UI8.Toolbar.ToolbarInput.Event.TEXT_CHANGED,
            grid.onNameFilterChanged,
            grid
          );
        }
        grid.setNameFilter(nameFilter);
        if (gridWidget.isShowing()) {
          nameFilter.addEventListener(UI8.Toolbar.ToolbarInput.Event.TEXT_CHANGED, grid.onNameFilterChanged, grid);
          grid.updateVisibleNodes(true);
        }
      }
    }
    if (currentState.retainmentDataGrid.resetRetainersButton !== resetRetainersButton) {
      currentState.retainmentDataGrid.resetRetainersButton = resetRetainersButton;
      currentState.retainmentDataGrid.updateResetButtonVisibility();
    }
  };
  output.resetRetainers = async () => {
    await currentState.retainmentDataGrid.snapshot?.unignoreAllNodesInRetainersView();
    await currentState.retainmentDataGrid.dataSourceChanged();
  };
  output.hasSnapshot = (perspectiveType) => Boolean(masterGridForPerspective(currentState, perspectiveType)?.snapshot);
  output.setDataSource = (perspectiveType, snapshotProxy) => {
    const grid = masterGridForPerspective(currentState, perspectiveType);
    if (grid && grid.snapshot !== snapshotProxy) {
      return grid.setDataSource(snapshotProxy, 0);
    }
    return Promise.resolve();
  };
  output.setBaseDataSource = (baseSnapshotProxy) => {
    if (currentState.diffDataGrid.snapshot && currentState.diffDataGrid.baseSnapshot !== baseSnapshotProxy) {
      currentState.diffDataGrid.setBaseDataSource(baseSnapshotProxy);
    }
  };
  output.setConstructorSelectionRange = (minId, maxId) => {
    if (currentState.constructorsDataGrid.snapshot) {
      currentState.constructorsDataGrid.setSelectionRange(minId, maxId);
    }
  };
  output.applyConstructorFilter = (profiles, profileIndex, filterName) => {
    currentState.constructorsDataGrid.filterSelectIndexChanged(profiles, profileIndex, filterName);
  };
  output.setAllocationNodeId = (allocationNodeId) => {
    currentState.constructorsDataGrid.setAllocationNodeId(allocationNodeId);
  };
  output.activateAllocationPerspective = () => {
    currentState.constructorsDataGrid.clear();
    const selectedNode = currentState.allocationDataGrid?.selectedNode;
    if (selectedNode) {
      currentState.constructorsDataGrid.setAllocationNodeId(selectedNode.allocationNodeId());
    }
  };
  output.setRetainersDataSource = async (dataSource) => {
    if (dataSource) {
      await currentState.retainmentDataGrid.setDataSource(
        dataSource.snapshot,
        dataSource.snapshotNodeIndex,
        dataSource.snapshotNodeId
      );
    } else {
      currentState.retainmentDataGrid.reset();
    }
  };
  output.waitForContentShown = (perspectiveType) => {
    const grid = masterGridForPerspective(currentState, perspectiveType);
    return grid ? grid.once("ContentShown" /* ContentShown */).then(() => {
    }) : Promise.resolve();
  };
  output.refreshVisibleData = (perspectiveType) => {
    const grid = masterGridForPerspective(currentState, perspectiveType);
    if (!grid) {
      return;
    }
    let child = grid.rootNode().children[0];
    while (child) {
      child.refresh();
      child = child.traverseNextNode(false, null, true);
    }
  };
  output.updateWidths = (perspectiveType) => {
    masterGridForPerspective(currentState, perspectiveType)?.updateWidths();
  };
  output.getNodeFilter = (perspectiveType) => masterGridForPerspective(currentState, perspectiveType)?.nodeFilter();
  output.revealObjectById = (perspectiveType, snapshotObjectId) => {
    const grid = masterGridForPerspective(currentState, perspectiveType);
    return grid ? grid.revealObjectByHeapSnapshotId(snapshotObjectId) : Promise.resolve(null);
  };
  output.gridNodeFromRow = (row) => {
    const node = currentState.containmentDataGrid.dataGridNodeFromNode(row) || currentState.constructorsDataGrid.dataGridNodeFromNode(row) || currentState.diffDataGrid.dataGridNodeFromNode(row) || currentState.allocationDataGrid?.dataGridNodeFromNode(row) || currentState.retainmentDataGrid.dataGridNodeFromNode(row);
    return node ?? null;
  };
  const mainWidget = input.perspectiveType === "Statistics" /* STATISTICS */ ? null : input.perspectiveType === "Comparison" /* COMPARISON */ ? currentState.diffWidget : input.perspectiveType === "Containment" /* CONTAINMENT */ ? currentState.containmentWidget : currentState.constructorsWidget;
  const constructorsLog = mainWidget === currentState.constructorsWidget ? VisualLogging5.pane("heap-snapshot.constructors-view").track({ resize: true }) : nothing4;
  const sidebarContent = input.isHeapTimeline && input.hasAllocationStacks ? html7`
    <devtools-tabbed-pane id="heap-snapshot-details-resizer" slot="sidebar">
      <devtools-widget id="retainers" label=${i18nString7(UIStrings8.retainers)}
          class="vbox flex-auto retaining-paths-view"
          jslog=${VisualLogging5.pane("heap-snapshot.retaining-paths-view").track({ resize: true })}
          ${widget3(UI8.Widget.VBox)}>
        <style>@scope to (devtools-widget > *) { ${objectValue_css_default} }</style>
        <style>${profilesPanel_css_default}</style>
        <style>${heapProfiler_css_default}</style>
        <div ${widget3(UI8.Widget.WrapperWidget, { widget: currentState.retainmentWidget })}></div>
      </devtools-widget>
      <devtools-widget id="allocation-stack" label=${i18nString7(UIStrings8.allocationStack)}
          ${widget3(HeapAllocationStackView, {
    heapProfilerModel: input.heapProfilerModel,
    frames: input.allocationStackFrames
  })}></devtools-widget>
    </devtools-tabbed-pane>` : html7`
    <div slot="sidebar" class="vbox flex-auto" ${widget3(UI8.Widget.VBox)}>
      <div id="heap-snapshot-details-resizer" class="heap-snapshot-view-resizer">
        <div class="title"><span>${i18nString7(UIStrings8.retainers)}</span></div>
      </div>
      <div class="vbox flex-auto retaining-paths-view"
          jslog=${VisualLogging5.pane("heap-snapshot.retaining-paths-view").track({ resize: true })}
          ${widget3(UI8.Widget.VBox)}>
        <div ${widget3(UI8.Widget.WrapperWidget, { widget: currentState.retainmentWidget })}></div>
      </div>
    </div>`;
  const mainSplitView = html7`
    <devtools-split-view direction="row" sidebar-position="second" name="heap-snapshot-split-view-state"
        sidebar-initial-size="200" resizer="heap-snapshot-details-resizer"
        ?hidden=${input.perspectiveType === "Statistics" /* STATISTICS */}>
      <div slot="main" class="vbox flex-auto"
          jslog=${constructorsLog}
          ${widget3(UI8.Widget.VBox)}>
        <div ${widget3(UI8.Widget.WrapperWidget, { widget: mainWidget })}></div>
      </div>
      ${sidebarContent}
    </devtools-split-view>`;
  render7(html7`
    <style>@scope to (devtools-widget > *) { ${objectValue_css_default} }</style>
    <style>${profilesPanel_css_default}</style>
    <style>${heapProfiler_css_default}</style>
    <div class="vbox flex-auto" @scroll=${{ handleEvent: () => input.onScroll(), capture: true }}>
      <div class="vbox flex-auto"
          ${widget3(UI8.SearchableView.SearchableView, {
    searchProvider: input.searchProvider,
    searchTarget: input.searchTarget,
    placeholder: i18nString7(UIStrings8.find),
    searchAriaLabel: i18nString7(UIStrings8.find)
  })}>
        ${input.isHeapTimeline ? html7`<devtools-widget ?hidden=${input.perspectiveType !== "Summary" /* SUMMARY */}
            @IdsRangeChanged=${(e) => input.onIdsRangeChanged(e.detail)}
            ${widget3(HeapTimelineOverview, {
    samples: input.overviewSamples,
    isRunning: input.overviewRunning
  })}></devtools-widget>` : nothing4}
        <devtools-widget ?hidden=${input.perspectiveType !== "Statistics" /* STATISTICS */}
            ${widget3(HeapSnapshotStatisticsView, {
    total: input.statisticsTotal,
    records: input.statisticsRecords
  })}></devtools-widget>
        ${input.perspectiveType === "Allocation" /* ALLOCATION */ ? html7`
          <devtools-split-view direction="row" sidebar-position="second"
              name="heap-snapshot-allocation-split-view-state" sidebar-initial-size="200"
              resizer="heap-snapshot-allocation-resizer">
            <div slot="main" class="vbox flex-auto" ${widget3(UI8.Widget.VBox)}>
              <div ${widget3(UI8.Widget.WrapperWidget, { widget: currentState.allocationWidget })}></div>
            </div>
            <div slot="sidebar" class="vbox flex-auto" ${widget3(UI8.Widget.VBox)}>
              <div id="heap-snapshot-allocation-resizer" class="heap-snapshot-view-resizer">
                <div class="title"><span>${i18nString7(UIStrings8.liveObjects)}</span></div>
              </div>
              ${mainSplitView}
            </div>
          </devtools-split-view>` : mainSplitView}
      </div>
    </div>`, target, { container: { classes: ["heap-snapshot-view"] } });
};
var HeapSnapshotView = class _HeapSnapshotView extends UI8.View.SimpleView {
  #view;
  #viewOutput = {};
  #hasAllocationStacks;
  #searchableView = null;
  #overviewSamples = new Samples();
  #overviewRunning = false;
  #overviewRange;
  #filterTotals;
  #allocationStackFrames;
  #allocationStackRequestId = 0;
  #statisticsTotal = 0;
  #statisticsRecords = [];
  searchResults = [];
  profile;
  linkifier;
  parentDataDisplayDelegate;
  perspectives;
  comparisonPerspective;
  perspectiveSelect;
  baseSelect;
  filterSelect;
  #filterOptions = [];
  #nativeContextFilters = [];
  classNameFilter;
  selectedSizeText;
  resetRetainersButton;
  popoverHelper;
  currentPerspectiveIndex;
  currentPerspective;
  searchThrottler;
  baseProfile;
  currentSearchResultIndex = -1;
  currentSearch;
  #registry;
  // Profiles on which `updateControls` listens for title changes. Other
  // profiles can outlive this view, so `dispose()` removes the listeners.
  #profilesWithTitleListener = /* @__PURE__ */ new Set();
  get currentQuery() {
    return this.currentSearch?.query;
  }
  set currentQuery(value2) {
    if (this.currentSearch) {
      this.currentSearch.query = value2;
    }
  }
  constructor(dataDisplayDelegate, profile, registry, view = DEFAULT_VIEW7) {
    super({
      title: i18nString7(UIStrings8.heapSnapshot),
      viewId: "heap-snapshot"
    });
    this.#view = view;
    this.#registry = registry;
    this.profile = profile;
    this.linkifier = new Components3.Linkifier.Linkifier();
    const profileType = profile.profileType();
    profileType.addEventListener("SnapshotReceived" /* SNAPSHOT_RECEIVED */, this.onReceiveSnapshot, this);
    profileType.addEventListener("remove-profile-header" /* REMOVE_PROFILE_HEADER */, this.onProfileHeaderRemoved, this);
    const isHeapTimeline = profileType.id === TrackingHeapSnapshotProfileType.TypeId;
    const hasAllocationStacks = isHeapTimeline && registry.trackingHeapSnapshotProfileType.recordAllocationStacksSetting().get();
    this.#hasAllocationStacks = hasAllocationStacks;
    this.parentDataDisplayDelegate = dataDisplayDelegate;
    this.popoverHelper = new UI8.PopoverHelper.PopoverHelper(
      this.element,
      this.getPopoverRequest.bind(this),
      "profiler.heap-snapshot-object"
    );
    this.popoverHelper.setDisableOnClick(true);
    this.perspectives = [];
    this.comparisonPerspective = new ComparisonPerspective();
    this.perspectives.push(new SummaryPerspective());
    if (profile.profileType() !== this.#registry.trackingHeapSnapshotProfileType) {
      this.perspectives.push(this.comparisonPerspective);
    }
    this.perspectives.push(new ContainmentPerspective());
    if (isHeapTimeline && hasAllocationStacks) {
      this.perspectives.push(new AllocationPerspective());
    }
    this.perspectives.push(new StatisticsPerspective());
    this.currentPerspectiveIndex = 0;
    this.currentPerspective = this.perspectives[0];
    this.perspectiveSelect = new UI8.Toolbar.ToolbarComboBox(
      this.onSelectedPerspectiveChanged.bind(this),
      i18nString7(UIStrings8.perspective),
      void 0,
      "profiler.heap-snapshot-perspective"
    );
    this.updatePerspectiveOptions();
    this.baseSelect = new UI8.Toolbar.ToolbarComboBox(
      this.changeBase.bind(this),
      i18nString7(UIStrings8.baseSnapshot),
      void 0,
      "profiler.heap-snapshot-base"
    );
    this.baseSelect.setVisible(false);
    this.updateBaseOptions();
    this.filterSelect = new UI8.Toolbar.ToolbarComboBox(
      this.changeFilter.bind(this),
      i18nString7(UIStrings8.filter),
      void 0,
      "profiler.heap-snapshot-filter"
    );
    this.filterSelect.setVisible(false);
    this.updateFilterOptions();
    this.classNameFilter = new UI8.Toolbar.ToolbarFilter(i18nString7(UIStrings8.filterByClass));
    this.classNameFilter.setVisible(false);
    this.selectedSizeText = new UI8.Toolbar.ToolbarText();
    const restoreIgnoredRetainers = i18nString7(UIStrings8.restoreIgnoredRetainers);
    this.resetRetainersButton = new UI8.Toolbar.ToolbarButton(restoreIgnoredRetainers, "clear-list", restoreIgnoredRetainers);
    this.resetRetainersButton.setVisible(false);
    this.resetRetainersButton.addEventListener(UI8.Toolbar.ToolbarButton.Events.CLICK, async () => {
      await this.#viewOutput.resetRetainers?.();
    });
    this.performUpdate();
    if (isHeapTimeline) {
      this.createOverview();
    }
    this.currentPerspective.activate(this);
    void this.populate();
    this.searchThrottler = new Common9.Throttler.Throttler(0);
    for (const existingProfile of this.profiles()) {
      existingProfile.addEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.updateControls, this);
      this.#profilesWithTitleListener.add(existingProfile);
    }
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  performUpdate() {
    const profileType = this.profile.profileType();
    const isHeapTimeline = profileType.id === TrackingHeapSnapshotProfileType.TypeId;
    const viewInput = {
      heapProfilerModel: this.profile.heapProfilerModel(),
      dataDisplayDelegate: this,
      searchProvider: this,
      searchTarget: this,
      isHeapTimeline,
      hasAllocationStacks: this.#hasAllocationStacks,
      perspectiveType: this.currentPerspective.type,
      overviewSamples: this.#overviewSamples,
      overviewRunning: this.#overviewRunning,
      allocationStackFrames: this.#allocationStackFrames,
      statisticsTotal: this.#statisticsTotal,
      statisticsRecords: this.#statisticsRecords,
      onSelectNode: this.selectionChanged.bind(this),
      onSelectAllocationNode: this.onSelectAllocationNode.bind(this),
      onInspectedObjectChanged: this.inspectedObjectChanged.bind(this),
      onAggregatesReceived: this.#onAggregatesReceived.bind(this),
      onIdsRangeChanged: (event) => this.onIdsRangeChanged(event),
      onScroll: this.popoverHelper.hidePopover.bind(this.popoverHelper)
    };
    this.#view(viewInput, this.#viewOutput, this.contentElement);
    this.#viewOutput.connectToolbarControls?.(this.classNameFilter, this.resetRetainersButton);
  }
  createOverview() {
    const profileType = this.profile.profileType();
    if (!this.profile.fromFile() && profileType.profileBeingRecorded() === this.profile) {
      profileType.addEventListener("HeapStatsUpdate" /* HEAP_STATS_UPDATE */, this.onHeapStatsUpdate, this);
      profileType.addEventListener("TrackingStopped" /* TRACKING_STOPPED */, this.onStopTracking, this);
      this.#overviewRunning = true;
      this.requestUpdate();
    }
  }
  onStopTracking() {
    const profileType = this.profile.profileType();
    profileType.removeEventListener(
      "HeapStatsUpdate" /* HEAP_STATS_UPDATE */,
      this.onHeapStatsUpdate,
      this
    );
    profileType.removeEventListener("TrackingStopped" /* TRACKING_STOPPED */, this.onStopTracking, this);
    if (this.#overviewRunning) {
      this.#overviewRunning = false;
      this.requestUpdate();
    }
  }
  onHeapStatsUpdate({ data: samples }) {
    this.#overviewSamples = Object.assign(new Samples(), samples);
    this.requestUpdate();
  }
  setSearchableView(view) {
    this.#searchableView = view instanceof UI8.SearchableView.SearchableView ? view : null;
  }
  searchableView() {
    return this.#searchableView;
  }
  showProfile(profile) {
    return this.parentDataDisplayDelegate.showProfile(profile);
  }
  showObject(snapshotObjectId, perspectiveName) {
    if (Number(snapshotObjectId) <= this.profile.maxJSObjectId) {
      void this.selectLiveObject(perspectiveName, snapshotObjectId);
    } else {
      this.parentDataDisplayDelegate.showObject(snapshotObjectId, perspectiveName);
    }
  }
  async linkifyObject(nodeIndex) {
    const heapProfilerModel = this.profile.heapProfilerModel();
    if (!heapProfilerModel) {
      return null;
    }
    const location = await this.profile.getLocation(nodeIndex);
    if (!location) {
      return null;
    }
    const debuggerModel = heapProfilerModel.runtimeModel().debuggerModel();
    const rawLocation = debuggerModel.createRawLocationByScriptId(
      String(location.scriptId),
      location.lineNumber,
      location.columnNumber
    );
    if (!rawLocation) {
      return null;
    }
    const script = rawLocation.script();
    const sourceURL = script?.sourceURL;
    return sourceURL && this.linkifier ? this.linkifier.linkifyRawLocation(rawLocation, sourceURL) : null;
  }
  async populate() {
    const heapSnapshotProxy = await this.profile.loadPromise;
    void this.retrieveStatistics(heapSnapshotProxy);
    void this.updateNativeContextFilters(heapSnapshotProxy);
    if (this.currentPerspective.hasMasterGrid()) {
      void this.#viewOutput.setDataSource?.(this.currentPerspective.type, heapSnapshotProxy);
    }
    if (this.profile.profileType().id === TrackingHeapSnapshotProfileType.TypeId && this.profile.fromFile()) {
      const samples = await heapSnapshotProxy.getSamples();
      if (samples) {
        console.assert(Boolean(samples.timestamps.length));
        const profileSamples = new Samples();
        profileSamples.sizes = samples.sizes;
        profileSamples.ids = samples.lastAssignedIds;
        profileSamples.timestamps = samples.timestamps;
        profileSamples.max = samples.sizes;
        profileSamples.totalTime = Math.max(samples.timestamps[samples.timestamps.length - 1] || 0, 1e4);
        this.#overviewSamples = profileSamples;
        this.requestUpdate();
      }
    }
    const list = this.profiles();
    const profileIndex = list.indexOf(this.profile);
    this.baseSelect.setSelectedIndex(Math.max(0, profileIndex - 1));
    this.applyOverviewSelectionRange();
  }
  async retrieveStatistics(heapSnapshotProxy) {
    const statistics = await heapSnapshotProxy.getStatistics();
    const { v8heap, native } = statistics;
    const otherJSObjectsSize = v8heap.total - v8heap.code - v8heap.strings - v8heap.jsArrays - v8heap.system;
    const records = [
      { value: v8heap.code, color: "var(--app-color-code)", title: i18nString7(UIStrings8.code) },
      { value: v8heap.strings, color: "var(--app-color-strings)", title: i18nString7(UIStrings8.strings) },
      { value: v8heap.jsArrays, color: "var(--app-color-js-arrays)", title: i18nString7(UIStrings8.jsArrays) },
      { value: native.typedArrays, color: "var(--app-color-typed-arrays)", title: i18nString7(UIStrings8.typedArrays) },
      { value: v8heap.system, color: "var(--app-color-system)", title: i18nString7(UIStrings8.systemObjects) },
      {
        value: otherJSObjectsSize,
        color: "var(--app-color-other-js-objects)",
        title: i18nString7(UIStrings8.otherJSObjects)
      },
      {
        value: native.total - native.typedArrays,
        color: "var(--app-color-other-non-js-objects)",
        title: i18nString7(UIStrings8.otherNonJSObjects)
      }
    ];
    this.#statisticsTotal = statistics.total;
    this.#statisticsRecords = records;
    this.requestUpdate();
    return statistics;
  }
  async updateNativeContextFilters(heapSnapshotProxy) {
    const sizes = await heapSnapshotProxy.getNativeContextSizes();
    const filters = [];
    const nativeContexts = sizes.nativeContexts.toSorted((a, b) => b.attributedSize - a.attributedSize);
    for (const nativeContext of nativeContexts) {
      let name = nativeContext.nodeName;
      if (name.startsWith("Detached ")) {
        name = name.substring("Detached ".length);
      }
      if (name.startsWith("system / NativeContext / ")) {
        name = name.substring("system / NativeContext / ".length);
      } else if (name.startsWith("system / NativeContext")) {
        name = name.substring("system / NativeContext".length);
      }
      filters.push({
        uiName: i18nString7(UIStrings8.objectsAttributedToNativeContextS, {
          PH1: name ? `${name} ` : "",
          PH2: nativeContext.nodeId,
          PH3: i18n15.ByteUtilities.bytesToString(nativeContext.attributedSize)
        }),
        filterName: `nativeContext_${nativeContext.nodeIndex}`
      });
    }
    filters.push({
      uiName: i18nString7(
        UIStrings8.objectsSharedBetweenNativeContextsS,
        { PH1: i18n15.ByteUtilities.bytesToString(sizes.sharedSize) }
      ),
      filterName: "sharedNativeContext"
    });
    filters.push({
      uiName: i18nString7(
        UIStrings8.objectsNotAttributedToNativeContextS,
        { PH1: i18n15.ByteUtilities.bytesToString(sizes.noAttributionSize) }
      ),
      filterName: "noNativeContext"
    });
    this.#nativeContextFilters = filters;
    this.updateFilterOptions();
  }
  onIdsRangeChanged({ minId, maxId }) {
    this.#overviewRange = { minId, maxId };
    this.#viewOutput.setConstructorSelectionRange?.(minId, maxId);
  }
  applyOverviewSelectionRange() {
    if (this.#overviewRange) {
      this.#viewOutput.setConstructorSelectionRange?.(this.#overviewRange.minId, this.#overviewRange.maxId);
    }
  }
  updateFilterSummaryText(totals) {
    if (this.currentPerspective instanceof SummaryPerspective) {
      const resolvedTotals = totals ?? this.#filterTotals;
      if (resolvedTotals !== void 0) {
        this.selectedSizeText.setText(i18nString7(UIStrings8.filterSummarySObjectsS, {
          PH1: resolvedTotals.count.toLocaleString(),
          PH2: i18n15.ByteUtilities.bytesToString(resolvedTotals.size)
        }));
      }
    }
  }
  #onAggregatesReceived(totals) {
    this.#filterTotals = totals;
    this.updateFilterSummaryText(totals);
  }
  async toolbarItems() {
    const result = [this.perspectiveSelect, this.classNameFilter];
    if (this.profile.profileType() !== this.#registry.trackingHeapSnapshotProfileType) {
      result.push(this.baseSelect, this.filterSelect);
    }
    result.push(this.selectedSizeText);
    result.push(this.resetRetainersButton);
    return html7`${result.map((item3) => item3.element)}`;
  }
  willHide() {
    super.willHide();
    this.currentSearchResultIndex = -1;
    this.popoverHelper.hidePopover();
  }
  supportsCaseSensitiveSearch() {
    return true;
  }
  supportsWholeWordSearch() {
    return false;
  }
  supportsRegexSearch() {
    return false;
  }
  onSearchCanceled() {
    this.currentSearchResultIndex = -1;
    this.searchResults = [];
  }
  selectRevealedNode(node) {
    if (node) {
      node.select();
    }
  }
  performSearch(searchConfig, shouldJump, jumpBackwards) {
    const nextQuery = new HeapSnapshotModel5.HeapSnapshotModel.SearchConfig(
      searchConfig.query.trim(),
      searchConfig.caseSensitive,
      searchConfig.wholeWord,
      searchConfig.isRegex,
      shouldJump,
      jumpBackwards || false
    );
    void this.searchThrottler.schedule(this.performSearchInternal.bind(this, nextQuery));
  }
  async performSearchInternal(nextQuery) {
    this.onSearchCanceled();
    if (!this.currentPerspective.supportsSearch()) {
      return;
    }
    this.currentSearch = nextQuery;
    const query = nextQuery.query.trim();
    if (!query) {
      return;
    }
    if (query.charAt(0) === "@") {
      const snapshotNodeId = parseInt(query.substring(1), 10);
      if (isNaN(snapshotNodeId)) {
        return;
      }
      if (!this.currentPerspective.hasMasterGrid()) {
        return;
      }
      const node = await this.#viewOutput.revealObjectById?.(this.currentPerspective.type, String(snapshotNodeId)) ?? null;
      this.selectRevealedNode(node);
      return;
    }
    if (!this.profile.snapshotProxy || !this.currentPerspective.hasMasterGrid()) {
      return;
    }
    const filter = this.#viewOutput.getNodeFilter?.(this.currentPerspective.type);
    this.searchResults = filter ? await this.profile.snapshotProxy.search(this.currentSearch, filter) : [];
    this.#searchableView?.updateSearchMatchesCount(this.searchResults.length);
    if (this.searchResults.length) {
      this.currentSearchResultIndex = nextQuery.jumpBackward ? this.searchResults.length - 1 : 0;
    }
    await this.jumpToSearchResult(this.currentSearchResultIndex);
  }
  jumpToNextSearchResult() {
    if (!this.searchResults.length) {
      return;
    }
    this.currentSearchResultIndex = (this.currentSearchResultIndex + 1) % this.searchResults.length;
    void this.searchThrottler.schedule(this.jumpToSearchResult.bind(this, this.currentSearchResultIndex));
  }
  jumpToPreviousSearchResult() {
    if (!this.searchResults.length) {
      return;
    }
    this.currentSearchResultIndex = (this.currentSearchResultIndex + this.searchResults.length - 1) % this.searchResults.length;
    void this.searchThrottler.schedule(this.jumpToSearchResult.bind(this, this.currentSearchResultIndex));
  }
  async jumpToSearchResult(searchResultIndex) {
    this.#searchableView?.updateCurrentMatchIndex(searchResultIndex);
    if (searchResultIndex === -1) {
      return;
    }
    if (!this.currentPerspective.hasMasterGrid()) {
      return;
    }
    const node = await this.#viewOutput.revealObjectById?.(
      this.currentPerspective.type,
      String(this.searchResults[searchResultIndex])
    ) ?? null;
    this.selectRevealedNode(node);
  }
  refreshVisibleData() {
    this.#viewOutput.refreshVisibleData?.(this.currentPerspective.type);
  }
  changeBase() {
    if (this.baseProfile === this.profiles()[this.baseSelect.selectedIndex()]) {
      return;
    }
    const baseProfile = this.profiles()[this.baseSelect.selectedIndex()];
    this.baseProfile = baseProfile;
    if (this.#viewOutput.hasSnapshot?.("Comparison" /* COMPARISON */)) {
      void baseProfile.loadPromise.then((baseSnapshotProxy) => {
        if (this.baseProfile === baseProfile) {
          this.#viewOutput.setBaseDataSource?.(baseSnapshotProxy);
        }
      });
    }
    if (!this.currentSearch || !this.searchResults) {
      return;
    }
    this.performSearch(this.currentSearch, false);
  }
  static get alwaysAvailableFilters() {
    return [
      { uiName: i18nString7(UIStrings8.duplicatedStrings), filterName: "duplicatedStrings" },
      {
        uiName: i18nString7(UIStrings8.objectsRetainedByDetachedDomNodes),
        filterName: "objectsRetainedByDetachedDomNodes"
      },
      { uiName: i18nString7(UIStrings8.objectsRetainedByContexts), filterName: "objectsRetainedByContexts" },
      { uiName: i18nString7(UIStrings8.objectsRetainedByConsole), filterName: "objectsRetainedByConsole" },
      { uiName: i18nString7(UIStrings8.objectsRetainedByEventHandlers), filterName: "objectsRetainedByEventHandlers" }
    ];
  }
  changeFilter() {
    const selectedOption = this.#filterOptions[this.filterSelect.selectedIndex()];
    const profileIndex = selectedOption?.profileIndex ?? -1;
    const filterName = selectedOption?.filterName;
    if (this.currentPerspective.type !== "Summary" /* SUMMARY */) {
      return;
    }
    this.#viewOutput.applyConstructorFilter?.(this.profiles(), profileIndex, filterName);
    if (!this.currentSearch || !this.searchResults) {
      return;
    }
    this.performSearch(this.currentSearch, false);
  }
  profiles() {
    return this.profile.profileType().getProfiles();
  }
  selectionChanged(node) {
    const selectedNode = node;
    this.setSelectedNodeForDetailsView(selectedNode);
    this.inspectedObjectChanged(node);
  }
  onSelectAllocationNode(node) {
    const selectedNode = node;
    this.#viewOutput.setAllocationNodeId?.(selectedNode.allocationNodeId());
    this.setSelectedNodeForDetailsView(null);
  }
  activateAllocationPerspective() {
    this.#viewOutput.activateAllocationPerspective?.();
  }
  inspectedObjectChanged(selectedNode) {
    const heapProfilerModel = this.profile.heapProfilerModel();
    if (heapProfilerModel && selectedNode instanceof HeapSnapshotGenericObjectNode) {
      void heapProfilerModel.addInspectedHeapObject(
        String(selectedNode.snapshotNodeId)
      );
    }
  }
  setSelectedNodeForDetailsView(nodeItem) {
    const dataSource = nodeItem?.retainersDataSource() ?? null;
    const requestId = ++this.#allocationStackRequestId;
    this.#allocationStackFrames = void 0;
    this.requestUpdate();
    void this.#viewOutput.setRetainersDataSource?.(dataSource);
    if (dataSource && this.#hasAllocationStacks) {
      void dataSource.snapshot.allocationStack(dataSource.snapshotNodeIndex).then((frames) => {
        if (requestId === this.#allocationStackRequestId) {
          this.#allocationStackFrames = frames;
          this.requestUpdate();
        }
      });
    }
  }
  async changePerspectiveAndWait(perspectiveTitle) {
    const perspectiveIndex = this.perspectives.findIndex((perspective2) => perspective2.title() === perspectiveTitle);
    if (perspectiveIndex === -1 || this.currentPerspectiveIndex === perspectiveIndex) {
      return;
    }
    const perspective = this.perspectives[perspectiveIndex];
    if (!perspective.hasMasterGrid()) {
      return;
    }
    const promise = this.#viewOutput.waitForContentShown?.(perspective.type);
    const option = this.perspectiveSelect.options().find((option2) => option2.value === String(perspectiveIndex));
    this.perspectiveSelect.select(option);
    this.changePerspective(perspectiveIndex);
    await promise;
  }
  async updateDataSourceAndView() {
    const perspective = this.currentPerspective;
    if (!perspective.hasMasterGrid() || this.#viewOutput.hasSnapshot?.(perspective.type)) {
      return;
    }
    const snapshotProxy = await this.profile.loadPromise;
    if (this.currentPerspective !== perspective) {
      return;
    }
    void this.#viewOutput.setDataSource?.(perspective.type, snapshotProxy);
    if (perspective.type !== "Comparison" /* COMPARISON */) {
      return;
    }
    if (!this.baseProfile) {
      this.baseProfile = this.profiles()[this.baseSelect.selectedIndex()];
    }
    const baseSnapshotProxy = await this.baseProfile.loadPromise;
    this.#viewOutput.setBaseDataSource?.(baseSnapshotProxy);
  }
  onSelectedPerspectiveChanged(event) {
    this.changePerspective(Number(event.target.selectedOptions[0].value));
  }
  changePerspective(selectedIndex) {
    if (selectedIndex === this.currentPerspectiveIndex) {
      return;
    }
    this.currentPerspectiveIndex = selectedIndex;
    this.currentPerspective.deactivate(this);
    const perspective = this.perspectives[selectedIndex];
    this.currentPerspective = perspective;
    this.requestUpdate();
    perspective.activate(this);
    this.refreshVisibleData();
    void this.updateComplete.then(() => {
      this.#viewOutput.updateWidths?.(this.currentPerspective.type);
    });
    void this.updateDataSourceAndView();
    if (!this.currentSearch || !this.searchResults) {
      return;
    }
    this.performSearch(this.currentSearch, false);
  }
  async selectLiveObject(perspectiveName, snapshotObjectId) {
    await this.changePerspectiveAndWait(perspectiveName);
    if (!this.currentPerspective.hasMasterGrid()) {
      return;
    }
    const node = await this.#viewOutput.revealObjectById?.(this.currentPerspective.type, snapshotObjectId) ?? null;
    if (node) {
      node.select();
    } else {
      Common9.Console.Console.instance().error("Cannot find corresponding heap snapshot node");
    }
  }
  getPopoverRequest(event) {
    const span = UI8.UIUtils.enclosingNodeOrSelfWithNodeName(event.target, "span");
    const row = UI8.UIUtils.enclosingNodeOrSelfWithNodeName(event.target, "tr");
    if (!row || !this.currentPerspective.hasMasterGrid()) {
      return null;
    }
    const node = this.#viewOutput.gridNodeFromRow?.(row) ?? null;
    const heapProfilerModel = this.profile.heapProfilerModel();
    if (!node || !span || !heapProfilerModel) {
      return null;
    }
    let objectPopoverHelper;
    return {
      box: span.boxInWindow(),
      show: async (popover) => {
        if (!heapProfilerModel) {
          return false;
        }
        const remoteObject = await node.queryObjectContent(heapProfilerModel, "popover");
        if (remoteObject instanceof SDK4.RemoteObject.RemoteObject) {
          objectPopoverHelper = await ObjectUI.ObjectPopoverHelper.ObjectPopoverHelper.buildObjectPopover(remoteObject, popover);
        } else {
          objectPopoverHelper = ObjectUI.ObjectPopoverHelper.ObjectPopoverHelper.buildDescriptionPopover(
            remoteObject.description,
            remoteObject.link,
            popover
          );
        }
        if (!objectPopoverHelper) {
          heapProfilerModel.runtimeModel().releaseObjectGroup("popover");
          return false;
        }
        return true;
      },
      hide: () => {
        heapProfilerModel.runtimeModel().releaseObjectGroup("popover");
        if (objectPopoverHelper) {
          objectPopoverHelper.dispose();
        }
      }
    };
  }
  updatePerspectiveOptions() {
    const multipleSnapshots = this.profiles().length > 1;
    this.perspectiveSelect.removeOptions();
    this.perspectives.forEach((perspective, index) => {
      if (multipleSnapshots || perspective !== this.comparisonPerspective) {
        const option = this.perspectiveSelect.createOption(perspective.title(), String(index));
        if (perspective === this.currentPerspective) {
          this.perspectiveSelect.select(option);
        }
      }
    });
  }
  updateBaseOptions() {
    const list = this.profiles();
    const selectedIndex = this.baseSelect.selectedIndex();
    this.baseSelect.removeOptions();
    for (const item3 of list) {
      this.baseSelect.createOption(item3.title);
    }
    if (selectedIndex > -1) {
      this.baseSelect.setSelectedIndex(selectedIndex);
    }
  }
  updateFilterOptions() {
    const list = this.profiles();
    const selectedIndex = this.filterSelect.selectedIndex();
    const selectedOption = this.#filterOptions[selectedIndex];
    const filterOptions = [];
    const createOption = (filterOption) => {
      filterOptions.push(filterOption);
      const option = this.filterSelect.createOption(filterOption.uiName);
      option.disabled = Boolean(filterOption.disabled);
      return option;
    };
    const createSeparator = () => {
      return createOption({ uiName: "\u2014".repeat(18), profileIndex: -1, disabled: true });
    };
    this.filterSelect.removeOptions();
    createOption({ uiName: i18nString7(UIStrings8.allObjects), profileIndex: -1 });
    for (let i = 0; i < list.length; ++i) {
      let title;
      if (!i) {
        title = i18nString7(UIStrings8.objectsAllocatedBeforeS, { PH1: list[i].title });
      } else {
        title = i18nString7(UIStrings8.objectsAllocatedBetweenSAndS, { PH1: list[i - 1].title, PH2: list[i].title });
      }
      createOption({ uiName: title, profileIndex: i });
    }
    createSeparator();
    for (const filter of _HeapSnapshotView.alwaysAvailableFilters) {
      createOption({ uiName: filter.uiName, profileIndex: -1, filterName: filter.filterName });
    }
    if (this.#nativeContextFilters.length > 0) {
      createSeparator();
      for (const filter of this.#nativeContextFilters) {
        createOption({ uiName: filter.uiName, profileIndex: -1, filterName: filter.filterName });
      }
    }
    this.#filterOptions = filterOptions;
    if (selectedOption) {
      const newSelectedIndex = this.#filterOptions.findIndex((option) => {
        return !option.disabled && option.profileIndex === selectedOption.profileIndex && option.filterName === selectedOption.filterName;
      });
      this.filterSelect.setSelectedIndex(newSelectedIndex);
    }
  }
  updateControls() {
    this.updatePerspectiveOptions();
    this.updateBaseOptions();
    this.updateFilterOptions();
  }
  onReceiveSnapshot(event) {
    this.updateControls();
    const profile = event.data;
    profile.addEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.updateControls, this);
    this.#profilesWithTitleListener.add(profile);
  }
  onProfileHeaderRemoved(event) {
    const profile = event.data;
    profile.removeEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.updateControls, this);
    this.#profilesWithTitleListener.delete(profile);
    if (this.profile === profile) {
      this.detach();
      this.profile.profileType().removeEventListener(
        "SnapshotReceived" /* SNAPSHOT_RECEIVED */,
        this.onReceiveSnapshot,
        this
      );
      this.profile.profileType().removeEventListener(
        "remove-profile-header" /* REMOVE_PROFILE_HEADER */,
        this.onProfileHeaderRemoved,
        this
      );
      this.dispose();
    } else {
      this.updateControls();
    }
  }
  dispose() {
    this.linkifier.dispose();
    this.popoverHelper.dispose();
    ++this.#allocationStackRequestId;
    this.#allocationStackFrames = void 0;
    this.onStopTracking();
    for (const profile of this.#profilesWithTitleListener) {
      profile.removeEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.updateControls, this);
    }
    this.#profilesWithTitleListener.clear();
  }
};
var Perspective = class {
  titleInternal;
  type;
  constructor(title, type) {
    this.titleInternal = title;
    this.type = type;
  }
  activate(_heapSnapshotView) {
  }
  deactivate(heapSnapshotView) {
    heapSnapshotView.baseSelect.setVisible(false);
    heapSnapshotView.filterSelect.setVisible(false);
    heapSnapshotView.classNameFilter.setVisible(false);
    heapSnapshotView.selectedSizeText.setText("");
  }
  hasMasterGrid() {
    return false;
  }
  title() {
    return this.titleInternal;
  }
  supportsSearch() {
    return false;
  }
};
var SummaryPerspective = class extends Perspective {
  constructor() {
    super(i18nString7(UIStrings8.summary), "Summary" /* SUMMARY */);
  }
  activate(heapSnapshotView) {
    heapSnapshotView.filterSelect.setVisible(true);
    heapSnapshotView.classNameFilter.setVisible(true);
    heapSnapshotView.updateFilterSummaryText();
    heapSnapshotView.applyOverviewSelectionRange();
  }
  hasMasterGrid() {
    return true;
  }
  supportsSearch() {
    return true;
  }
};
var ComparisonPerspective = class extends Perspective {
  constructor() {
    super(i18nString7(UIStrings8.comparison), "Comparison" /* COMPARISON */);
  }
  activate(heapSnapshotView) {
    heapSnapshotView.baseSelect.setVisible(true);
    heapSnapshotView.classNameFilter.setVisible(true);
  }
  hasMasterGrid() {
    return true;
  }
  supportsSearch() {
    return true;
  }
};
var ContainmentPerspective = class extends Perspective {
  constructor() {
    super(i18nString7(UIStrings8.containment), "Containment" /* CONTAINMENT */);
  }
  hasMasterGrid() {
    return true;
  }
};
var AllocationPerspective = class extends Perspective {
  constructor() {
    super(i18nString7(UIStrings8.allocation), "Allocation" /* ALLOCATION */);
  }
  activate(heapSnapshotView) {
    heapSnapshotView.activateAllocationPerspective();
  }
  hasMasterGrid() {
    return true;
  }
};
var StatisticsPerspective = class extends Perspective {
  constructor() {
    super(i18nString7(UIStrings8.statistics), "Statistics" /* STATISTICS */);
  }
};
var HeapSnapshotProfileTypeBase = Common9.ObjectWrapper.eventMixin(
  ProfileType
);
var HeapSnapshotProfileType = class _HeapSnapshotProfileType extends HeapSnapshotProfileTypeBase {
  customContentInternal;
  constructor(id, title) {
    super(id || _HeapSnapshotProfileType.TypeId, title || i18nString7(UIStrings8.heapSnapshot));
    SDK4.TargetManager.TargetManager.instance().observeModels(SDK4.HeapProfilerModel.HeapProfilerModel, this);
    SDK4.TargetManager.TargetManager.instance().addModelListener(
      SDK4.HeapProfilerModel.HeapProfilerModel,
      SDK4.HeapProfilerModel.Events.RESET_PROFILES,
      this.resetProfiles,
      this
    );
    SDK4.TargetManager.TargetManager.instance().addModelListener(
      SDK4.HeapProfilerModel.HeapProfilerModel,
      SDK4.HeapProfilerModel.Events.ADD_HEAP_SNAPSHOT_CHUNK,
      this.addHeapSnapshotChunk,
      this
    );
    SDK4.TargetManager.TargetManager.instance().addModelListener(
      SDK4.HeapProfilerModel.HeapProfilerModel,
      SDK4.HeapProfilerModel.Events.REPORT_HEAP_SNAPSHOT_PROGRESS,
      this.reportHeapSnapshotProgress,
      this
    );
    this.customContentInternal = null;
  }
  modelAdded(heapProfilerModel) {
    void heapProfilerModel.enable();
  }
  modelRemoved(_heapProfilerModel) {
  }
  getProfiles() {
    return super.getProfiles();
  }
  fileExtension() {
    return ".heapsnapshot";
  }
  get buttonTooltip() {
    return i18nString7(UIStrings8.takeHeapSnapshot);
  }
  isInstantProfile() {
    return true;
  }
  buttonClicked() {
    void this.takeHeapSnapshot();
    Host2.userMetrics.actionTaken(Host2.UserMetrics.Action.ProfilesHeapProfileTaken);
    return false;
  }
  get treeItemTitle() {
    return i18nString7(UIStrings8.heapSnapshots);
  }
  get description() {
    return i18nString7(UIStrings8.heapSnapshotProfilesShowMemory);
  }
  createProfileLoadedFromFile(title) {
    return new HeapProfileHeader(null, this, title);
  }
  async takeHeapSnapshot() {
    if (this.profileBeingRecorded()) {
      return;
    }
    const heapProfilerModel = UI8.Context.Context.instance().flavor(SDK4.HeapProfilerModel.HeapProfilerModel);
    if (!heapProfilerModel) {
      return;
    }
    let profile = new HeapProfileHeader(heapProfilerModel, this);
    this.setProfileBeingRecorded(profile);
    this.addProfile(profile);
    profile.updateStatus(i18nString7(UIStrings8.snapshotting));
    await heapProfilerModel.takeHeapSnapshot({
      reportProgress: true,
      captureNumericValue: true,
      exposeInternals: true
    });
    profile = this.profileBeingRecorded();
    if (!profile) {
      return;
    }
    profile.title = i18nString7(UIStrings8.snapshotD, { PH1: profile.uid });
    profile.finishLoad();
    this.setProfileBeingRecorded(null);
    this.dispatchEventToListeners("profile-complete" /* PROFILE_COMPLETE */, profile);
  }
  addHeapSnapshotChunk(event) {
    const profile = this.profileBeingRecorded();
    if (!profile) {
      return;
    }
    profile.transferChunk(event.data);
  }
  reportHeapSnapshotProgress(event) {
    const profile = this.profileBeingRecorded();
    if (!profile) {
      return;
    }
    const { done, total, finished } = event.data;
    profile.updateStatus(i18nString7(UIStrings8.percentagePlaceholder, { PH1: (done / total * 100).toFixed(0) }), true);
    if (finished) {
      profile.prepareToLoad();
    }
  }
  resetProfiles(event) {
    const heapProfilerModel = event.data;
    for (const profile of this.getProfiles()) {
      if (profile.heapProfilerModel() === heapProfilerModel) {
        this.removeProfile(profile);
      }
    }
  }
  snapshotReceived(profile) {
    if (this.profileBeingRecorded() === profile) {
      this.setProfileBeingRecorded(null);
    }
    this.dispatchEventToListeners("SnapshotReceived" /* SNAPSHOT_RECEIVED */, profile);
  }
  // eslint-disable-next-line @typescript-eslint/naming-convention
  static TypeId = "HEAP";
  // TODO(crbug.com/1228674): Remove event string once its no longer used in web tests.
  // eslint-disable-next-line @typescript-eslint/naming-convention
  static SnapshotReceived = "SnapshotReceived";
};
var HeapSnapshotProfileTypeEvents = /* @__PURE__ */ ((HeapSnapshotProfileTypeEvents2) => {
  HeapSnapshotProfileTypeEvents2["SNAPSHOT_RECEIVED"] = "SnapshotReceived";
  return HeapSnapshotProfileTypeEvents2;
})(HeapSnapshotProfileTypeEvents || {});
var TrackingHeapSnapshotProfileTypeBase = Common9.ObjectWrapper.eventMixin(
  HeapSnapshotProfileType
);
var TrackingHeapSnapshotProfileType = class _TrackingHeapSnapshotProfileType extends TrackingHeapSnapshotProfileTypeBase {
  recordAllocationStacksSettingInternal;
  customContentInternal;
  recording;
  profileSamples;
  constructor() {
    super(_TrackingHeapSnapshotProfileType.TypeId, i18nString7(UIStrings8.allocationInstrumentationOn));
    this.recordAllocationStacksSettingInternal = Common9.Settings.Settings.instance().createSetting("record-allocation-stacks", false);
    this.customContentInternal = null;
    this.recording = false;
  }
  modelAdded(heapProfilerModel) {
    super.modelAdded(heapProfilerModel);
    heapProfilerModel.addEventListener(SDK4.HeapProfilerModel.Events.HEAP_STATS_UPDATED, this.heapStatsUpdate, this);
    heapProfilerModel.addEventListener(SDK4.HeapProfilerModel.Events.LAST_SEEN_OBJECT_ID, this.lastSeenObjectId, this);
  }
  modelRemoved(heapProfilerModel) {
    super.modelRemoved(heapProfilerModel);
    heapProfilerModel.removeEventListener(SDK4.HeapProfilerModel.Events.HEAP_STATS_UPDATED, this.heapStatsUpdate, this);
    heapProfilerModel.removeEventListener(
      SDK4.HeapProfilerModel.Events.LAST_SEEN_OBJECT_ID,
      this.lastSeenObjectId,
      this
    );
  }
  heapStatsUpdate(event) {
    if (!this.profileSamples) {
      return;
    }
    const samples = event.data;
    let index;
    for (let i = 0; i < samples.length; i += 3) {
      index = samples[i];
      const size = samples[i + 2];
      this.profileSamples.sizes[index] = size;
      if (!this.profileSamples.max[index]) {
        this.profileSamples.max[index] = size;
      }
    }
  }
  lastSeenObjectId(event) {
    const profileSamples = this.profileSamples;
    if (!profileSamples) {
      return;
    }
    const { lastSeenObjectId, timestamp } = event.data;
    const currentIndex = Math.max(profileSamples.ids.length, profileSamples.max.length - 1);
    profileSamples.ids[currentIndex] = lastSeenObjectId;
    if (!profileSamples.max[currentIndex]) {
      profileSamples.max[currentIndex] = 0;
      profileSamples.sizes[currentIndex] = 0;
    }
    profileSamples.timestamps[currentIndex] = timestamp;
    if (profileSamples.totalTime < timestamp - profileSamples.timestamps[0]) {
      profileSamples.totalTime *= 2;
    }
    if (this.profileSamples) {
      this.dispatchEventToListeners("HeapStatsUpdate" /* HEAP_STATS_UPDATE */, this.profileSamples);
    }
    const profile = this.profileBeingRecorded();
    if (profile) {
      profile.updateStatus(null, true);
    }
  }
  hasTemporaryView() {
    return true;
  }
  get buttonTooltip() {
    return this.recording ? i18nString7(UIStrings8.stopRecordingHeapProfile) : i18nString7(UIStrings8.startRecordingHeapProfile);
  }
  isInstantProfile() {
    return false;
  }
  buttonClicked() {
    return this.toggleRecording();
  }
  async startRecordingProfile() {
    if (this.profileBeingRecorded()) {
      return;
    }
    const heapProfilerModel = this.addNewProfile();
    if (!heapProfilerModel) {
      return;
    }
    void heapProfilerModel.startTrackingHeapObjects(this.recordAllocationStacksSettingInternal.get());
  }
  customContent() {
    if (!this.customContentInternal) {
      const checkboxSetting = SettingsUI3.SettingsUI.createSettingCheckbox(
        i18nString7(UIStrings8.recordAllocationStacksExtra),
        this.recordAllocationStacksSettingInternal
      );
      this.customContentInternal = checkboxSetting;
    }
    return this.customContentInternal;
  }
  setCustomContentEnabled(enable) {
    if (this.customContentInternal) {
      this.customContentInternal.disabled = !enable;
    }
  }
  recordAllocationStacksSetting() {
    return this.recordAllocationStacksSettingInternal;
  }
  addNewProfile() {
    const heapProfilerModel = UI8.Context.Context.instance().flavor(SDK4.HeapProfilerModel.HeapProfilerModel);
    if (!heapProfilerModel) {
      return null;
    }
    this.setProfileBeingRecorded(new HeapProfileHeader(heapProfilerModel, this, void 0));
    this.profileSamples = new Samples();
    this.recording = true;
    this.addProfile(this.profileBeingRecorded());
    this.profileBeingRecorded().updateStatus(i18nString7(UIStrings8.recording));
    this.dispatchEventToListeners("TrackingStarted" /* TRACKING_STARTED */);
    return heapProfilerModel;
  }
  async stopRecordingProfile() {
    let profile = this.profileBeingRecorded();
    profile.updateStatus(i18nString7(UIStrings8.snapshotting));
    const stopPromise = profile.heapProfilerModel().stopTrackingHeapObjects(true);
    this.recording = false;
    this.dispatchEventToListeners("TrackingStopped" /* TRACKING_STOPPED */);
    await stopPromise;
    profile = this.profileBeingRecorded();
    if (!profile) {
      return;
    }
    profile.finishLoad();
    this.profileSamples = null;
    this.setProfileBeingRecorded(null);
    this.dispatchEventToListeners("profile-complete" /* PROFILE_COMPLETE */, profile);
  }
  toggleRecording() {
    if (this.recording) {
      void this.stopRecordingProfile();
    } else {
      void this.startRecordingProfile();
    }
    return this.recording;
  }
  fileExtension() {
    return ".heaptimeline";
  }
  get treeItemTitle() {
    return i18nString7(UIStrings8.allocationTimelines);
  }
  get description() {
    return i18nString7(UIStrings8.AllocationTimelinesShowInstrumented);
  }
  resetProfiles(event) {
    const wasRecording = this.recording;
    this.setProfileBeingRecorded(null);
    super.resetProfiles(event);
    this.profileSamples = null;
    if (wasRecording) {
      this.addNewProfile();
    }
  }
  profileBeingRecordedRemoved() {
    void this.stopRecordingProfile();
    this.profileSamples = null;
  }
  // eslint-disable-next-line @typescript-eslint/naming-convention
  static TypeId = "HEAP-RECORD";
};
var TrackingHeapSnapshotProfileTypeEvents = /* @__PURE__ */ ((TrackingHeapSnapshotProfileTypeEvents2) => {
  TrackingHeapSnapshotProfileTypeEvents2["HEAP_STATS_UPDATE"] = "HeapStatsUpdate";
  TrackingHeapSnapshotProfileTypeEvents2["TRACKING_STARTED"] = "TrackingStarted";
  TrackingHeapSnapshotProfileTypeEvents2["TRACKING_STOPPED"] = "TrackingStopped";
  return TrackingHeapSnapshotProfileTypeEvents2;
})(TrackingHeapSnapshotProfileTypeEvents || {});
var HeapProfileHeader = class extends ProfileHeader {
  heapProfilerModelInternal;
  maxJSObjectId = -1;
  workerProxy = null;
  receiver = null;
  snapshotProxy = null;
  loadPromise;
  fulfillLoad;
  totalNumberOfChunks = 0;
  bufferedWriter = null;
  onTempFileReady = null;
  failedToCreateTempFile;
  wasDisposed;
  fileName;
  constructor(heapProfilerModel, type, title) {
    super(type, title || i18nString7(UIStrings8.snapshotD, { PH1: type.nextProfileUid() }));
    this.heapProfilerModelInternal = heapProfilerModel;
    const { promise, resolve } = Promise.withResolvers();
    this.loadPromise = promise;
    this.fulfillLoad = resolve;
  }
  heapProfilerModel() {
    return this.heapProfilerModelInternal;
  }
  async getLocation(nodeIndex) {
    if (!this.snapshotProxy) {
      return null;
    }
    return await this.snapshotProxy.getLocation(nodeIndex);
  }
  prepareToLoad() {
    console.assert(!this.receiver, "Already loading");
    this.setupWorker();
    this.updateStatus(i18nString7(UIStrings8.loading), true);
  }
  finishLoad() {
    if (!this.wasDisposed && this.receiver) {
      void this.receiver.close();
    }
    if (!this.bufferedWriter) {
      return;
    }
    this.didWriteToTempFile(this.bufferedWriter);
  }
  didWriteToTempFile(tempFile) {
    if (this.wasDisposed) {
      if (tempFile) {
        tempFile.remove();
      }
      return;
    }
    this.tempFile = tempFile;
    if (!tempFile) {
      this.failedToCreateTempFile = true;
    }
    if (this.onTempFileReady) {
      this.onTempFileReady();
      this.onTempFileReady = null;
    }
  }
  setupWorker() {
    console.assert(!this.workerProxy, "HeapSnapshotWorkerProxy already exists");
    this.workerProxy = new HeapSnapshotModel5.HeapSnapshotProxy.HeapSnapshotWorkerProxy(
      this.handleWorkerEvent.bind(this),
      Common9.Console.Console.instance()
    );
    this.workerProxy.addEventListener(
      HeapSnapshotModel5.HeapSnapshotProxy.HeapSnapshotWorkerProxy.Events.WAIT,
      (event) => {
        this.updateStatus(null, event.data);
      },
      this
    );
    this.receiver = this.workerProxy.createLoader(this.uid, this.snapshotReceived.bind(this));
  }
  handleWorkerEvent(eventName, data) {
    if (HeapSnapshotModel5.HeapSnapshotModel.HeapSnapshotProgressEvent.BrokenSnapshot === eventName) {
      Common9.Console.Console.instance().error(data);
      return;
    }
    if (HeapSnapshotModel5.HeapSnapshotModel.HeapSnapshotProgressEvent.Update !== eventName) {
      return;
    }
    const messageObject = i18n15.i18n.deserializeUIString(data);
    this.updateStatus(moduleI18nString(messageObject.string, messageObject.values));
  }
  dispose() {
    if (this.workerProxy) {
      this.workerProxy.dispose();
    }
    this.removeTempFile();
    this.wasDisposed = true;
  }
  didCompleteSnapshotTransfer() {
    if (!this.snapshotProxy) {
      return;
    }
    this.updateStatus(i18n15.ByteUtilities.bytesToString(this.snapshotProxy.totalSize), false);
  }
  transferChunk(chunk) {
    if (!this.bufferedWriter) {
      this.bufferedWriter = new Bindings3.TempFile.TempFile(Common9.Console.Console.instance());
    }
    this.bufferedWriter.write([chunk]);
    ++this.totalNumberOfChunks;
    if (this.receiver) {
      void this.receiver.write(chunk);
    }
  }
  snapshotReceived(snapshotProxy) {
    if (this.wasDisposed) {
      return;
    }
    this.receiver = null;
    this.snapshotProxy = snapshotProxy;
    this.maxJSObjectId = snapshotProxy.maxJSObjectId();
    this.didCompleteSnapshotTransfer();
    if (this.workerProxy) {
      this.workerProxy.startCheckingForLongRunningCalls();
    }
    this.notifySnapshotReceived();
  }
  notifySnapshotReceived() {
    if (this.snapshotProxy) {
      this.fulfillLoad(this.snapshotProxy);
    }
    this.profileType().snapshotReceived(this);
  }
  canSaveToFile() {
    return !this.fromFile();
  }
  async saveToFile() {
    await this.loadPromise;
    const fileOutputStream = new Bindings3.FileUtils.FileOutputStream(Workspace2.FileManager.FileManager.instance());
    this.fileName = this.fileName || "Heap-" + Platform8.DateUtilities.toISO8601Compact(/* @__PURE__ */ new Date()) + this.profileType().fileExtension();
    const onOpen = async (accepted) => {
      if (!accepted) {
        return;
      }
      if (this.failedToCreateTempFile) {
        Common9.Console.Console.instance().error("Failed to open temp file with heap snapshot");
        void fileOutputStream.close();
        return;
      }
      if (this.tempFile) {
        const error = await this.tempFile.copyToOutputStream(fileOutputStream, this.onChunkTransferred.bind(this));
        if (error) {
          Common9.Console.Console.instance().error("Failed to read heap snapshot from temp file: " + error.message);
        }
        this.didCompleteSnapshotTransfer();
        return;
      }
      this.onTempFileReady = () => {
        void onOpen(accepted);
      };
      this.updateSaveProgress(0, 1);
    };
    await fileOutputStream.open(this.fileName).then(onOpen.bind(this));
  }
  onChunkTransferred(reader) {
    this.updateSaveProgress(reader.loadedSize(), reader.fileSize());
  }
  updateSaveProgress(value2, total) {
    const percentValue = ((total && value2 / total) * 100).toFixed(0);
    this.updateStatus(i18nString7(UIStrings8.savingD, { PH1: percentValue }));
  }
  async loadFromFile(file) {
    this.updateStatus(i18nString7(UIStrings8.loading), true);
    this.setupWorker();
    const reader = new Bindings3.FileUtils.ChunkedFileReader(file, 1e7);
    const success = await reader.read(this.receiver);
    const error = reader.error();
    if (!success && error) {
      this.updateStatus(error.message);
    }
    return success ? null : error;
  }
  profileType() {
    return super.profileType();
  }
};
var STATISTICS_DEFAULT_VIEW = (input, _output, target) => {
  render7(html7`
    <style>${heapProfiler_css_default}</style>
    <devtools-perf-piechart
      class="heap-snapshot-stats-pie-chart"
      .data=${input.pieChartData}
    ></devtools-perf-piechart>
  `, target, {
    container: {
      classes: ["heap-snapshot-statistics-view"],
      attributes: {
        jslog: `${VisualLogging5.pane("profiler.heap-snapshot-statistics-view").track({ resize: true })}`
      }
    }
  });
};
var HeapSnapshotStatisticsView = class _HeapSnapshotStatisticsView extends UI8.Widget.VBox {
  #view;
  #total = 0;
  #records = [];
  constructor(element, view = STATISTICS_DEFAULT_VIEW) {
    super(element);
    this.#view = view;
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  static valueFormatter(value2) {
    const formatter = new Intl.NumberFormat(i18n15.DevToolsLocale.DevToolsLocale.instance().locale, {
      style: "unit",
      unit: "kilobyte"
    });
    return formatter.format(Math.round(value2 / 1e3));
  }
  set total(total) {
    if (this.#total === total) {
      return;
    }
    this.#total = total;
    this.requestUpdate();
  }
  set records(records) {
    if (this.#records === records) {
      return;
    }
    this.#records = records;
    this.requestUpdate();
  }
  setTotalAndRecords(total, records) {
    if (this.#total === total && this.#records === records) {
      return;
    }
    this.#total = total;
    this.#records = records;
    this.requestUpdate();
  }
  performUpdate() {
    const viewInput = {
      pieChartData: {
        chartName: i18nString7(UIStrings8.heapMemoryUsage),
        size: 150,
        formatter: _HeapSnapshotStatisticsView.valueFormatter,
        showLegend: true,
        total: this.#total,
        slices: this.#records
      }
    };
    this.#view(viewInput, void 0, this.contentElement);
  }
};
var ALLOCATION_STACK_DEFAULT_VIEW = (input, _output, target) => {
  if (input.frames === void 0) {
    render7(nothing4, target);
    return;
  }
  if (input.frames === null) {
    render7(html7`
      <style>${heapProfiler_css_default}</style>
      <div class="no-heap-allocation-stack">
        ${i18nString7(UIStrings8.stackWasNotRecordedForThisObject)}
      </div>
    `, target);
    return;
  }
  const onFrameContextMenu = (event) => {
    const frameElement = event.currentTarget;
    const link = frameElement?.querySelector(".devtools-link");
    if (link) {
      HeapAllocationStackView.onContextMenu(link, event);
    }
  };
  render7(html7`
    <style>${heapProfiler_css_default}</style>
    <div class="heap-allocation-stack" @keydown=${HeapAllocationStackView.onStackViewKeydown}>
      ${input.frames.map((frame, index) => html7`
        <div
          class="stack-frame"
          .tabIndex=${live(index === 0 ? 0 : -1)}
          @contextmenu=${frame.scriptId ? onFrameContextMenu : nothing4}
        >
          <div>${UI8.UIUtils.beautifyFunctionName(frame.functionName)}</div>
          ${frame.scriptId ? html7`<devtools-widget class="flex-none" ${widget3(Components3.Linkifier.ScriptLocationLink, {
    target: input.target ?? void 0,
    scriptId: String(frame.scriptId),
    sourceURL: Platform8.DevToolsPath.urlString`${frame.scriptName}`,
    lineNumber: frame.line - 1,
    options: { columnNumber: frame.column - 1 }
  })}></devtools-widget>` : nothing4}
        </div>
      `)}
    </div>
  `, target);
};
var HeapAllocationStackView = class _HeapAllocationStackView extends UI8.Widget.Widget {
  #heapProfilerModel;
  #view;
  #frames;
  #requestId = 0;
  constructor(heapProfilerModelOrElement, view = ALLOCATION_STACK_DEFAULT_VIEW) {
    super(heapProfilerModelOrElement instanceof HTMLElement ? heapProfilerModelOrElement : void 0);
    this.setMinimumSize(50, 25);
    this.#heapProfilerModel = heapProfilerModelOrElement instanceof HTMLElement ? null : heapProfilerModelOrElement ?? null;
    this.#view = view;
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  get heapProfilerModel() {
    return this.#heapProfilerModel;
  }
  set heapProfilerModel(heapProfilerModel) {
    if (this.#heapProfilerModel === heapProfilerModel) {
      return;
    }
    this.#heapProfilerModel = heapProfilerModel;
    this.requestUpdate();
  }
  get frames() {
    return this.#frames;
  }
  set frames(frames) {
    if (this.#frames === frames) {
      return;
    }
    this.#frames = frames;
    this.requestUpdate();
  }
  static onContextMenu(link, event) {
    const contextMenu = new UI8.ContextMenu.ContextMenu(event);
    contextMenu.appendApplicableItems(link);
    void contextMenu.show();
    event.consume(true);
  }
  onContextMenu(link, event) {
    _HeapAllocationStackView.onContextMenu(link, event);
  }
  static onStackViewKeydown(event) {
    const target = event.target;
    if (!target) {
      return;
    }
    if (event.key === "Enter" && !event.isComposing) {
      const link = target.querySelector(".devtools-link");
      if (!link) {
        return;
      }
      const linkInfo = Components3.Linkifier.Linkifier.linkInfo(link);
      if (!linkInfo) {
        return;
      }
      if (Components3.Linkifier.Linkifier.invokeFirstAction(linkInfo)) {
        event.consume(true);
      }
      return;
    }
    let navDown;
    const keyboardEvent = event;
    if (keyboardEvent.key === "ArrowUp") {
      navDown = false;
    } else if (keyboardEvent.key === "ArrowDown") {
      navDown = true;
    } else {
      return;
    }
    const stackElement = event.currentTarget;
    const frameElements = stackElement ? Array.from(stackElement.querySelectorAll(".stack-frame")) : [];
    const index = frameElements.indexOf(target);
    if (index === -1) {
      return;
    }
    const nextIndex = navDown ? index + 1 : index - 1;
    if (nextIndex < 0 || nextIndex >= frameElements.length) {
      return;
    }
    const nextFrame = frameElements[nextIndex];
    nextFrame.tabIndex = 0;
    target.tabIndex = -1;
    nextFrame.focus();
    event.consume(true);
  }
  onStackViewKeydown(event) {
    _HeapAllocationStackView.onStackViewKeydown(event);
  }
  async setAllocatedObject(snapshot, snapshotNodeIndex) {
    this.clear();
    const requestId = this.#requestId;
    const frames = await snapshot.allocationStack(snapshotNodeIndex);
    if (requestId === this.#requestId) {
      this.frames = frames;
    }
  }
  clear() {
    ++this.#requestId;
    this.frames = void 0;
  }
  performUpdate() {
    const viewInput = {
      frames: this.#frames,
      target: this.#heapProfilerModel ? this.#heapProfilerModel.target() : null
    };
    this.#view(viewInput, void 0, this.contentElement);
  }
};

// ../../front_end/panels/profiler/ProfileLauncherView.ts
var ProfileLauncherView_exports = {};
__export(ProfileLauncherView_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW9,
  Events: () => Events3,
  ProfileLauncherView: () => ProfileLauncherView
});
import * as Common11 from "../../core/common/common.js";
import * as i18n19 from "../../core/i18n/i18n.js";
import * as Platform9 from "../../core/platform/platform.js";
import * as Buttons3 from "../../ui/components/buttons/buttons.js";
import * as UI10 from "../../ui/legacy/legacy.js";
import { html as html9, nothing as nothing6, render as render9 } from "../../ui/lit/lit.js";
import * as VisualLogging7 from "../../ui/visual_logging/visual_logging.js";

// ../../front_end/panels/profiler/IsolateSelector.ts
var IsolateSelector_exports = {};
__export(IsolateSelector_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW8,
  IsolateSelector: () => IsolateSelector
});
import * as Common10 from "../../core/common/common.js";
import * as i18n17 from "../../core/i18n/i18n.js";
import * as SDK5 from "../../core/sdk/sdk.js";
import * as UI9 from "../../ui/legacy/legacy.js";
import { Directives as Directives5, html as html8, nothing as nothing5, render as render8 } from "../../ui/lit/lit.js";
import * as VisualLogging6 from "../../ui/visual_logging/visual_logging.js";

// gen/front_end/panels/profiler/isolateSelector.css.js
var isolateSelector_css_default = `/*
 * Copyright 2026 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

@scope to (devtools-widget > *) {
  .profile-launcher-target-list {
    margin-bottom: var(--sys-size-4);
    border: var(--sys-size-1) solid var(--sys-color-divider);
    flex: 150px 1 0;
  }

  .profile-launcher-target-list-container {
    overflow: auto;
  }

  .profile-memory-usage-item {
    min-width: 100%;
    width: max-content;
    padding: var(--sys-size-3);
    line-height: var(--sys-size-8);
  }

  :scope > .profile-memory-usage-item {
    margin-left: var(--sys-size-1);
    margin-bottom: var(--sys-size-3);
    font-weight: bolder;
  }

  .profile-memory-usage-item.selected {
    background-color: var(--sys-color-neutral-container);
  }

  .profile-memory-usage-item:focus {
    background-color: var(--sys-color-tonal-container);
  }

  .profile-launcher-target-list .profile-memory-usage-item:hover:not(.selected) {
    background-color: var(--sys-color-state-hover-on-subtle);
  }

  .javascript-vm-instances-list {
    width: max-content;
    min-width: 100%;
  }

  .javascript-vm-instances-list:focus .profile-memory-usage-item.selected {
    background-color: var(--sys-color-tonal-container);
  }

  .profile-memory-usage-item > div {
    flex-shrink: 0;
    margin-right: var(--sys-size-6);
  }

  .profile-memory-usage-item-size {
    width: 60px;
    text-align: right;
  }

  .profile-memory-usage-item-trend {
    min-width: 5em;
    color: var(--sys-color-tertiary);
  }

  .profile-memory-usage-item-trend.increasing {
    color: var(--sys-color-error);
  }

  @media (forced-colors: active) {
    .profile-memory-usage-item {
      forced-color-adjust: none;
      border-left-color: transparent;
    }

    .profile-memory-usage-item-trend,
    .profile-memory-usage-item-trend.increasing {
      color: ButtonText;
    }

    .javascript-vm-instances-list .profile-memory-usage-item:hover:not(.selected) {
      background-color: Highlight;
      color: HighlightText;
    }

    .javascript-vm-instances-list .profile-memory-usage-item.selected .profile-memory-usage-item-trend,
    .javascript-vm-instances-list .profile-memory-usage-item.selected .profile-memory-usage-item-trend.increasing {
      color: ButtonFace;
    }

    .javascript-vm-instances-list .profile-memory-usage-item:hover:not(.selected) .profile-memory-usage-item-trend,
    .javascript-vm-instances-list
    .profile-memory-usage-item:hover:not(.selected)
    .profile-memory-usage-item-trend.increasing {
      background-color: Highlight;
      color: HighlightText;
    }

    .javascript-vm-instances-list .profile-memory-usage-item.selected {
      background-color: ButtonText;
      border-color: Highlight;
      color: ButtonFace;
    }

    .javascript-vm-instances-list:focus .profile-memory-usage-item.selected,
    .javascript-vm-instances-list:focus-visible .profile-memory-usage-item.selected {
      background-color: Highlight;
      border-color: ButtonText;
      color: HighlightText;
    }
  }
}

/*# sourceURL=${import.meta.resolve("./isolateSelector.css")} */`;

// ../../front_end/panels/profiler/IsolateSelector.ts
var { classMap: classMap2, ifDefined: ifDefined2, ref: ref3, repeat: repeat2 } = Directives5;
var UIStrings9 = {
  /**
   * @description Aria label for JavaScript VM instances target list in heap profiler.
   */
  javascriptVmInstances: "JavaScript VM instances",
  /**
   * @description Label for total JavaScript heap size in the isolate selector.
   */
  totalJsHeapSize: "Total JS heap size",
  /**
   * @description Tooltip for the overall page JavaScript heap size change trend over the specified time window.
   * @example {3} PH1
   */
  totalPageJsHeapSizeChangeTrend: "Total page JS heap size change trend over the last {PH1} minutes",
  /**
   * @description Tooltip for total page JavaScript heap size across all VM instances.
   */
  totalPageJsHeapSizeAcrossAllVm: "Total page JS heap size across all VM instances",
  /**
   * @description Heap size change trend measured in kB/s.
   * @example {2 kB} PH1
   */
  changeRate: "{PH1}/s",
  /**
   * @description Text for isolate selector list items with positive change rate.
   * @example {1.0 kB} PH1
   */
  increasingBySPerSecond: "increasing by {PH1} per second",
  /**
   * @description Text for isolate selector list items with negative change rate.
   * @example {1.0 kB} PH1
   */
  decreasingBySPerSecond: "decreasing by {PH1} per second",
  /**
   * @description Tooltip for individual VM instance heap size in use by live JavaScript objects.
   */
  heapSizeInUseByLiveJsObjects: "Heap size in use by live JS objects",
  /**
   * @description Tooltip for the heap size growth rate trend over the specified time window.
   * @example {3} PH1
   */
  heapSizeChangeTrendOverTheLastS: "Heap size change trend over the last {PH1} minutes",
  /**
   * @description Text to show an item is empty.
   */
  empty: "(empty)"
};
var str_8 = i18n17.i18n.registerUIStrings("panels/profiler/IsolateSelector.ts", UIStrings9);
var i18nString8 = i18n17.i18n.getLocalizedString.bind(void 0, str_8);
var DEFAULT_VIEW8 = (input, output, target) => {
  output.scrollSelectedIntoView = void 0;
  const onKeyDown = (event) => {
    if (!input.items.length) {
      return;
    }
    const { selectedIndex } = input;
    let nextIndex = -1;
    switch (event.key) {
      case "ArrowUp":
      case "PageUp":
        nextIndex = selectedIndex > 0 ? selectedIndex - 1 : 0;
        break;
      case "ArrowDown":
      case "PageDown":
        nextIndex = selectedIndex < input.items.length - 1 ? selectedIndex + 1 : input.items.length - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = input.items.length - 1;
        break;
      default:
        return;
    }
    event.consume(true);
    if (nextIndex !== -1 && nextIndex !== selectedIndex) {
      input.onSelect(nextIndex, true);
    }
  };
  render8(html8`
    <style>${isolateSelector_css_default}</style>
    <div class="vbox profile-launcher-target-list profile-launcher-target-list-container">
      <div class="javascript-vm-instances-list"
           role="listbox"
           aria-label=${i18nString8(UIStrings9.javascriptVmInstances)}
           aria-activedescendant=${ifDefined2(input.items[input.selectedIndex]?.optionId)}
           tabindex=${input.items.length ? 0 : -1}
           @keydown=${onKeyDown}>
        ${repeat2(input.items, (item3) => item3.id, (item3, index) => {
    const isSelected = index === input.selectedIndex;
    return html8`
            <div id=${item3.optionId}
                 class=${classMap2({
      "profile-memory-usage-item": true,
      hbox: true,
      selected: isSelected
    })}
                 role="option"
                 aria-selected=${isSelected}
                 aria-setsize=${input.items.length}
                 aria-posinset=${index + 1}
                 jslog=${VisualLogging6.item().track({
      click: true,
      resize: true,
      keydown: "ArrowUp|ArrowDown|PageUp|PageDown|Home|End"
    })}
                 @click=${() => input.onSelect(index)}
                 ${isSelected ? ref3((el) => {
      if (el instanceof HTMLElement) {
        output.scrollSelectedIntoView = () => el.scrollIntoViewIfNeeded(false);
      }
    }) : nothing5}>
              <div class="profile-memory-usage-item-size"
                   title=${i18nString8(UIStrings9.heapSizeInUseByLiveJsObjects)}>
                ${item3.heapText}
              </div>
              <div class=${classMap2({
      "profile-memory-usage-item-trend": true,
      increasing: item3.trend.increasing
    })}
                   title=${i18nString8(UIStrings9.heapSizeChangeTrendOverTheLastS, { PH1: input.trendIntervalMinutes })}
                   aria-label=${ifDefined2(item3.trend.label)}>
                ${item3.trend.text}
              </div>
              <div class="profile-memory-usage-item-name">
                ${item3.titles.map((title) => html8`<div title=${String(title)}>${title}</div>`)}
              </div>
            </div>
          `;
  })}
      </div>
    </div>
    <div class="profile-memory-usage-item hbox">
      <div class="profile-memory-usage-item-size"
           title=${i18nString8(UIStrings9.totalPageJsHeapSizeAcrossAllVm)}>
        ${input.totalText}
      </div>
      <div class=${classMap2({
    "profile-memory-usage-item-trend": true,
    increasing: input.trend.increasing
  })}
           title=${i18nString8(UIStrings9.totalPageJsHeapSizeChangeTrend, { PH1: input.trendIntervalMinutes })}
           aria-label=${ifDefined2(input.trend.label)}>
        ${input.trend.text}
      </div>
      <div>${i18nString8(UIStrings9.totalJsHeapSize)}</div>
    </div>
  `, target);
};
function formatTrend(trendValueMs, previous) {
  const changeRateBytesPerSecond = trendValueMs * 1e3;
  const changeRateThresholdBytesPerSecond = 1e3;
  if (Math.abs(changeRateBytesPerSecond) < changeRateThresholdBytesPerSecond) {
    return previous;
  }
  const changeRateText = i18n17.ByteUtilities.bytesToString(Math.abs(changeRateBytesPerSecond));
  if (changeRateBytesPerSecond > 0) {
    return {
      text: "\u2B06" + i18nString8(UIStrings9.changeRate, { PH1: changeRateText }),
      label: i18nString8(UIStrings9.increasingBySPerSecond, { PH1: changeRateText }),
      increasing: true
    };
  }
  return {
    text: "\u2B07" + i18nString8(UIStrings9.changeRate, { PH1: changeRateText }),
    label: i18nString8(UIStrings9.decreasingBySPerSecond, { PH1: changeRateText }),
    increasing: false
  };
}
function getIsolateTitles(isolate) {
  const modelCountByName = /* @__PURE__ */ new Map();
  const targetManager = SDK5.TargetManager.TargetManager.instance();
  for (const model of isolate.models()) {
    const target = model.target();
    const isPrimaryPageTarget = targetManager.primaryPageTarget() === target;
    const name = target.name();
    const parsedURL = new Common10.ParsedURL.ParsedURL(target.inspectedURL());
    const domain = parsedURL.isValid ? parsedURL.domain() : "";
    const title = target.decorateLabel(domain && !isPrimaryPageTarget ? `${domain}: ${name}` : name || domain || i18nString8(UIStrings9.empty));
    modelCountByName.set(title, (modelCountByName.get(title) || 0) + 1);
  }
  const titles = [];
  for (const [name, count] of modelCountByName) {
    const title = count > 1 ? `${name} (${count})` : name;
    titles.push(title);
  }
  return titles;
}
var IsolateSelector = class extends UI9.Widget.VBox {
  #view;
  #viewOutput = {};
  #isolates = [];
  #itemStates = /* @__PURE__ */ new Map();
  #selectedIsolate = null;
  #pendingScrollToSelected = false;
  #totalText = "";
  #totalTrend = { text: "", increasing: false };
  constructor(element, view = DEFAULT_VIEW8) {
    super(element);
    this.#view = view;
    SDK5.IsolateManager.IsolateManager.instance().observeIsolates(this);
    this.requestUpdate();
  }
  performUpdate() {
    const trendIntervalMinutes = Math.round(SDK5.IsolateManager.MemoryTrendWindowMs / 6e4);
    const items = this.#isolates.map((isolate) => this.#itemStates.get(isolate)).filter((item3) => Boolean(item3));
    const selectedIndex = this.#selectedIsolate ? this.#isolates.indexOf(this.#selectedIsolate) : -1;
    this.#view(
      {
        items,
        selectedIndex,
        trendIntervalMinutes,
        totalText: this.#totalText,
        trend: this.#totalTrend,
        onSelect: (index, scrollIntoView = false) => {
          const isolate = this.#isolates[index];
          if (isolate) {
            this.#pendingScrollToSelected = scrollIntoView;
            this.#selectIsolate(isolate);
          }
        }
      },
      this.#viewOutput,
      this.contentElement
    );
    if (this.#pendingScrollToSelected) {
      this.#pendingScrollToSelected = false;
      this.#viewOutput.scrollSelectedIntoView?.();
    }
  }
  wasShown() {
    super.wasShown();
    SDK5.IsolateManager.IsolateManager.instance().addEventListener(
      SDK5.IsolateManager.Events.MEMORY_CHANGED,
      this.heapStatsChanged,
      this
    );
    SDK5.TargetManager.TargetManager.instance().addEventListener(
      SDK5.TargetManager.Events.NAME_CHANGED,
      this.targetChanged,
      this
    );
    SDK5.TargetManager.TargetManager.instance().addEventListener(
      SDK5.TargetManager.Events.INSPECTED_URL_CHANGED,
      this.targetChanged,
      this
    );
    for (const [isolate, item3] of this.#itemStates) {
      item3.titles = getIsolateTitles(isolate);
    }
    this.requestUpdate();
  }
  willHide() {
    super.willHide();
    SDK5.IsolateManager.IsolateManager.instance().removeEventListener(
      SDK5.IsolateManager.Events.MEMORY_CHANGED,
      this.heapStatsChanged,
      this
    );
    SDK5.TargetManager.TargetManager.instance().removeEventListener(
      SDK5.TargetManager.Events.NAME_CHANGED,
      this.targetChanged,
      this
    );
    SDK5.TargetManager.TargetManager.instance().removeEventListener(
      SDK5.TargetManager.Events.INSPECTED_URL_CHANGED,
      this.targetChanged,
      this
    );
  }
  isolateAdded(isolate) {
    const item3 = {
      id: isolate.id(),
      optionId: UI9.ARIAUtils.nextId("isolate-option-"),
      heapText: "",
      trend: { text: "", increasing: false },
      titles: getIsolateTitles(isolate)
    };
    const isPrimary = isolate.runtimeModel()?.target() === SDK5.TargetManager.TargetManager.instance().primaryPageTarget();
    const index = isPrimary ? 0 : this.#isolates.length;
    this.#isolates.splice(index, 0, isolate);
    this.#itemStates.set(isolate, item3);
    if (index === 0 || !this.#selectedIsolate) {
      this.#selectIsolate(isolate);
    }
    this.updateTotal();
  }
  isolateChanged(isolate) {
    const item3 = this.#itemStates.get(isolate);
    if (item3) {
      item3.titles = getIsolateTitles(isolate);
    }
    this.updateTotal();
  }
  isolateRemoved(isolate) {
    const index = this.#isolates.indexOf(isolate);
    if (index !== -1) {
      this.#isolates.splice(index, 1);
    }
    this.#itemStates.delete(isolate);
    if (this.#selectedIsolate === isolate) {
      const nextIsolate = this.#isolates[Math.min(index, this.#isolates.length - 1)] ?? null;
      this.#selectIsolate(nextIsolate);
    }
    this.updateTotal();
  }
  targetChanged(event) {
    const target = event.data;
    const model = target.model(SDK5.RuntimeModel.RuntimeModel);
    if (!model) {
      return;
    }
    const isolate = SDK5.IsolateManager.IsolateManager.instance().isolateByModel(model);
    const item3 = isolate && this.#itemStates.get(isolate);
    if (item3 && isolate) {
      item3.titles = getIsolateTitles(isolate);
      this.requestUpdate();
    }
  }
  heapStatsChanged(event) {
    const isolate = event.data;
    const item3 = this.#itemStates.get(isolate);
    if (item3) {
      item3.heapText = i18n17.ByteUtilities.bytesToString(isolate.usedHeapSize());
      item3.trend = formatTrend(isolate.usedHeapSizeGrowRate(), item3.trend);
    }
    this.updateTotal();
  }
  updateTotal() {
    let total = 0;
    let trend = 0;
    for (const isolate of SDK5.IsolateManager.IsolateManager.instance().isolates()) {
      total += isolate.usedHeapSize();
      trend += isolate.usedHeapSizeGrowRate();
    }
    this.#totalText = i18n17.ByteUtilities.bytesToString(total);
    this.#totalTrend = formatTrend(trend, this.#totalTrend);
    this.requestUpdate();
  }
  #selectIsolate(isolate) {
    this.#selectedIsolate = isolate;
    const model = isolate?.runtimeModel() ?? null;
    UI9.Context.Context.instance().setFlavor(
      SDK5.HeapProfilerModel.HeapProfilerModel,
      model?.heapProfilerModel() ?? null
    );
    UI9.Context.Context.instance().setFlavor(
      SDK5.CPUProfilerModel.CPUProfilerModel,
      model?.target()?.model(SDK5.CPUProfilerModel.CPUProfilerModel) ?? null
    );
    this.requestUpdate();
  }
};

// gen/front_end/panels/profiler/profileLauncherView.css.js
var profileLauncherView_css_default = `/*
 * Copyright 2018 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

@scope to (devtools-widget > *) {
  :scope {
    overflow: auto;
  }

  .profile-launcher-view-content {
    margin: var(--sys-size-5) var(--sys-size-8);
    flex: auto 1 0;

    & h1 {
      font: var(--sys-typescale-headline4);
      margin: var(--sys-size-4) 0 var(--sys-size-5);
    }

    & label {
      font: var(--sys-typescale-body3-regular);
    }

    & p {
      color: var(--sys-color-token-subtle);
      margin-top: var(--sys-size-1);
      margin-left: var(--sys-size-10);

      & > devtools-checkbox {
        display: flex;
      }
    }

    .profile-launcher-view-content button.text-button.running,
    .profile-launcher-view-content button.text-button.running:focus {
      color: var(--sys-color-error);
    }

    & > div {
      flex: auto 0 0;
    }

    & > .profile-isolate-selector-block {
      flex: auto 1 0;
      overflow: hidden;

      & > devtools-widget {
        flex: auto 1 0;
        overflow: hidden;
      }
    }
  }

  .profile-launcher-buttons {
    flex-wrap: wrap;
    column-gap: var(--sys-size-5);
  }

  @media (forced-colors: active) {
    .profile-launcher-view-content button.running {
      color: ButtonText;
    }
  }
}

/*# sourceURL=${import.meta.resolve("./profileLauncherView.css")} */`;

// ../../front_end/panels/profiler/ProfileLauncherView.ts
var UIStrings10 = {
  /**
   * @description Header above the JavaScript VM instance selector in the Memory panel launcher.
   */
  selectJavascriptVmInstance: "Select JavaScript VM instance",
  /**
   * @description Text to load something.
   */
  load: "Load profile",
  /**
   * @description Primary button text to take an instant heap snapshot in the Memory panel.
   */
  takeSnapshot: "Take snapshot",
  /**
   * @description Text of an item that stops the running task.
   */
  stop: "Stop",
  /**
   * @description Primary button text to start recording a continuous profile in the Memory panel.
   */
  start: "Start",
  /**
   * @description Header for the profile type selection group in the Memory panel launcher.
   */
  selectProfilingType: "Select profiling type"
};
var str_9 = i18n19.i18n.registerUIStrings("panels/profiler/ProfileLauncherView.ts", UIStrings10);
var i18nString9 = i18n19.i18n.getLocalizedString.bind(void 0, str_9);
var { widget: widget4 } = UI10.Widget;
var DEFAULT_VIEW9 = (input, _output, target) => {
  render9(html9`
    <style>${profileLauncherView_css_default}</style>
    <div class="profile-launcher-view-content vbox" jslog=${VisualLogging7.section("profiler.launcher")}>
      <div class="vbox">
        <h1>${input.headerText}</h1>
        <form role="radiogroup" aria-label=${input.headerText}>
          ${input.profileTypes.map((entry) => {
    const radioId = `profile-type-${entry.profileType.id}`;
    const customContent = entry.customContent;
    return html9`
              <div class="profile-type-option" jslog=${VisualLogging7.item(Platform9.StringUtilities.toKebabCase(entry.profileType.id))}>
                <input id=${radioId} type="radio" name="profile-type"
                    .checked=${entry.selected}
                    ?disabled=${input.isProfiling}
                    @change=${() => input.onProfileTypeChange(entry.profileType)}
                    jslog=${VisualLogging7.toggle().track({ change: true }).context("profiler.profile-type")}
                  />
                <label for=${radioId}>${entry.profileType.name}</label>
                <p>${entry.profileType.description}</p>
                ${customContent ? html9`
                  <p>
                    <span role="group" aria-labelledby=${radioId}>
                      ${customContent}
                    </span>
                  </p>
                ` : nothing6}
              </div>
            `;
  })}
        </form>
      </div>
      <div class="vbox profile-isolate-selector-block">
        <h1>${i18nString9(UIStrings10.selectJavascriptVmInstance)}</h1>
        ${widget4(IsolateSelector)}
      </div>
      <div class="hbox profile-launcher-buttons">
        <devtools-button
          .variant=${Buttons3.Button.Variant.OUTLINED}
          .iconName=${"import"}
          @click=${input.onLoadClick}
          .jslogContext=${"profiler.load-from-file"}
        >${i18nString9(UIStrings10.load)}</devtools-button>
        <devtools-button
          .variant=${Buttons3.Button.Variant.PRIMARY}
          ?disabled=${input.controlButtonDisabled}
          title=${input.controlButtonTooltip}
          @click=${input.onControlClick}
          .jslogContext=${"profiler.heap-toggle-recording"}
        >${input.controlButtonText}</devtools-button>
      </div>
    </div>
  `, target, { container: { classes: ["profile-launcher-view"] } });
};
var ProfileLauncherViewBase = Common11.ObjectWrapper.eventMixin(
  UI10.Widget.VBox
);
var ProfileLauncherView = class extends ProfileLauncherViewBase {
  panel;
  selectedProfileTypeSetting;
  #view;
  #profileTypes = /* @__PURE__ */ new Map();
  #isProfiling = false;
  #isInstantProfile = false;
  #isEnabled = false;
  #recordButtonEnabled = true;
  #selectedTypeId = "";
  constructor(profilesPanel, view = DEFAULT_VIEW9) {
    super();
    this.#view = view;
    this.panel = profilesPanel;
    this.selectedProfileTypeSetting = Common11.Settings.Settings.instance().createSetting("selected-profile-type", "CPU");
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  #getHeaderText() {
    return this.#profileTypes.size > 1 ? i18nString9(UIStrings10.selectProfilingType) : this.#profileTypes.values().next().value?.name ?? "";
  }
  profileStarted() {
    this.#isProfiling = true;
    this.requestUpdate();
  }
  profileFinished() {
    this.#isProfiling = false;
    this.requestUpdate();
  }
  updateProfileType(profileType, recordButtonEnabled) {
    this.#isInstantProfile = profileType.isInstantProfile();
    this.#recordButtonEnabled = recordButtonEnabled;
    this.#isEnabled = profileType.isEnabled();
    this.requestUpdate();
  }
  addProfileType(profileType) {
    this.#profileTypes.set(profileType.id, profileType);
    profileType.setCustomContentEnabled(false);
    this.requestUpdate();
  }
  restoreSelectedProfileType() {
    let typeId = this.selectedProfileTypeSetting.get();
    if (!this.#profileTypes.has(typeId)) {
      typeId = this.#profileTypes.keys().next().value;
      this.selectedProfileTypeSetting.set(typeId);
    }
    this.#selectedTypeId = typeId;
    const selectedType = this.#profileTypes.get(typeId);
    if (!selectedType) {
      return;
    }
    for (const [id, profileType] of this.#profileTypes) {
      profileType.setCustomContentEnabled(id === typeId);
    }
    this.dispatchEventToListeners("ProfileTypeSelected" /* PROFILE_TYPE_SELECTED */, selectedType);
    this.requestUpdate();
  }
  #profileTypeChanged(profileType) {
    const previousTypeId = this.#selectedTypeId;
    const previousType = this.#profileTypes.get(previousTypeId);
    if (previousType) {
      previousType.setCustomContentEnabled(false);
    }
    profileType.setCustomContentEnabled(true);
    this.#selectedTypeId = profileType.id;
    this.selectedProfileTypeSetting.set(profileType.id);
    this.#isInstantProfile = profileType.isInstantProfile();
    this.#isEnabled = profileType.isEnabled();
    this.dispatchEventToListeners("ProfileTypeSelected" /* PROFILE_TYPE_SELECTED */, profileType);
    this.requestUpdate();
  }
  performUpdate() {
    const profileTypeEntries = [];
    for (const [id, profileType] of this.#profileTypes) {
      const selected = id === this.#selectedTypeId;
      const customContent = profileType.customContent();
      profileType.setCustomContentEnabled(selected);
      profileTypeEntries.push({
        profileType,
        selected,
        customContent
      });
    }
    const controlButtonText = this.#isInstantProfile ? i18nString9(UIStrings10.takeSnapshot) : this.#isProfiling ? i18nString9(UIStrings10.stop) : i18nString9(UIStrings10.start);
    const controlButtonDisabled = !(this.#isEnabled && this.#recordButtonEnabled);
    const controlButtonTooltip = this.#recordButtonEnabled ? "" : UI10.UIUtils.anotherProfilerActiveLabel();
    this.#view(
      {
        headerText: this.#getHeaderText(),
        profileTypes: profileTypeEntries,
        controlButtonText,
        controlButtonDisabled,
        controlButtonTooltip,
        isProfiling: this.#isProfiling,
        onControlClick: () => {
          this.panel.toggleRecord();
        },
        onLoadClick: () => {
          const loadFromFileAction = UI10.ActionRegistry.ActionRegistry.instance().getAction("profiler.load-from-file");
          void loadFromFileAction.execute();
        },
        onProfileTypeChange: (profileType) => {
          this.#profileTypeChanged(profileType);
        }
      },
      void 0,
      this.contentElement
    );
  }
};
var Events3 = /* @__PURE__ */ ((Events4) => {
  Events4["PROFILE_TYPE_SELECTED"] = "ProfileTypeSelected";
  return Events4;
})(Events3 || {});

// ../../front_end/panels/profiler/ProfileSidebarTreeElement.ts
var ProfileSidebarTreeElement_exports = {};
__export(ProfileSidebarTreeElement_exports, {
  ProfileSidebarTreeElement: () => ProfileSidebarTreeElement
});
import * as i18n21 from "../../core/i18n/i18n.js";
import * as UI11 from "../../ui/legacy/legacy.js";
var UIStrings11 = {
  /**
   * @description Tooltip for the 3-dots menu in the Memory panel profiles list.
   */
  profileOptions: "Profile options"
};
var str_10 = i18n21.i18n.registerUIStrings("panels/profiler/ProfileSidebarTreeElement.ts", UIStrings11);
var i18nString10 = i18n21.i18n.getLocalizedString.bind(void 0, str_10);
var ProfileSidebarTreeElement = class {
  className;
  dataDisplayDelegate;
  profile;
  isEditing = false;
  small = false;
  wait = false;
  mainTitle;
  subtitle = "";
  hasStatusSubtitle = false;
  #onStateChange;
  constructor(dataDisplayDelegate, profile, className, onStateChange) {
    this.dataDisplayDelegate = dataDisplayDelegate;
    this.profile = profile;
    this.className = className;
    this.mainTitle = profile.title;
    this.#onStateChange = onStateChange;
    profile.addEventListener("UpdateStatus" /* UPDATE_STATUS */, this.updateStatus, this);
    profile.addEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.#onProfileTitleChanged, this);
  }
  get profileOptionsTitle() {
    return i18nString10(UIStrings11.profileOptions);
  }
  #onProfileTitleChanged() {
    if (!this.small) {
      this.mainTitle = this.profile.title;
    }
    this.#onStateChange?.();
  }
  updateStatus(event) {
    const statusUpdate = event.data;
    if (statusUpdate.subtitle !== null) {
      this.subtitle = statusUpdate.subtitle;
      this.hasStatusSubtitle = true;
    }
    if (typeof statusUpdate.wait === "boolean") {
      this.wait = statusUpdate.wait;
    }
    this.#onStateChange?.();
  }
  ondblclick() {
    if (!this.isEditing) {
      this.isEditing = true;
      this.#onStateChange?.();
    }
    return false;
  }
  commitEditing(newTitle) {
    this.isEditing = false;
    if (newTitle.trim().length > 0) {
      this.mainTitle = newTitle;
      this.profile.setTitle(newTitle);
    }
    this.#onStateChange?.();
  }
  cancelEditing() {
    if (!this.isEditing) {
      return;
    }
    this.isEditing = false;
    this.#onStateChange?.();
  }
  dispose() {
    this.profile.removeEventListener("UpdateStatus" /* UPDATE_STATUS */, this.updateStatus, this);
    this.profile.removeEventListener("ProfileTitleChanged" /* PROFILE_TITLE_CHANGED */, this.#onProfileTitleChanged, this);
  }
  onselect() {
    this.dataDisplayDelegate.showProfile(this.profile);
    return true;
  }
  ondelete() {
    this.profile.profileType().removeProfile(this.profile);
    return true;
  }
  handleContextMenuEvent(event) {
    const contextMenu = new UI11.ContextMenu.ContextMenu(event);
    this.populateContextMenu(contextMenu);
    void contextMenu.show();
  }
  populateContextMenu(contextMenu) {
    contextMenu.appendItemsAtLocation("profilerMenu");
  }
  setSmall(small) {
    if (this.small === small) {
      return;
    }
    this.small = small;
    this.#onStateChange?.();
  }
  setMainTitle(title) {
    if (this.mainTitle === title) {
      return;
    }
    this.mainTitle = title;
    this.#onStateChange?.();
  }
};

// gen/front_end/panels/profiler/profilesSidebarTree.css.js
var profilesSidebarTree_css_default = `/*
 * Copyright 2016 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */
:host {
  padding: var(--sys-size-3) 0;
}

.tree-outline-disclosure {
  width: 100%;
}

/* Icon-related changes */
li .icon {
  width: var(--sys-size-9);
  height: var(--sys-size-9);
  margin-right: var(--sys-size-6);
  flex: none;
  mask-size: 100%;
}

/* Heap profiles and CPU profiles */
.heap-snapshot-sidebar-tree-item .icon,
.profile-sidebar-tree-item .icon {
  mask-image: var(--image-file-heap-snapshot);
  background: var(--icon-default);
}

.profile-group-sidebar-tree-item .icon {
  mask-image: var(--image-file-heap-snapshots);
  background: var(--icon-default);
}

li.small .icon {
  width: var(--sys-size-8);
  height: var(--sys-size-8);
  /* Center the smaller icon in the same column as regular-sized icons. */
  margin-left: var(--sys-size-2);
  margin-right: calc(var(--sys-size-6) + var(--sys-size-2));
}

li.wait .icon {
  content: none;
}

li devtools-widget {
  display: contents;
}

li devtools-menu-button {
  min-width: var(--sys-size-12);
  visibility: hidden;
}

/* Tree outline overrides */
.heap-snapshot-sidebar-tree-item:not(:hover) devtools-menu-button {
  visibility: hidden;
}

.heap-snapshot-sidebar-tree-item.wait .icon {
  mask-image: unset;
  background-color: inherit;
}

.heap-snapshot-sidebar-tree-item.small .icon {
  mask-image: var(--image-file-heap-snapshots);
  background: var(--icon-default);
}

.profile-sidebar-tree-item.small .icon {
  mask-image: var(--image-file-heap-snapshots);
  background: var(--icon-default);
}

.tree-outline li:not(.parent)::before {
  content: none;
}

ol.tree-outline {
  flex: auto;
  padding: 0;
}

.tree-outline li {
  height: var(--sys-size-12);
  padding-left: var(--sys-size-7);
  margin-right: var(--sys-size-5);
  color: var(--sys-color-on-surface);

  & .leading-icons {
    margin-right: var(--sys-size-6);
    flex: none;
  }

  & .selection {
    border-radius: 0 var(--sys-shape-corner-full) var(--sys-shape-corner-full) 0;
  }

  & > .tree-element-title {
    display: inline-flex;
    flex: 1;
    align-items: center;
    overflow: hidden;
  }
}

.tree-outline .profile-launcher-view-tree-item,
.tree-outline li.profiles-tree-section + .children > li {
  border-radius: 0 var(--sys-shape-corner-full) var(--sys-shape-corner-full) 0;
  position: relative;

  &.selected {
    background-color: var(--app-color-navigation-drawer-background-selected);
    color: var(--app-color-navigation-drawer-label-selected);

    & devtools-icon {
      color: var(--app-color-navigation-drawer-label-selected);
    }

    & .icon:not(.spinner) {
      background-color: var(--app-color-navigation-drawer-label-selected);
    }
  }

  &:active::before {
    background-color: var(--sys-color-state-ripple-neutral-on-subtle);
    mask-image: none;
    content: "";
    height: 100%;
    width: 100%;
    border-radius: inherit;
    position: absolute;
    top: 0;
    left: 0;
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 var(--sys-size-2) var(--sys-color-state-focus-ring);
  }
}

.tree-outline li.profiles-tree-section {
  margin-top: var(--sys-size-6);
  line-height: var(--sys-size-8);

  &:hover:not(:has(devtools-checkbox)) .selection {
    background-color: transparent;
  }
}

.tree-outline li.profiles-tree-section::before {
  display: none;
}

.tree-outline ol {
  overflow: hidden;
  padding: 0;
}

/* Generic items styling */

li.wait .spinner::before {
  --dimension: var(--sys-size-9);

  margin: 0;
}

li.wait.small .spinner::before {
  --dimension: var(--sys-size-7);
  --override-spinner-size: var(--sys-size-2);
  /* Half the spinner diameter plus one border thickness for the clipped arc. */
  --clip-size: calc(var(--dimension) / 2 + var(--override-spinner-size));

  margin: var(--sys-size-1);
}

li.wait.selected .spinner::before {
  --override-spinner-color: var(--ref-palette-neutral100);
}

@keyframes spinner-animation {
  from {
    transform: rotate(0);
  }

  to {
    transform: rotate(360deg);
  }
}

li.small {
  height: var(--sys-size-9);
}

li .titles {
  display: inline-flex;
  padding-right: var(--sys-size-5);
}

li .titles > .title-container {
  z-index: 1;
  overflow: hidden;
}

li .titles > .title-container:has(:not(.editing)) {
  text-overflow: ellipsis;
}

li .titles > .title-container .title.editing {
  display: flex;
  overflow: hidden;
  margin-inline: 0;
  padding-inline: 0;
}

li.small .titles {
  top: var(--sys-size-2);
  line-height: normal;
}

li:not(.small) .title::after {
  content: "\\A";
  white-space: pre;
}

li .subtitle {
  text-overflow: ellipsis;
  overflow: hidden;
  margin-left: var(--sys-size-3);
}

li.small .subtitle {
  display: none;
}

li.selected:hover devtools-menu-button {
  visibility: visible;
  margin-left: auto;
}

@media (forced-colors: active) {
  .tree-outline li,
  .tree-outline li.profiles-tree-section,
  .tree-outline li:hover .tree-element-title {
    forced-color-adjust: none;
    color: ButtonText;
    text-shadow: unset;
  }

  .tree-outline .profile-launcher-view-tree-item,
  .tree-outline li.profiles-tree-section + .children > li {
    &.selected {
      background-color: Highlight;
      color: HighlightText;

      & devtools-icon {
        color: HighlightText;
      }

      & .icon:not(.spinner) {
        background-color: HighlightText;
      }
    }
  }
}

/*# sourceURL=${import.meta.resolve("./profilesSidebarTree.css")} */`;

// ../../front_end/panels/profiler/ProfilesPanel.ts
var UIStrings12 = {
  /**
   * @description Error message when attempting to load an unsupported profile file format.
   * @example {".js", ".json"} PH1
   */
  cantLoadFileSupportedFile: "Can\u2019t load file. Supported file extensions: {PH1}.",
  /**
   * @description Error message when trying to load a profile while a recording is currently active.
   */
  cantLoadProfileWhileAnother: "Can\u2019t load profile while another profile is being recorded",
  /**
   * @description Error header when loading a profile file fails.
   */
  profileLoadingFailed: "Profile loading failed",
  /**
   * @description Detailed error reason string shown when profile loading fails.
   * @example {cannot open file} PH1
   */
  failReason: "Reason: {PH1}",
  /**
   * @description Header for a profile run iteration in the Profiles sidebar.
   * @example {2} PH1
   */
  runD: "Run {PH1}",
  /**
   * @description Sidebar section header for collected profiles.
   */
  profiles: "Profiles"
};
var str_11 = i18n23.i18n.registerUIStrings("panels/profiler/ProfilesPanel.ts", UIStrings12);
var i18nString11 = i18n23.i18n.getLocalizedString.bind(void 0, str_11);
var { classMap: classMap3, ifDefined: ifDefined3, repeat: repeat3 } = Directives6;
var { bindToAction } = UI12.UIUtils;
var { widget: widget5 } = UI12.Widget;
var SIDEBAR_MINIMUM_SIZE = new Geometry.Size(100, 25);
var ProfileViewToolbarItemsDirective = class extends Directive.Directive {
  #items;
  render(items) {
    return repeat3([items], (item3) => item3, (item3) => item3);
  }
  update(_part, [items]) {
    if (items === this.#items) {
      return noChange;
    }
    this.#items = items;
    return this.render(items);
  }
};
var renderToolbarItems = Directive.directive(ProfileViewToolbarItemsDirective);
var DEFAULT_VIEW10 = (input, _output, target) => {
  const recordButtonData = {
    variant: Buttons4.Button.Variant.ICON_TOGGLE,
    iconName: input.recordButton.iconName,
    toggledIconName: input.recordButton.toggledIconName,
    toggleType: input.recordButton.toggleType,
    toggled: input.recordButton.toggled,
    toggleOnClick: false,
    disabled: !input.recordButton.enabled
  };
  render10(
    html10`
    <style>${profilesPanel_css_default}</style>
    <devtools-split-view direction="column" name=${`${input.panelName}-panel-split-view-state`}
                         sidebar-initial-size="200">
      <div slot="sidebar" class="panel-sidebar profiles-tree-sidebar vbox flex-auto"
           jslog=${VisualLogging8.pane("sidebar").track({ resize: true })}
           ${widget5(UI12.Widget.VBox, { minimumSize: SIDEBAR_MINIMUM_SIZE })}>
        <div class="profiles-toolbar" jslog=${VisualLogging8.toolbar("profiles-sidebar")}>
          <devtools-toolbar wrappable>
            <devtools-button .title=${input.recordButton.title}
                             .accessibleLabel=${input.recordButton.title}
                             .data=${recordButtonData}
                             jslog=${VisualLogging8.toggle().track({ click: true }).context(input.recordButton.jslogContext)}
                             @click=${input.onToggleRecord}></devtools-button>
            <devtools-button ${bindToAction("profiler.clear-all")}></devtools-button>
            <div class="toolbar-divider"></div>
            <devtools-button ${bindToAction("profiler.load-from-file")}></devtools-button>
            <devtools-button ${bindToAction("profiler.save-to-file")}></devtools-button>
            <div class="toolbar-divider"></div>
            <devtools-button ${bindToAction("components.collect-garbage")}></devtools-button>
          </devtools-toolbar>
        </div>
        <devtools-tree class="profiles-sidebar-tree-box" autofocus
                       .template=${html10`
                         <style>${profilesSidebarTree_css_default}</style>
                         <ul role="tree">
                           <li role="treeitem"
                               class="profile-launcher-view-tree-item"
                               ?selected=${input.launcherSelected}
                               @select=${(event) => {
      if (event.detail.selectedByUser) {
        input.onSelectLauncher();
      }
    }}>
                             <div class="leading-icons icons-container">
                               <devtools-icon name="tune"></devtools-icon>
                             </div>
                             <div class="titles no-subtitle">
                               <span class="title-container">
                                 <span class="title">${i18nString11(UIStrings12.profiles)}</span>
                               </span>
                             </div>
                           </li>
                           ${repeat3(
      input.sidebarSections.filter((section3) => section3.entries.length > 0),
      (section3) => section3.typeId,
      (section3) => html10`
                             <li role="treeitem"
                                 class="profiles-tree-section"
                                 selectable="false"
                                 collapsible="false"
                                 open>
                               ${section3.title}
                               <ul role="group">
                                 ${repeat3(section3.entries, (entry) => entry, (entry) => entry instanceof ProfileSidebarTreeElement ? renderProfileTreeItem(entry, entry === input.selectedSidebarElement) : html10`
                                       <li role="treeitem"
                                           class="profile-group-sidebar-tree-item"
                                           selectable="false"
                                           toggle-on-click
                                           open>
                                         <div class="icon"></div>
                                         <div class="titles no-subtitle">
                                           <span class="title-container">
                                             <span class="title">${entry.title}</span>
                                           </span>
                                         </div>
                                         <ul role="group">
                                           ${repeat3(entry.elements, (el) => el, (el) => renderProfileTreeItem(el, el === input.selectedSidebarElement))}
                                         </ul>
                                       </li>`)}
                               </ul>
                             </li>`
    )}
                         </ul>`}>
        </devtools-tree>
      </div>
      <div slot="main" class="vbox flex-auto" ${widget5(UI12.Widget.VBox)}>
        <div class="profiles-toolbar" ?hidden=${input.profileViewToolbarHidden}>
          <devtools-toolbar wrappable jslog=${VisualLogging8.toolbar("profile-view")}>
            ${renderToolbarItems(input.profileViewToolbarItems)}
          </devtools-toolbar>
        </div>
        <div id="profile-views" class="vbox">
          ${widget5(UI12.Widget.WrapperWidget, { widget: input.visibleView })}
        </div>
      </div>
    </devtools-split-view>`,
    target
  );
};
var PROFILE_SIDEBAR_ITEM_VIEW = (input, _output, target) => {
  const hasSubtitle = input.subtitle.length > 0;
  render10(html10`
    <div class=${classMap3({ icon: true, spinner: input.wait })}></div>
    <div class=${classMap3({ titles: true, "no-subtitle": !hasSubtitle })}
         jslog=${VisualLogging8.value("title").track({ dblclick: true, change: true })}>
      <span class="title-container">
        <devtools-prompt
            class=${classMap3({ title: true, editing: input.isEditing })}
            value=${input.title}
            ?editing=${input.isEditing}
            @commit=${(event) => input.onCommit(event.detail)}
            @cancel=${input.onCancel}>${input.title}</devtools-prompt>
      </span>
      <span class="subtitle">${hasSubtitle ? `(${input.subtitle})` : nothing7}</span>
    </div>
    <devtools-menu-button
        .iconName=${"dots-vertical"}
        title=${input.profileOptionsTitle}
        tabindex="-1"
        jslog=${VisualLogging8.dropDown("profile-options").track({ click: true })}
        .populateMenuCall=${input.populateMenuCall}></devtools-menu-button>`, target);
};
var ProfileSidebarItemWidget = class extends UI12.Widget.Widget {
  #title = "";
  #subtitle = "";
  #wait = false;
  #isEditing = false;
  #profileOptionsTitle = "";
  #onCommit = () => {
  };
  #onCancel = () => {
  };
  #populateMenuCall = () => {
  };
  #view;
  constructor(element, view = PROFILE_SIDEBAR_ITEM_VIEW) {
    super(element);
    this.#view = view;
  }
  set title(value2) {
    if (this.#title === value2) {
      return;
    }
    this.#title = value2;
    this.requestUpdate();
  }
  set subtitle(value2) {
    if (this.#subtitle === value2) {
      return;
    }
    this.#subtitle = value2;
    this.requestUpdate();
  }
  set wait(value2) {
    if (this.#wait === value2) {
      return;
    }
    this.#wait = value2;
    this.requestUpdate();
  }
  set isEditing(value2) {
    if (this.#isEditing === value2) {
      return;
    }
    this.#isEditing = value2;
    this.requestUpdate();
  }
  set profileOptionsTitle(value2) {
    if (this.#profileOptionsTitle === value2) {
      return;
    }
    this.#profileOptionsTitle = value2;
    this.requestUpdate();
  }
  set onCommit(value2) {
    if (this.#onCommit === value2) {
      return;
    }
    this.#onCommit = value2;
    this.requestUpdate();
  }
  set onCancel(value2) {
    if (this.#onCancel === value2) {
      return;
    }
    this.#onCancel = value2;
    this.requestUpdate();
  }
  set populateMenuCall(value2) {
    if (this.#populateMenuCall === value2) {
      return;
    }
    this.#populateMenuCall = value2;
    this.requestUpdate();
  }
  wasShown() {
    super.wasShown();
    this.requestUpdate();
  }
  performUpdate() {
    this.#view(
      {
        title: this.#title,
        subtitle: this.#subtitle,
        wait: this.#wait,
        isEditing: this.#isEditing,
        profileOptionsTitle: this.#profileOptionsTitle,
        onCommit: this.#onCommit,
        onCancel: this.#onCancel,
        populateMenuCall: this.#populateMenuCall
      },
      void 0,
      this.contentElement
    );
  }
};
function renderProfileTreeItem(entry, selected) {
  const ariaLabel = entry.hasStatusSubtitle ? `${entry.profile.title}, ${entry.subtitle}` : void 0;
  return html10`
    <li role="treeitem"
        class=${classMap3({
    [entry.className]: Boolean(entry.className),
    small: entry.small,
    wait: entry.wait
  })}
        jslog-context="profile-item"
        aria-description=${entry.profile.profileType().name}
        aria-label=${ifDefined3(ariaLabel)}
        ?selected=${selected}
        @select=${(event) => {
    if (event.detail.selectedByUser) {
      entry.onselect();
    }
  }}
        @dblclick=${() => entry.ondblclick()}
        @contextmenu=${(event) => entry.handleContextMenuEvent(event)}
        @keydown=${(event) => {
    if ((event.key === "Backspace" || event.key === "Delete") && !entry.isEditing && !UI12.UIUtils.isEditing()) {
      entry.ondelete();
      event.consume(true);
    }
  }}>
      ${widget5(ProfileSidebarItemWidget, {
    title: entry.mainTitle,
    subtitle: entry.subtitle,
    wait: entry.wait,
    isEditing: entry.isEditing,
    profileOptionsTitle: entry.profileOptionsTitle,
    onCommit: (newTitle) => entry.commitEditing(newTitle),
    onCancel: () => entry.cancelEditing(),
    populateMenuCall: (contextMenu) => entry.populateContextMenu(contextMenu)
  })}
    </li>`;
}
function createSidebarTreeElement(profiler, dataDisplayDelegate, onStateChange) {
  if (profiler instanceof HeapProfileHeader) {
    return new ProfileSidebarTreeElement(
      dataDisplayDelegate,
      profiler,
      "heap-snapshot-sidebar-tree-item",
      onStateChange
    );
  }
  if (profiler instanceof WritableProfileHeader || profiler instanceof DetachedElementsProfileHeader) {
    return new ProfileSidebarTreeElement(dataDisplayDelegate, profiler, "profile-sidebar-tree-item", onStateChange);
  }
  throw new Error("Not implemented.");
}
function createView(profiler, dataDisplayDelegate, registry) {
  if (profiler instanceof HeapProfileHeader) {
    return new HeapSnapshotView(dataDisplayDelegate, profiler, registry);
  }
  if (profiler instanceof SamplingHeapProfileHeader) {
    return new HeapProfileView(profiler);
  }
  if (profiler instanceof DetachedElementsProfileHeader) {
    return new DetachedElementsProfileView(dataDisplayDelegate, profiler);
  }
  throw new Error("Not implemented.");
}
var ProfilesPanel = class _ProfilesPanel extends UI12.Panel.Panel {
  toggleRecordAction;
  #saveToFileAction;
  profileGroups;
  launcherView;
  visibleView;
  profileToView;
  typeIdToSidebarSection;
  selectedProfileType;
  #view;
  #sidebarSections = [];
  #selectedSidebarElement = null;
  #recordButtonTitle;
  #recordButtonEnabled;
  #recordButtonToggled;
  #profileViewToolbarItems = nothing7;
  #fileSelectorElement;
  static #registry = null;
  static get registry() {
    if (!_ProfilesPanel.#registry) {
      _ProfilesPanel.#registry = {
        heapSnapshotProfileType: new HeapSnapshotProfileType(),
        trackingHeapSnapshotProfileType: new TrackingHeapSnapshotProfileType(),
        samplingHeapProfileType: new SamplingHeapProfileType(),
        detachedElementProfileType: new DetachedElementsProfileType()
      };
    }
    return _ProfilesPanel.#registry;
  }
  static resetRegistryForTest() {
    _ProfilesPanel.#registry = null;
  }
  constructor(name, recordingActionId, view = DEFAULT_VIEW10) {
    super(name);
    this.#view = view;
    this.toggleRecordAction = UI12.ActionRegistry.ActionRegistry.instance().getAction(recordingActionId);
    this.#recordButtonTitle = this.toggleRecordAction.title();
    this.#recordButtonEnabled = this.toggleRecordAction.enabled();
    this.#recordButtonToggled = this.toggleRecordAction.toggled();
    this.#saveToFileAction = UI12.ActionRegistry.ActionRegistry.instance().getAction("profiler.save-to-file");
    this.#saveToFileAction.setEnabled(false);
    this.profileGroups = {};
    this.launcherView = new ProfileLauncherView(this);
    this.launcherView.addEventListener("ProfileTypeSelected" /* PROFILE_TYPE_SELECTED */, this.onProfileTypeSelected, this);
    this.profileToView = [];
    this.typeIdToSidebarSection = {};
    const types = this.profileTypes;
    for (let i = 0; i < types.length; i++) {
      this.registerProfileType(types[i]);
    }
    this.launcherView.restoreSelectedProfileType();
    this.showLauncherView();
    SDK6.TargetManager.TargetManager.instance().addEventListener(
      SDK6.TargetManager.Events.SUSPEND_STATE_CHANGED,
      this.onSuspendStateChanged,
      this
    );
    UI12.Context.Context.instance().addFlavorChangeListener(
      SDK6.CPUProfilerModel.CPUProfilerModel,
      this.updateProfileTypeSpecificUI,
      this
    );
    UI12.Context.Context.instance().addFlavorChangeListener(
      SDK6.HeapProfilerModel.HeapProfilerModel,
      this.updateProfileTypeSpecificUI,
      this
    );
  }
  performUpdate() {
    const iconName = this.toggleRecordAction.icon() ?? "";
    const input = {
      panelName: this.panelName,
      recordButton: {
        jslogContext: this.toggleRecordAction.id(),
        iconName,
        toggledIconName: this.toggleRecordAction.toggledIcon() ?? iconName,
        toggleType: this.toggleRecordAction.toggleWithRedColor() ? Buttons4.Button.ToggleType.RED : Buttons4.Button.ToggleType.PRIMARY,
        title: this.#recordButtonTitle,
        enabled: this.#recordButtonEnabled,
        toggled: this.#recordButtonToggled
      },
      onToggleRecord: this.#onToggleRecord,
      launcherSelected: this.visibleView === this.launcherView,
      onSelectLauncher: this.#onSelectLauncher,
      sidebarSections: this.#sidebarSections.map((section3) => section3.toSidebarSection()),
      selectedSidebarElement: this.#selectedSidebarElement,
      profileViewToolbarItems: this.#profileViewToolbarItems,
      profileViewToolbarHidden: !this.visibleView || this.visibleView === this.launcherView,
      visibleView: this.visibleView ?? null
    };
    this.#view(input, void 0, this.contentElement);
  }
  #onToggleRecord = () => {
    void this.toggleRecordAction.execute();
  };
  #onSelectLauncher = () => {
    if (this.visibleView !== this.launcherView) {
      this.showLauncherView();
    }
  };
  get profileTypes() {
    return Object.values(_ProfilesPanel.registry);
  }
  searchableView() {
    const visibleView = this.visibleView;
    return visibleView?.searchableView ? visibleView.searchableView() : null;
  }
  findProfileTypeByExtension(fileName) {
    return this.profileTypes.find(
      (type) => Boolean(type.fileExtension()) && fileName.endsWith(type.fileExtension() || "")
    ) || null;
  }
  async loadFromFile(file) {
    const profileType = this.findProfileTypeByExtension(file.name);
    if (!profileType) {
      const extensions = new Set(this.profileTypes.map((type) => type.fileExtension()).filter((ext) => ext));
      Common12.Console.Console.instance().error(
        i18nString11(UIStrings12.cantLoadFileSupportedFile, { PH1: Array.from(extensions, (ext) => `"${ext}"`).join(", ") })
      );
      return;
    }
    if (Boolean(profileType.profileBeingRecorded())) {
      Common12.Console.Console.instance().error(i18nString11(UIStrings12.cantLoadProfileWhileAnother));
      return;
    }
    const error = await profileType.loadFromFile(file);
    if (error && "message" in error) {
      void UI12.UIUtils.MessageDialog.show(
        i18nString11(UIStrings12.profileLoadingFailed),
        i18nString11(UIStrings12.failReason, { PH1: error.message }),
        void 0,
        "profile-loading-failed"
      );
    }
  }
  toggleRecord() {
    if (!this.toggleRecordAction.enabled()) {
      return true;
    }
    const toggleButton = UI12.DOMUtilities.deepActiveElement(this.element.ownerDocument);
    const type = this.selectedProfileType;
    if (!type) {
      return true;
    }
    const isProfiling = type.buttonClicked();
    this.updateToggleRecordAction(isProfiling);
    if (isProfiling) {
      this.launcherView.profileStarted();
      if (type.hasTemporaryView()) {
        this.showProfile(type.profileBeingRecorded());
      }
    } else {
      this.launcherView.profileFinished();
    }
    if (toggleButton) {
      toggleButton.focus();
    }
    return true;
  }
  onSuspendStateChanged() {
    this.updateToggleRecordAction(this.toggleRecordAction.toggled());
  }
  updateToggleRecordAction(toggled) {
    const hasSelectedTarget = Boolean(
      UI12.Context.Context.instance().flavor(SDK6.CPUProfilerModel.CPUProfilerModel) || UI12.Context.Context.instance().flavor(SDK6.HeapProfilerModel.HeapProfilerModel)
    );
    const enable = toggled || !SDK6.TargetManager.TargetManager.instance().allTargetsSuspended() && hasSelectedTarget;
    this.toggleRecordAction.setEnabled(enable);
    this.toggleRecordAction.setToggled(toggled);
    this.#recordButtonEnabled = enable;
    this.#recordButtonToggled = toggled;
    if (enable) {
      this.#recordButtonTitle = this.selectedProfileType ? this.selectedProfileType.buttonTooltip : "";
    } else {
      this.#recordButtonTitle = UI12.UIUtils.anotherProfilerActiveLabel();
    }
    if (this.selectedProfileType) {
      this.launcherView.updateProfileType(this.selectedProfileType, enable);
    }
    this.requestUpdate();
  }
  profileBeingRecordedRemoved() {
    this.updateToggleRecordAction(false);
    this.launcherView.profileFinished();
  }
  onProfileTypeSelected(event) {
    this.selectedProfileType = event.data;
    this.updateProfileTypeSpecificUI();
  }
  updateProfileTypeSpecificUI() {
    this.updateToggleRecordAction(this.toggleRecordAction.toggled());
  }
  reset() {
    this.profileTypes.forEach((type) => type.reset());
    this.closeVisibleView();
    this.profileGroups = {};
    this.updateToggleRecordAction(false);
    this.launcherView.profileFinished();
    this.#profileViewToolbarItems = nothing7;
    this.showLauncherView();
  }
  showLauncherView() {
    this.closeVisibleView();
    this.#selectedSidebarElement = null;
    this.#profileViewToolbarItems = nothing7;
    this.#setVisibleView(this.launcherView);
    this.#saveToFileAction.setEnabled(false);
  }
  registerProfileType(profileType) {
    this.launcherView.addProfileType(profileType);
    const profileTypeSection = new ProfileTypeSidebarSection(this, profileType, () => this.requestUpdate());
    this.typeIdToSidebarSection[profileType.id] = profileTypeSection;
    this.#sidebarSections.push(profileTypeSection);
    this.requestUpdate();
    function onAddProfileHeader(event) {
      this.addProfileHeader(event.data);
    }
    function onRemoveProfileHeader(event) {
      this.removeProfileHeader(event.data);
    }
    function profileComplete(event) {
      this.showProfile(event.data);
    }
    profileType.addEventListener("view-updated" /* VIEW_UPDATED */, this.updateProfileTypeSpecificUI, this);
    profileType.addEventListener("add-profile-header" /* ADD_PROFILE_HEADER */, onAddProfileHeader, this);
    profileType.addEventListener("remove-profile-header" /* REMOVE_PROFILE_HEADER */, onRemoveProfileHeader, this);
    profileType.addEventListener("profile-complete" /* PROFILE_COMPLETE */, profileComplete, this);
    const profiles = profileType.getProfiles();
    for (let i = 0; i < profiles.length; i++) {
      this.addProfileHeader(profiles[i]);
    }
  }
  showLoadFromFileDialog() {
    this.#fileSelectorElement = UI12.UIUtils.createFileSelectorElement(this.loadFromFile.bind(this));
    this.#fileSelectorElement.click();
  }
  addProfileHeader(profile) {
    const profileType = profile.profileType();
    const typeId = profileType.id;
    this.typeIdToSidebarSection[typeId].addProfileHeader(profile);
    this.requestUpdate();
    if (!this.visibleView || this.visibleView === this.launcherView) {
      this.showProfile(profile);
    }
  }
  removeProfileHeader(profile) {
    if (profile.profileType().profileBeingRecorded() === profile) {
      this.profileBeingRecordedRemoved();
    }
    const i = this.indexOfViewForProfile(profile);
    if (i !== -1) {
      this.profileToView.splice(i, 1);
    }
    const wasSelected = this.#selectedSidebarElement?.profile === profile;
    const typeId = profile.profileType().id;
    const { sectionIsEmpty, nextProfile } = this.typeIdToSidebarSection[typeId].removeProfileHeader(profile);
    this.requestUpdate();
    if (sectionIsEmpty) {
      this.showLauncherView();
    } else if (wasSelected) {
      if (nextProfile) {
        this.showProfile(nextProfile);
      } else {
        this.showLauncherView();
      }
    }
  }
  showProfile(profile) {
    if (!profile || profile.profileType().profileBeingRecorded() === profile && !profile.profileType().hasTemporaryView()) {
      return null;
    }
    const profileTypeSection = this.typeIdToSidebarSection[profile.profileType().id];
    const sidebarElement = profileTypeSection?.sidebarElementForProfile(profile) ?? null;
    this.#selectSidebarElement(sidebarElement);
    const view = this.viewForProfile(profile);
    if (view === this.visibleView) {
      this.#saveToFileAction.setEnabled(profile.canSaveToFile());
      return view;
    }
    this.closeVisibleView();
    UI12.Context.Context.instance().setFlavor(ProfileHeader, profile);
    this.#saveToFileAction.setEnabled(profile.canSaveToFile());
    this.#setVisibleView(view);
    this.#profileViewToolbarItems = nothing7;
    void view.toolbarItems().then((items) => {
      if (this.visibleView !== view) {
        return;
      }
      this.#profileViewToolbarItems = items;
      this.requestUpdate();
    });
    return view;
  }
  showObject(_snapshotObjectId, _perspectiveName) {
  }
  async linkifyObject(_nodeIndex) {
    return null;
  }
  viewForProfile(profile) {
    const index = this.indexOfViewForProfile(profile);
    if (index !== -1) {
      return this.profileToView[index].view;
    }
    const view = createView(profile, this, _ProfilesPanel.registry);
    view.element.classList.add("profile-view");
    this.profileToView.push({ profile, view });
    return view;
  }
  indexOfViewForProfile(profile) {
    return this.profileToView.findIndex((item3) => item3.profile === profile);
  }
  closeVisibleView() {
    UI12.Context.Context.instance().setFlavor(ProfileHeader, null);
    this.#saveToFileAction.setEnabled(false);
    delete this.visibleView;
    this.requestUpdate();
  }
  #selectSidebarElement(sidebarElement) {
    this.#selectedSidebarElement = sidebarElement;
    this.requestUpdate();
  }
  #setVisibleView(view) {
    this.visibleView = view;
    this.requestUpdate();
  }
  wasShown() {
    super.wasShown();
    UI12.Context.Context.instance().setFlavor(_ProfilesPanel, this);
    this.requestUpdate();
  }
  willHide() {
    UI12.Context.Context.instance().setFlavor(_ProfilesPanel, null);
    super.willHide();
  }
};
var ProfileTypeSidebarSection = class {
  dataDisplayDelegate;
  #profileType;
  #onUpdate;
  profileTreeElements;
  profileGroups;
  #elementToGroup = /* @__PURE__ */ new WeakMap();
  #entries = [];
  constructor(dataDisplayDelegate, profileType, onUpdate) {
    this.dataDisplayDelegate = dataDisplayDelegate;
    this.#profileType = profileType;
    this.#onUpdate = onUpdate;
    this.profileTreeElements = [];
    this.profileGroups = /* @__PURE__ */ new Map();
  }
  toSidebarSection() {
    return {
      typeId: this.#profileType.id,
      title: this.#profileType.treeItemTitle,
      entries: [...this.#entries]
    };
  }
  addProfileHeader(profile) {
    const profileType = profile.profileType();
    const profileTreeElement = createSidebarTreeElement(profile, this.dataDisplayDelegate, this.#onUpdate);
    this.profileTreeElements.push(profileTreeElement);
    if (!profile.fromFile() && profileType.profileBeingRecorded() !== profile) {
      const profileTitle = profile.title;
      let group = this.profileGroups.get(profileTitle);
      if (!group) {
        const elements = [];
        group = {
          profileSidebarTreeElements: elements,
          sidebarGroup: {
            title: profileTitle,
            elements
          }
        };
        this.profileGroups.set(profileTitle, group);
      }
      group.profileSidebarTreeElements.push(profileTreeElement);
      this.#elementToGroup.set(profileTreeElement, { key: profileTitle, group });
      const groupSize = group.profileSidebarTreeElements.length;
      if (groupSize === 2) {
        const firstProfileTreeElement = group.profileSidebarTreeElements[0];
        const index = this.#entries.indexOf(firstProfileTreeElement);
        if (index !== -1) {
          this.#entries.splice(index, 1, group.sidebarGroup);
        } else {
          this.#entries.push(group.sidebarGroup);
        }
        firstProfileTreeElement.setSmall(true);
        firstProfileTreeElement.setMainTitle(i18nString11(UIStrings12.runD, { PH1: 1 }));
      }
      if (groupSize >= 2) {
        profileTreeElement.setSmall(true);
        profileTreeElement.setMainTitle(i18nString11(UIStrings12.runD, { PH1: groupSize }));
        group.sidebarGroup.elements = [...group.profileSidebarTreeElements];
        return;
      }
    }
    this.#entries.push(profileTreeElement);
  }
  removeProfileHeader(profile) {
    const index = this.sidebarElementIndex(profile);
    if (index === -1) {
      return { sectionIsEmpty: false, nextProfile: null };
    }
    const profileTreeElement = this.profileTreeElements[index];
    this.profileTreeElements.splice(index, 1);
    let nextProfile = null;
    const groupInfo = this.#elementToGroup.get(profileTreeElement);
    this.#elementToGroup.delete(profileTreeElement);
    if (groupInfo) {
      const { key, group } = groupInfo;
      const groupElements = group.profileSidebarTreeElements;
      const groupIndex = groupElements.indexOf(profileTreeElement);
      if (groupIndex !== -1) {
        groupElements.splice(groupIndex, 1);
      }
      group.sidebarGroup.elements = [...groupElements];
      if (groupElements.length === 1) {
        const pos = this.#entries.indexOf(group.sidebarGroup);
        if (pos !== -1) {
          this.#entries.splice(pos, 1, groupElements[0]);
        }
        groupElements[0].setSmall(false);
        groupElements[0].setMainTitle(groupElements[0].profile.title);
        nextProfile = groupElements[0].profile;
      } else if (groupElements.length === 0) {
        const entryIndex = this.#entries.indexOf(profileTreeElement);
        if (entryIndex !== -1) {
          this.#entries.splice(entryIndex, 1);
        }
        this.profileGroups.delete(key);
      } else if (groupIndex !== -1) {
        nextProfile = groupElements[Math.min(groupIndex, groupElements.length - 1)].profile;
      }
    } else {
      const entryIndex = this.#entries.indexOf(profileTreeElement);
      if (entryIndex !== -1) {
        this.#entries.splice(entryIndex, 1);
      }
    }
    if (!nextProfile && this.profileTreeElements.length > 0) {
      nextProfile = this.profileTreeElements[Math.min(index, this.profileTreeElements.length - 1)].profile;
    }
    profileTreeElement.dispose();
    return { sectionIsEmpty: this.#entries.length === 0, nextProfile };
  }
  sidebarElementForProfile(profile) {
    const index = this.sidebarElementIndex(profile);
    return index === -1 ? null : this.profileTreeElements[index];
  }
  sidebarElementIndex(profile) {
    const elements = this.profileTreeElements;
    for (let i = 0; i < elements.length; i++) {
      if (elements[i].profile === profile) {
        return i;
      }
    }
    return -1;
  }
};
var ActionDelegate = class {
  handleAction(context, actionId) {
    switch (actionId) {
      case "profiler.clear-all": {
        const profilesPanel = context.flavor(ProfilesPanel);
        if (profilesPanel !== null) {
          profilesPanel.reset();
          return true;
        }
        return false;
      }
      case "profiler.load-from-file": {
        const profilesPanel = context.flavor(ProfilesPanel);
        if (profilesPanel !== null) {
          profilesPanel.showLoadFromFileDialog();
          return true;
        }
        return false;
      }
      case "profiler.save-to-file": {
        const profile = context.flavor(ProfileHeader);
        if (profile?.canSaveToFile()) {
          profile.saveToFile();
          return true;
        }
        return false;
      }
      case "profiler.delete-profile": {
        const profile = context.flavor(ProfileHeader);
        if (profile !== null) {
          profile.profileType().removeProfile(profile);
          return true;
        }
        return false;
      }
    }
    return false;
  }
};

// ../../front_end/panels/profiler/HeapProfilerPanel.ts
var UIStrings13 = {
  /**
   * @description Context menu item to reveal the selected object in the summary perspective.
   */
  revealInSummaryView: "Reveal in summary view"
};
var str_12 = i18n25.i18n.registerUIStrings("panels/profiler/HeapProfilerPanel.ts", UIStrings13);
var i18nString12 = i18n25.i18n.getLocalizedString.bind(void 0, str_12);
var heapProfilerPanelInstance = null;
var HeapProfilerPanel = class _HeapProfilerPanel extends ProfilesPanel {
  constructor() {
    super("heap-profiler", "profiler.heap-toggle-recording");
  }
  static instance(opts = { forceNew: null }) {
    const { forceNew } = opts;
    if (!heapProfilerPanelInstance || forceNew) {
      heapProfilerPanelInstance = new _HeapProfilerPanel();
    }
    return heapProfilerPanelInstance;
  }
  static removeInstance() {
    heapProfilerPanelInstance = null;
  }
  appendApplicableItems(_event, contextMenu, object) {
    if (this.isHidden()) {
      return;
    }
    if (!object.objectId) {
      return;
    }
    const objectId = object.objectId;
    const heapProfiles = ProfilesPanel.registry.heapSnapshotProfileType.getProfiles();
    if (!heapProfiles.length) {
      return;
    }
    const heapProfilerModel = object.runtimeModel().heapProfilerModel();
    if (!heapProfilerModel) {
      return;
    }
    function revealInView(viewName) {
      void heapProfilerModel.snapshotObjectIdForObjectId(objectId).then((result) => {
        if (this.isShowing() && result) {
          this.showObject(result, viewName);
        }
      });
    }
    contextMenu.revealSection().appendItem(
      i18nString12(UIStrings13.revealInSummaryView),
      revealInView.bind(this, "Summary"),
      { jslogContext: "reveal-in-summary" }
    );
  }
  handleAction(_context, _actionId) {
    const panel = UI13.Context.Context.instance().flavor(_HeapProfilerPanel);
    console.assert(Boolean(panel) && panel instanceof _HeapProfilerPanel);
    if (panel) {
      panel.toggleRecord();
    }
    return true;
  }
  wasShown() {
    super.wasShown();
    UI13.Context.Context.instance().setFlavor(_HeapProfilerPanel, this);
    UI13.UIUserMetrics.UIUserMetrics.instance().panelLoaded("heap-profiler", "DevTools.Launch.HeapProfiler");
  }
  willHide() {
    UI13.Context.Context.instance().setFlavor(_HeapProfilerPanel, null);
    super.willHide();
  }
  showObject(snapshotObjectId, perspectiveName) {
    const heapProfiles = ProfilesPanel.registry.heapSnapshotProfileType.getProfiles();
    for (let i = 0; i < heapProfiles.length; i++) {
      const profile = heapProfiles[i];
      if (profile.maxJSObjectId >= parseInt(snapshotObjectId, 10)) {
        this.showProfile(profile);
        const view = this.viewForProfile(profile);
        void view.selectLiveObject(perspectiveName, snapshotObjectId);
        break;
      }
    }
  }
};

// ../../front_end/panels/profiler/ProfileTypeRegistry.ts
var ProfileTypeRegistry_exports = {};
export {
  BottomUpProfileDataGrid_exports as BottomUpProfileDataGrid,
  HeapDetachedElementsView_exports as HeapDetachedElementsView,
  HeapProfileView_exports as HeapProfileView,
  HeapProfilerPanel_exports as HeapProfilerPanel,
  HeapSnapshotDataGrids_exports as HeapSnapshotDataGrids,
  HeapSnapshotGridNodes_exports as HeapSnapshotGridNodes,
  HeapSnapshotView_exports as HeapSnapshotView,
  HeapTimelineOverview_exports as HeapTimelineOverview,
  IsolateSelector_exports as IsolateSelector,
  ProfileDataGrid_exports as ProfileDataGrid,
  ProfileFlameChartDataProvider_exports as ProfileFlameChart,
  ProfileHeader_exports as ProfileHeader,
  ProfileLauncherView_exports as ProfileLauncherView,
  ProfileSidebarTreeElement_exports as ProfileSidebarTreeElement,
  ProfileTypeRegistry_exports as ProfileTypeRegistry,
  ProfilesPanel_exports as ProfilesPanel,
  ShowMoreDataGridNode_exports as ShowMoreDataGridNode,
  TopDownProfileDataGrid_exports as TopDownProfileDataGrid,
  WritableProfileHeader_exports as WritableProfileHeader
};
//# sourceMappingURL=profiler.js.map
