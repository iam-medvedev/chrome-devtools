import '../../ui/legacy/legacy.js';
import '../../ui/kit/kit.js';
import * as Common from '../../core/common/common.js';
import * as Buttons from '../../ui/components/buttons/buttons.js';
import * as UI from '../../ui/legacy/legacy.js';
import { type LitTemplate } from '../../ui/lit/lit.js';
import { type DataDisplayDelegate, ProfileHeader, type ProfileType } from './ProfileHeader.js';
import { ProfileLauncherView } from './ProfileLauncherView.js';
import { ProfileSidebarTreeElement } from './ProfileSidebarTreeElement.js';
import type { ProfileTypeRegistry } from './ProfileTypeRegistry.js';
export interface RecordButtonState {
    jslogContext: string;
    iconName: string;
    toggledIconName: string;
    toggleType: Buttons.Button.ToggleType;
    title: string;
    enabled: boolean;
    toggled: boolean;
}
export interface SidebarProfileGroup {
    title: string;
    elements: readonly ProfileSidebarTreeElement[];
}
export type SidebarSectionEntry = ProfileSidebarTreeElement | SidebarProfileGroup;
export interface SidebarSection {
    typeId: string;
    title: string;
    entries: readonly SidebarSectionEntry[];
}
export interface ViewInput {
    panelName: string;
    recordButton: RecordButtonState;
    onToggleRecord: () => void;
    launcherSelected: boolean;
    onSelectLauncher: () => void;
    sidebarSections: readonly SidebarSection[];
    selectedSidebarElement: ProfileSidebarTreeElement | null;
    profileViewToolbarItems: LitTemplate;
    profileViewToolbarHidden: boolean;
    visibleView: UI.Widget.Widget | null;
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
export declare class ProfilesPanel extends UI.Panel.Panel implements DataDisplayDelegate {
    #private;
    toggleRecordAction: UI.ActionRegistration.Action;
    profileGroups: Record<string, ProfileGroup>;
    launcherView: ProfileLauncherView;
    visibleView: UI.Widget.Widget | undefined;
    readonly profileToView: Array<{
        profile: ProfileHeader;
        view: UI.Widget.Widget;
    }>;
    typeIdToSidebarSection: Record<string, ProfileTypeSidebarSection>;
    selectedProfileType?: ProfileType;
    static get registry(): ProfileTypeRegistry;
    static resetRegistryForTest(): void;
    constructor(name: string, recordingActionId: string, view?: View);
    performUpdate(): void;
    get profileTypes(): ProfileType[];
    searchableView(): UI.SearchableView.SearchableView | null;
    findProfileTypeByExtension(fileName: string): ProfileType | null;
    loadFromFile(file: File): Promise<void>;
    toggleRecord(): boolean;
    onSuspendStateChanged(): void;
    updateToggleRecordAction(toggled: boolean): void;
    profileBeingRecordedRemoved(): void;
    onProfileTypeSelected(event: Common.EventTarget.EventTargetEvent<ProfileType>): void;
    updateProfileTypeSpecificUI(): void;
    reset(): void;
    showLauncherView(): void;
    registerProfileType(profileType: ProfileType): void;
    showLoadFromFileDialog(): void;
    addProfileHeader(profile: ProfileHeader): void;
    removeProfileHeader(profile: ProfileHeader): void;
    showProfile(profile: ProfileHeader | null): UI.Widget.Widget | null;
    showObject(_snapshotObjectId: string, _perspectiveName: string): void;
    linkifyObject(_nodeIndex: number): Promise<Element | null>;
    viewForProfile(profile: ProfileHeader): UI.Widget.Widget;
    indexOfViewForProfile(profile: ProfileHeader): number;
    closeVisibleView(): void;
    wasShown(): void;
    willHide(): void;
}
export declare class ProfileTypeSidebarSection {
    #private;
    dataDisplayDelegate: DataDisplayDelegate;
    readonly profileTreeElements: ProfileSidebarTreeElement[];
    profileGroups: Map<string, ProfileGroup>;
    constructor(dataDisplayDelegate: DataDisplayDelegate, profileType: ProfileType, onUpdate?: () => void);
    toSidebarSection(): SidebarSection;
    addProfileHeader(profile: ProfileHeader): void;
    removeProfileHeader(profile: ProfileHeader): {
        sectionIsEmpty: boolean;
        nextProfile: ProfileHeader | null;
    };
    sidebarElementForProfile(profile: ProfileHeader): ProfileSidebarTreeElement | null;
    sidebarElementIndex(profile: ProfileHeader): number;
}
export interface ProfileGroup {
    profileSidebarTreeElements: ProfileSidebarTreeElement[];
    sidebarGroup: SidebarProfileGroup;
}
export declare class ActionDelegate implements UI.ActionRegistration.ActionDelegate {
    handleAction(context: UI.Context.Context, actionId: string): boolean;
}
