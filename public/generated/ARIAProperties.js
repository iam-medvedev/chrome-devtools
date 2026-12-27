export const config = {
    "attributes": [
        {
            "isGlobal": true,
            "name": "aria-actions",
            "preventedOnRoles": [
                "caption",
                "code",
                "definition",
                "deletion",
                "emphasis",
                "generic",
                "insertion",
                "mark",
                "paragraph",
                "strong",
                "subscript",
                "suggestion",
                "superscript",
                "term",
                "time"
            ],
            "type": "IDREF_list"
        },
        {
            "name": "aria-activedescendant",
            "supportedOnRoles": [
                "application",
                "combobox",
                "composite",
                "grid",
                "group",
                "listbox",
                "menu",
                "menubar",
                "radiogroup",
                "row",
                "searchbox",
                "select",
                "spinbutton",
                "tablist",
                "textbox",
                "toolbar",
                "tree",
                "treegrid"
            ],
            "type": "IDREF"
        },
        {
            "default": "false",
            "isGlobal": true,
            "name": "aria-atomic",
            "type": "boolean"
        },
        {
            "default": "none",
            "enum": [
                "inline",
                "list",
                "both",
                "none"
            ],
            "name": "aria-autocomplete",
            "supportedOnRoles": [
                "combobox",
                "searchbox",
                "textbox"
            ],
            "type": "token"
        },
        {
            "isGlobal": true,
            "name": "aria-braillelabel",
            "preventedOnRoles": [
                "caption",
                "code",
                "definition",
                "deletion",
                "emphasis",
                "generic",
                "insertion",
                "mark",
                "none",
                "paragraph",
                "strong",
                "subscript",
                "suggestion",
                "superscript",
                "term",
                "time"
            ],
            "type": "string"
        },
        {
            "isGlobal": true,
            "name": "aria-brailleroledescription",
            "preventedOnRoles": [
                "generic"
            ],
            "type": "string"
        },
        {
            "default": "false",
            "isGlobal": true,
            "name": "aria-busy",
            "type": "boolean"
        },
        {
            "default": "undefined",
            "enum": [
                "true",
                "false",
                "mixed",
                "undefined"
            ],
            "name": "aria-checked",
            "supportedOnRoles": [
                "checkbox",
                "menuitemcheckbox",
                "menuitemradio",
                "option",
                "radio",
                "switch",
                "treeitem"
            ],
            "type": "token"
        },
        {
            "name": "aria-colcount",
            "supportedOnRoles": [
                "grid",
                "table",
                "treegrid"
            ],
            "type": "integer"
        },
        {
            "name": "aria-colindex",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "gridcell",
                "row",
                "rowheader"
            ],
            "type": "integer"
        },
        {
            "name": "aria-colindextext",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "gridcell",
                "rowheader"
            ],
            "type": "string"
        },
        {
            "name": "aria-colspan",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "rowheader"
            ],
            "type": "integer"
        },
        {
            "isGlobal": true,
            "name": "aria-controls",
            "type": "IDREF_list"
        },
        {
            "default": "false",
            "enum": [
                "page",
                "step",
                "location",
                "date",
                "time",
                "true",
                "false"
            ],
            "isGlobal": true,
            "name": "aria-current",
            "type": "token"
        },
        {
            "isGlobal": true,
            "name": "aria-describedby",
            "type": "IDREF_list"
        },
        {
            "isGlobal": true,
            "name": "aria-description",
            "type": "string"
        },
        {
            "isGlobal": true,
            "name": "aria-details",
            "type": "IDREF"
        },
        {
            "default": "false",
            "name": "aria-disabled",
            "supportedOnRoles": [
                "application",
                "button",
                "checkbox",
                "columnheader",
                "combobox",
                "composite",
                "grid",
                "gridcell",
                "group",
                "input",
                "link",
                "listbox",
                "menu",
                "menubar",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio",
                "option",
                "radio",
                "radiogroup",
                "row",
                "rowheader",
                "scrollbar",
                "searchbox",
                "select",
                "separator",
                "slider",
                "spinbutton",
                "switch",
                "tab",
                "tablist",
                "textbox",
                "toolbar",
                "tree",
                "treegrid",
                "treeitem"
            ],
            "type": "boolean"
        },
        {
            "name": "aria-errormessage",
            "supportedOnRoles": [
                "application",
                "checkbox",
                "columnheader",
                "combobox",
                "gridcell",
                "listbox",
                "radiogroup",
                "rowheader",
                "searchbox",
                "slider",
                "spinbutton",
                "switch",
                "textbox",
                "tree",
                "treegrid"
            ],
            "type": "IDREF"
        },
        {
            "default": "undefined",
            "enum": [
                "true",
                "false",
                "undefined"
            ],
            "name": "aria-expanded",
            "supportedOnRoles": [
                "application",
                "button",
                "checkbox",
                "columnheader",
                "combobox",
                "gridcell",
                "link",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio",
                "row",
                "rowheader",
                "switch",
                "tab",
                "treeitem"
            ],
            "type": "token"
        },
        {
            "isGlobal": true,
            "name": "aria-flowto",
            "type": "IDREF_list"
        },
        {
            "default": "false",
            "enum": [
                "false",
                "true",
                "menu",
                "listbox",
                "tree",
                "grid",
                "dialog"
            ],
            "name": "aria-haspopup",
            "supportedOnRoles": [
                "application",
                "button",
                "columnheader",
                "combobox",
                "gridcell",
                "link",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio",
                "rowheader",
                "searchbox",
                "slider",
                "tab",
                "textbox",
                "treeitem"
            ],
            "type": "token"
        },
        {
            "default": "undefined",
            "enum": [
                "true",
                "false",
                "undefined"
            ],
            "isGlobal": true,
            "name": "aria-hidden",
            "type": "token"
        },
        {
            "default": "false",
            "enum": [
                "grammar",
                "false",
                "spelling",
                "true"
            ],
            "name": "aria-invalid",
            "supportedOnRoles": [
                "application",
                "checkbox",
                "columnheader",
                "combobox",
                "gridcell",
                "listbox",
                "radiogroup",
                "rowheader",
                "searchbox",
                "slider",
                "spinbutton",
                "switch",
                "textbox",
                "tree",
                "treegrid"
            ],
            "type": "token"
        },
        {
            "isGlobal": true,
            "name": "aria-keyshortcuts",
            "type": "string"
        },
        {
            "isGlobal": true,
            "name": "aria-label",
            "preventedOnRoles": [
                "caption",
                "code",
                "definition",
                "deletion",
                "emphasis",
                "generic",
                "insertion",
                "mark",
                "none",
                "paragraph",
                "strong",
                "subscript",
                "suggestion",
                "superscript",
                "term",
                "time"
            ],
            "type": "string"
        },
        {
            "isGlobal": true,
            "name": "aria-labelledby",
            "preventedOnRoles": [
                "caption",
                "code",
                "definition",
                "deletion",
                "emphasis",
                "generic",
                "insertion",
                "mark",
                "none",
                "paragraph",
                "strong",
                "subscript",
                "suggestion",
                "superscript",
                "term",
                "time"
            ],
            "type": "IDREF_list"
        },
        {
            "isGlobal": true,
            "name": "aria-labeledby",
            "preventedOnRoles": [
                "caption",
                "code",
                "definition",
                "deletion",
                "emphasis",
                "generic",
                "insertion",
                "mark",
                "none",
                "paragraph",
                "strong",
                "subscript",
                "suggestion",
                "superscript",
                "term",
                "time"
            ],
            "type": "IDREF_list"
        },
        {
            "name": "aria-level",
            "supportedOnRoles": [
                "comment",
                "heading",
                "row",
                "treeitem"
            ],
            "type": "integer"
        },
        {
            "default": "undefined",
            "enum": [
                "off",
                "polite",
                "assertive",
                "undefined"
            ],
            "isGlobal": true,
            "name": "aria-live",
            "type": "token"
        },
        {
            "default": "false",
            "name": "aria-modal",
            "supportedOnRoles": [
                "alertdialog",
                "dialog"
            ],
            "type": "boolean"
        },
        {
            "default": "false",
            "name": "aria-multiline",
            "supportedOnRoles": [
                "searchbox",
                "textbox"
            ],
            "type": "boolean"
        },
        {
            "default": "false",
            "name": "aria-multiselectable",
            "supportedOnRoles": [
                "grid",
                "listbox",
                "tablist",
                "tree",
                "treegrid"
            ],
            "type": "boolean"
        },
        {
            "default": "undefined",
            "enum": [
                "horizontal",
                "undefined",
                "vertical"
            ],
            "name": "aria-orientation",
            "supportedOnRoles": [
                "listbox",
                "menu",
                "menubar",
                "radiogroup",
                "scrollbar",
                "select",
                "separator",
                "slider",
                "tablist",
                "toolbar",
                "tree",
                "treegrid"
            ],
            "type": "token"
        },
        {
            "isGlobal": true,
            "name": "aria-owns",
            "type": "IDREF_list"
        },
        {
            "name": "aria-placeholder",
            "supportedOnRoles": [
                "searchbox",
                "textbox"
            ],
            "type": "string"
        },
        {
            "name": "aria-posinset",
            "supportedOnRoles": [
                "article",
                "comment",
                "listitem",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio",
                "option",
                "radio",
                "row",
                "tab",
                "treeitem"
            ],
            "type": "integer"
        },
        {
            "default": "undefined",
            "enum": [
                "true",
                "false",
                "mixed",
                "undefined"
            ],
            "name": "aria-pressed",
            "supportedOnRoles": [
                "button"
            ],
            "type": "token"
        },
        {
            "default": "false",
            "name": "aria-readonly",
            "supportedOnRoles": [
                "checkbox",
                "columnheader",
                "combobox",
                "grid",
                "gridcell",
                "listbox",
                "radiogroup",
                "rowheader",
                "searchbox",
                "slider",
                "spinbutton",
                "switch",
                "textbox",
                "treegrid"
            ],
            "type": "boolean"
        },
        {
            "default": "additions text",
            "enum": [
                "additions",
                "removals",
                "text",
                "all"
            ],
            "isGlobal": true,
            "name": "aria-relevant",
            "type": "token_list"
        },
        {
            "default": "false",
            "name": "aria-required",
            "supportedOnRoles": [
                "checkbox",
                "columnheader",
                "combobox",
                "gridcell",
                "listbox",
                "radiogroup",
                "rowheader",
                "searchbox",
                "spinbutton",
                "switch",
                "textbox",
                "tree",
                "treegrid"
            ],
            "type": "boolean"
        },
        {
            "isGlobal": true,
            "name": "aria-roledescription",
            "preventedOnRoles": [
                "generic"
            ],
            "type": "string"
        },
        {
            "name": "aria-rowcount",
            "supportedOnRoles": [
                "grid",
                "table",
                "treegrid"
            ],
            "type": "integer"
        },
        {
            "name": "aria-rowindex",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "gridcell",
                "row",
                "rowheader"
            ],
            "type": "integer"
        },
        {
            "name": "aria-rowindextext",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "gridcell",
                "row",
                "rowheader"
            ],
            "type": "string"
        },
        {
            "name": "aria-rowspan",
            "supportedOnRoles": [
                "cell",
                "columnheader",
                "rowheader"
            ],
            "type": "integer"
        },
        {
            "default": "undefined",
            "enum": [
                "true",
                "false",
                "undefined"
            ],
            "name": "aria-selected",
            "supportedOnRoles": [
                "columnheader",
                "gridcell",
                "option",
                "row",
                "rowheader",
                "tab",
                "treeitem"
            ],
            "type": "token"
        },
        {
            "name": "aria-setsize",
            "supportedOnRoles": [
                "article",
                "comment",
                "listitem",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio",
                "option",
                "radio",
                "row",
                "tab",
                "treeitem"
            ],
            "type": "integer"
        },
        {
            "default": "none",
            "enum": [
                "ascending",
                "descending",
                "none",
                "other"
            ],
            "name": "aria-sort",
            "supportedOnRoles": [
                "columnheader",
                "rowheader"
            ],
            "type": "token"
        },
        {
            "name": "aria-valuemax",
            "supportedOnRoles": [
                "meter",
                "progressbar",
                "scrollbar",
                "separator",
                "slider",
                "spinbutton"
            ],
            "type": "decimal"
        },
        {
            "name": "aria-valuemin",
            "supportedOnRoles": [
                "meter",
                "progressbar",
                "scrollbar",
                "separator",
                "slider",
                "spinbutton"
            ],
            "type": "decimal"
        },
        {
            "name": "aria-valuenow",
            "supportedOnRoles": [
                "meter",
                "progressbar",
                "scrollbar",
                "separator",
                "slider",
                "spinbutton"
            ],
            "type": "decimal"
        },
        {
            "name": "aria-valuetext",
            "supportedOnRoles": [
                "meter",
                "progressbar",
                "scrollbar",
                "separator",
                "slider",
                "spinbutton"
            ],
            "type": "string"
        }
    ],
    "metadata": {
        "attrsNullNamespace": true,
        "export": "CORE_EXPORT",
        "namespace": "HTML",
        "namespacePrefix": "xhtml",
        "namespaceURI": "http://www.w3.org/1999/xhtml"
    },
    "roles": [
        {
            "implicitValues": {
                "aria-atomic": "true",
                "aria-live": "assertive"
            },
            "name": "alert",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kAlertDialog"
            ],
            "name": "alertdialog",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "application",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "article",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kBanner",
                "kHeader"
            ],
            "name": "banner",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "blockquote",
            "nameFrom": [
                "author"
            ]
        },
        {
            "childrenPresentational": true,
            "internalRoles": [
                "kButton",
                "kToggleButton",
                "kPopUpButton"
            ],
            "name": "button",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "caption",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "cell",
            "nameFrom": [
                "contents",
                "author"
            ],
            "scope": "row"
        },
        {
            "implicitValues": {
                "aria-checked": false
            },
            "internalRoles": [
                "kCheckBox"
            ],
            "name": "checkbox",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-checked"
            ]
        },
        {
            "name": "code",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "internalRoles": [
                "kColumnHeader"
            ],
            "name": "columnheader",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "row"
            ]
        },
        {
            "implicitValues": {
                "aria-expanded": "false",
                "aria-haspopup": "listbox"
            },
            "internalRoles": [
                "kComboBoxGrouping",
                "kComboBoxMenuButton",
                "kComboBoxSelect",
                "kTextFieldWithComboBox"
            ],
            "mustContain": [
                "textbox"
            ],
            "name": "combobox",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-controls",
                "aria-expanded"
            ]
        },
        {
            "name": "comment",
            "nameFrom": [
                "author"
            ]
        },
        {
            "abstract": true,
            "name": "command",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "complementary",
            "nameFrom": [
                "author"
            ]
        },
        {
            "abstract": true,
            "name": "composite",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kContentInfo",
                "kFooter"
            ],
            "name": "contentinfo",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "definition",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "internalRoles": [
                "kContentDeletion"
            ],
            "name": "deletion",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "dialog",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "deprecated": true,
            "internalRoles": [
                "kList"
            ],
            "name": "directory",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "document",
            "nameFrom": [
                "author"
            ],
            "nameRequired": false
        },
        {
            "name": "emphasis",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "mustContain": [
                "article"
            ],
            "name": "feed",
            "nameFrom": [
                "author"
            ],
            "nameRequired": false
        },
        {
            "name": "figure",
            "nameFrom": [
                "author"
            ],
            "nameRequired": false
        },
        {
            "name": "form",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kGenericContainer",
                "kSectionWithoutName"
            ],
            "name": "generic",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "mustContain": [
                "row"
            ],
            "name": "grid",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kGridCell"
            ],
            "name": "gridcell",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "row"
            ]
        },
        {
            "internalRoles": [
                "kGroup",
                "kDetails"
            ],
            "name": "group",
            "nameFrom": [
                "author"
            ]
        },
        {
            "implicitValues": {
                "aria-level": "2"
            },
            "name": "heading",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kImage"
            ],
            "name": "image",
            "nameFrom": [
                "author"
            ]
        },
        {
            "childrenPresentational": true,
            "deprecated": true,
            "internalRoles": [
                "kImage"
            ],
            "name": "img",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kContentInsertion"
            ],
            "name": "insertion",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "abstract": true,
            "name": "input",
            "nameFrom": [
                "author"
            ]
        },
        {
            "abstract": true,
            "name": "landmark",
            "nameFrom": [
                "author"
            ],
            "nameRequired": false
        },
        {
            "name": "link",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true
        },
        {
            "implicitValues": {
                "aria-orientation": "vertical"
            },
            "internalRoles": [
                "kList"
            ],
            "mustContain": [
                "listitem"
            ],
            "name": "list",
            "nameFrom": [
                "author"
            ]
        },
        {
            "implicitValues": {
                "aria-orientation": "vertical"
            },
            "internalRoles": [
                "kListBox"
            ],
            "mustContain": [
                "option"
            ],
            "name": "listbox",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kListItem"
            ],
            "name": "listitem",
            "nameFrom": [
                "author"
            ],
            "scope": [
                "group",
                "list"
            ]
        },
        {
            "implicitValues": {
                "aria-live": "polite"
            },
            "name": "log",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "main",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "mark",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "marquee",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "childrenPresentational": true,
            "name": "math",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "implicitValues": {
                "aria-orientation": "vertical"
            },
            "mustContain": [
                "group",
                "menuitemradio",
                "menuitem",
                "menuitemcheckbox",
                "menuitemradio"
            ],
            "name": "menu",
            "nameFrom": [
                "author"
            ]
        },
        {
            "implicitValues": {
                "aria-orientation": "horizontal"
            },
            "internalRoles": [
                "kMenuBar"
            ],
            "mustContain": [
                "menuitem",
                "menuitemradio",
                "menuitemcheckbox"
            ],
            "name": "menubar",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kMenuItem"
            ],
            "name": "menuitem",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "group",
                "menu",
                "menubar"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-checked": false
            },
            "internalRoles": [
                "kMenuItemCheckBox"
            ],
            "name": "menuitemcheckbox",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "menu",
                "menubar"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-checked": false
            },
            "internalRoles": [
                "kMenuItemRadio"
            ],
            "name": "menuitemradio",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "menu",
                "menubar",
                "group"
            ]
        },
        {
            "implicitValues": {
                "aria-valuemax": "100",
                "aria-valuemin": "0"
            },
            "name": "meter",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "navigation",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kNone"
            ],
            "name": "none",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "note",
            "nameFrom": [
                "author"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-selected": "false"
            },
            "internalRoles": [
                "kListBoxOption",
                "kMenuListOption"
            ],
            "name": "option",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-selected"
            ],
            "scope": [
                "listbox"
            ]
        },
        {
            "name": "paragraph",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "deprecated": true,
            "internalRoles": [
                "kNone"
            ],
            "name": "presentation"
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-valuemax": "100",
                "aria-valuemin": "0"
            },
            "internalRoles": [
                "kProgressIndicator"
            ],
            "name": "progressbar",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-checked": "false"
            },
            "internalRoles": [
                "kRadioButton"
            ],
            "name": "radio",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-checked"
            ]
        },
        {
            "internalRoles": [
                "kRadioGroup"
            ],
            "mustContain": [
                "radio"
            ],
            "name": "radiogroup",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "abstract": true,
            "name": "range",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "region",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "abstract": true,
            "name": "roletype"
        },
        {
            "mustContain": [
                "cell",
                "columnheader",
                "gridcell",
                "rowheader"
            ],
            "name": "row",
            "nameFrom": [
                "contents",
                "author"
            ],
            "scope": [
                "grid",
                "rowgroup",
                "table",
                "treegrid"
            ]
        },
        {
            "internalRoles": [
                "kRowGroup"
            ],
            "mustContain": [
                "row"
            ],
            "name": "rowgroup",
            "nameFrom": [
                "author"
            ],
            "scope": [
                "grid",
                "table",
                "treegrid"
            ]
        },
        {
            "internalRoles": [
                "kRowHeader"
            ],
            "name": "rowheader",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "row"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-orientation": "vertical",
                "aria-valuemax": "100",
                "aria-valuemin": "0"
            },
            "internalRoles": [
                "kScrollBar"
            ],
            "name": "scrollbar",
            "nameFrom": [
                "author"
            ],
            "nameRequired": false,
            "requiredAttributes": [
                "aria-controls",
                "aria-orientation",
                "aria-valuemax",
                "aria-valuemin",
                "aria-valuenow"
            ]
        },
        {
            "name": "search",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kSearchBox"
            ],
            "name": "searchbox",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "abstract": true,
            "name": "section"
        },
        {
            "abstract": true,
            "name": "sectionhead",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "abstract": true,
            "name": "select",
            "nameFrom": [
                "author"
            ]
        },
        {
            "implicitValues": {
                "aria-orientation": "horizontal",
                "aria-valuemax": "100",
                "aria-valuemin": "0"
            },
            "internalRoles": [
                "kSplitter"
            ],
            "name": "separator",
            "nameFrom": [
                "author"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-orientation": "horizontal",
                "aria-valuemax": "100",
                "aria-valuemin": "0"
            },
            "name": "slider",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-valuemax",
                "aria-valuemin",
                "aria-valuenow"
            ]
        },
        {
            "internalRoles": [
                "kSpinButton"
            ],
            "name": "spinbutton",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-valuemax",
                "aria-valuemin",
                "aria-valuenow"
            ]
        },
        {
            "implicitValues": {
                "aria-atomic": "true",
                "aria-live": "polite"
            },
            "name": "status",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "strong",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "abstract": true,
            "name": "structure"
        },
        {
            "name": "subscript",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "suggestion",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "superscript",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-checked": "false"
            },
            "name": "switch",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "requiredAttributes": [
                "aria-checked"
            ]
        },
        {
            "childrenPresentational": true,
            "implicitValues": {
                "aria-selected": "false"
            },
            "name": "tab",
            "nameFrom": [
                "contents",
                "author"
            ],
            "scope": [
                "tablist"
            ]
        },
        {
            "mustContain": [
                "row"
            ],
            "name": "table",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "implicitValues": {
                "aria-orientation": "horizontal"
            },
            "internalRoles": [
                "kTabList"
            ],
            "mustContain": [
                "tab"
            ],
            "name": "tablist",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kTabPanel"
            ],
            "name": "tabpanel",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "term",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "name": "time",
            "nameFrom": [
                "prohibited"
            ]
        },
        {
            "internalRoles": [
                "kTextField"
            ],
            "name": "textbox",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "name": "timer",
            "nameFrom": [
                "author"
            ]
        },
        {
            "implicitValues": {
                "aria-orientation": "horizontal"
            },
            "name": "toolbar",
            "nameFrom": [
                "author"
            ]
        },
        {
            "name": "tooltip",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true
        },
        {
            "implicitValues": {
                "aria-orientation": "vertical"
            },
            "mustContain": [
                "group",
                "treeitem"
            ],
            "name": "tree",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kTreeGrid"
            ],
            "mustContain": [
                "row"
            ],
            "name": "treegrid",
            "nameFrom": [
                "author"
            ],
            "nameRequired": true
        },
        {
            "internalRoles": [
                "kTreeItem"
            ],
            "name": "treeitem",
            "nameFrom": [
                "contents",
                "author"
            ],
            "nameRequired": true,
            "scope": [
                "group",
                "tree"
            ]
        },
        {
            "abstract": true,
            "name": "widget"
        },
        {
            "abstract": true,
            "name": "window",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kSectionFooter"
            ],
            "name": "sectionfooter",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kSectionHeader"
            ],
            "name": "sectionheader",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocAbstract"
            ],
            "name": "doc-abstract",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocAcknowledgments"
            ],
            "name": "doc-acknowledgments",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocAfterword"
            ],
            "name": "doc-afterword",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocAppendix"
            ],
            "name": "doc-appendix",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocBackLink"
            ],
            "name": "doc-backlink",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocBiblioEntry"
            ],
            "name": "doc-biblioentry",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocBibliography"
            ],
            "name": "doc-bibliography",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocBiblioRef"
            ],
            "name": "doc-biblioref",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocChapter"
            ],
            "name": "doc-chapter",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocColophon"
            ],
            "name": "doc-colophon",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocConclusion"
            ],
            "name": "doc-conclusion",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocCover"
            ],
            "name": "doc-cover",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocCredit"
            ],
            "name": "doc-credit",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocCredits"
            ],
            "name": "doc-credits",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocDedication"
            ],
            "name": "doc-dedication",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocEndnote"
            ],
            "name": "doc-endnote",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocEndnotes"
            ],
            "name": "doc-endnotes",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocEpigraph"
            ],
            "name": "doc-epigraph",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocEpilogue"
            ],
            "name": "doc-epilogue",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocErrata"
            ],
            "name": "doc-errata",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocExample"
            ],
            "name": "doc-example",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocFootnote"
            ],
            "name": "doc-footnote",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocForeword"
            ],
            "name": "doc-foreword",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocGlossary"
            ],
            "name": "doc-glossary",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocGlossRef"
            ],
            "name": "doc-glossref",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocIndex"
            ],
            "name": "doc-index",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocIntroduction"
            ],
            "name": "doc-introduction",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocNoteRef"
            ],
            "name": "doc-noteref",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocNotice"
            ],
            "name": "doc-notice",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPageBreak"
            ],
            "name": "doc-pagebreak",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPageFooter"
            ],
            "name": "doc-pagefooter",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPageHeader"
            ],
            "name": "doc-pageheader",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPageList"
            ],
            "name": "doc-pagelist",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPart"
            ],
            "name": "doc-part",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPreface"
            ],
            "name": "doc-preface",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPrologue"
            ],
            "name": "doc-prologue",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocPullquote"
            ],
            "name": "doc-pullquote",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocQna"
            ],
            "name": "doc-qna",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocSubtitle"
            ],
            "name": "doc-subtitle",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocTip"
            ],
            "name": "doc-tip",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kDocToc"
            ],
            "name": "doc-toc",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kGraphicsDocument"
            ],
            "name": "graphics-document",
            "nameFrom": [
                "author"
            ]
        },
        {
            "internalRoles": [
                "kGraphicsObject"
            ],
            "name": "graphics-object",
            "nameFrom": [
                "contents",
                "author"
            ]
        },
        {
            "internalRoles": [
                "kGraphicsSymbol"
            ],
            "name": "graphics-symbol",
            "nameFrom": [
                "author"
            ]
        }
    ]
};
//# sourceMappingURL=ARIAProperties.js.map