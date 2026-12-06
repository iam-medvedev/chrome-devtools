// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as i18n from '../../core/i18n/i18n.js';
import * as UI from '../../ui/legacy/legacy.js';
const UIStrings = {
    /**
     * @description Tooltip for the 3-dots menu in the Memory panel profiles list.
     */
    profileOptions: 'Profile options',
};
const str_ = i18n.i18n.registerUIStrings('panels/profiler/ProfileSidebarTreeElement.ts', UIStrings);
const i18nString = i18n.i18n.getLocalizedString.bind(undefined, str_);
export class ProfileSidebarTreeElement {
    className;
    dataDisplayDelegate;
    profile;
    isEditing = false;
    small = false;
    wait = false;
    mainTitle;
    subtitle = '';
    hasStatusSubtitle = false;
    #onStateChange;
    constructor(dataDisplayDelegate, profile, className, onStateChange) {
        this.dataDisplayDelegate = dataDisplayDelegate;
        this.profile = profile;
        this.className = className;
        this.mainTitle = profile.title;
        this.#onStateChange = onStateChange;
        profile.addEventListener("UpdateStatus" /* ProfileHeaderEvents.UPDATE_STATUS */, this.updateStatus, this);
        profile.addEventListener("ProfileTitleChanged" /* ProfileHeaderEvents.PROFILE_TITLE_CHANGED */, this.#onProfileTitleChanged, this);
    }
    get profileOptionsTitle() {
        return i18nString(UIStrings.profileOptions);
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
        if (typeof statusUpdate.wait === 'boolean') {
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
        this.profile.removeEventListener("UpdateStatus" /* ProfileHeaderEvents.UPDATE_STATUS */, this.updateStatus, this);
        this.profile.removeEventListener("ProfileTitleChanged" /* ProfileHeaderEvents.PROFILE_TITLE_CHANGED */, this.#onProfileTitleChanged, this);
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
        const contextMenu = new UI.ContextMenu.ContextMenu(event);
        this.populateContextMenu(contextMenu);
        void contextMenu.show();
    }
    populateContextMenu(contextMenu) {
        contextMenu.appendItemsAtLocation('profilerMenu');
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
}
//# sourceMappingURL=ProfileSidebarTreeElement.js.map