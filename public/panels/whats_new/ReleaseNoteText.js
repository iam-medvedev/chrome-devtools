// Copyright 2024 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as MarkdownView from '../../ui/components/markdown_view/markdown_view.js';
let registeredLinks = false;
export var VideoType;
(function (VideoType) {
    VideoType["WHATS_NEW"] = "WhatsNew";
    VideoType["DEVTOOLS_TIPS"] = "DevtoolsTips";
    VideoType["OTHER"] = "Other";
})(VideoType || (VideoType = {}));
export function setReleaseNoteForTest(testReleaseNote) {
    releaseNote = testReleaseNote;
}
export function getReleaseNote() {
    if (!registeredLinks) {
        for (const { key, link } of releaseNote.markdownLinks) {
            MarkdownView.MarkdownLinksMap.markdownLinks.set(key, link);
        }
        registeredLinks = true;
    }
    return releaseNote;
}
let releaseNote = {
    version: 160,
    header: 'New in DevTools (January 2027)',
    markdownLinks: [
        {
            key: 'agent-context-comments',
            link: 'https://developer.chrome.com/blog/new-in-devtools-january-2027/#agent-context-comments',
        },
        {
            key: 'ai',
            link: 'https://developer.chrome.com/blog/new-in-devtools-january-2027/#ai',
        },
        {
            key: 'elements',
            link: 'https://developer.chrome.com/blog/new-in-devtools-january-2027/#elements',
        },
    ],
    videoLinks: [],
    link: 'https://developer.chrome.com/blog/new-in-devtools-january-2027/',
};
//# sourceMappingURL=ReleaseNoteText.js.map