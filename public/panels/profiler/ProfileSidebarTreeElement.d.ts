import type * as Common from '../../core/common/common.js';
import * as UI from '../../ui/legacy/legacy.js';
import { type DataDisplayDelegate, type ProfileHeader, type StatusUpdate } from './ProfileHeader.js';
export declare class ProfileSidebarTreeElement {
    #private;
    readonly className: string;
    readonly dataDisplayDelegate: DataDisplayDelegate;
    profile: ProfileHeader;
    isEditing: boolean;
    small: boolean;
    wait: boolean;
    mainTitle: string;
    subtitle: string;
    hasStatusSubtitle: boolean;
    constructor(dataDisplayDelegate: DataDisplayDelegate, profile: ProfileHeader, className: string, onStateChange?: () => void);
    get profileOptionsTitle(): Common.UIString.LocalizedString;
    updateStatus(event: Common.EventTarget.EventTargetEvent<StatusUpdate>): void;
    ondblclick(): boolean;
    commitEditing(newTitle: string): void;
    cancelEditing(): void;
    dispose(): void;
    onselect(): boolean;
    ondelete(): boolean;
    handleContextMenuEvent(event: Event): void;
    populateContextMenu(contextMenu: UI.ContextMenu.ContextMenu): void;
    setSmall(small: boolean): void;
    setMainTitle(title: string): void;
}
