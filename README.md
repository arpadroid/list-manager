# README - **_`@arpadroid/list-manager`_**

![version](https://img.shields.io/badge/version-1.1.3-lightblue)
![node version](https://img.shields.io/badge/node-%3E%3D22.22.0-lightyellow)
![npm version](https://img.shields.io/badge/npm-%3E%3D10.9.3-pink)

> **_Links:_** 🌐 [Repository](https://github.com/arpadroid/list-manager) | 📝 [Changelog](CHANGELOG.md) | 🐛 [Issues](https://github.com/arpadroid/list-manager/issues) | 📋 [Custom Elements](custom-elements.json) | 🤝 [Contributing](#contributing)

> Web components for building CMS-like list interfaces with search, sorting, views, filters, pagination, list items, and batch operations.

<details class="toc">
<summary><strong>📑 Table Of Contents</strong></summary>

- [Features](#-features)
- [Installation](#installation)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Module Format and Types](#-module-format-and-types)
- [Development](#-development)
- [Arpadroid Ecosystem](#-arpadroid-ecosystem)
- [Contributing](#-contributing)
- [License](#-license)

</details>

## ✨ Features

- 🔎 Search and sort controls
- 🗂️ Predefined and customized list views
- 🎛️ Configurable filters and batch operations
- 📄 List metadata and pagination-oriented item views
- 📦 ESM runtime and TypeScript declarations
- 🧩 Custom elements that integrate with the Arpadroid ecosystem

<div id="installation"></div>

## 📦 Installation

```bash
npm install @arpadroid/list-manager
```

Node.js 22.22 or newer and npm 10.9.3 or newer are supported. Install the package's peer dependencies along with it:

```bash
npm install @arpadroid/context @arpadroid/forms @arpadroid/i18n @arpadroid/lists @arpadroid/messages @arpadroid/navigation @arpadroid/resources @arpadroid/services @arpadroid/signals @arpadroid/tools @arpadroid/ui
```

## 🚀 Quick Start

Importing the package root registers the list custom elements:

```javascript
import '@arpadroid/list-manager';

const list = document.querySelector('#artists');
await list.promise;

const resource = list.listResource;
resource.mapItem(item => ({
    ...item,
    title: `${item.firstName} ${item.lastName}`
}));

await resource.setItems([
    { id: 1, firstName: 'Auguste', lastName: 'Rodin', movement: 'Modern' },
    { id: 2, firstName: 'Frida', lastName: 'Kahlo', movement: 'Surrealism' }
]);
```

A practical list combines search, sorting, views, pagination, information, and a list-item template:

```html
<list-manager
    id="artists"
    title="Artists"
    items-per-page="10"
    controls="search,sort,views,batchOperations,filters"
    views="grid,list,list-compact,grid-compact"
    has-info
    has-resource
>
    <arpa-zone name="sort-options">
        <nav-link param-value="title" icon-right="sort_by_alpha">Title</nav-link>
        <nav-link param-value="movement" icon-right="palette" default>Movement</nav-link>
    </arpa-zone>

    <arpa-zone name="batchOperations">
        <select-option value="delete" icon="delete">
            Delete
            <delete-dialog title="Delete items">
                <arpa-zone name="content">Are you sure you want to delete the selected items?</arpa-zone>
            </delete-dialog>
        </select-option>
    </arpa-zone>

    <template template-type="list-item" template-mode="append" truncate-lines="3">
        <arpa-zone name="tags">
            <tag-item icon="palette">{movement}</tag-item>
        </arpa-zone>
        <arpa-zone name="nav">
            <nav-link link="javascript:void(0)" icon-right="visibility">View</nav-link>
            <nav-link link="javascript:void(0)" icon-right="edit">Edit</nav-link>
        </arpa-zone>
    </template>
</list-manager>
```

The package root can also be imported for named component classes:

```javascript
import { ListManager, ListManagerItem, ListFilters } from '@arpadroid/list-manager';

const list = document.querySelector('list-manager');
console.log(list instanceof ListManager); // true
```

### Switch Views and Pagination

Use the public component methods after the element has rendered:

```javascript
await list.onRendered({ patient: true });
await list.setView('grid');

list.listResource.setPerPage(5);
list.listResource.setPage(2);
```

### Add a Custom Filter

The filters panel can contain an application-specific field. Register the field with the list resource so filtering updates the static items or a server request:

```html
<list-manager id="artists" controls="filters" has-resource>
    <arpa-zone name="listFiltersForm" prepend-content>
        <group-field id="filters-group" label="Filters" icon="filter_alt">
            <tag-field id="movement-filter" label="Movement"></tag-field>
        </group-field>
    </arpa-zone>
</list-manager>
```

```javascript
await list.onRendered({ patient: true });

const movementFilter = list.listResource.addFilter('movement-filter', {
    isRequestFilter: true,
    filter: (item, value) => !value?.length || value.includes(item.movement)
});

const form = list.querySelector('list-filters arpa-form');
const field = form.getField('movement-filter');
field.setOptions([
    { value: 'Modern', label: 'Modern' },
    { value: 'Surrealism', label: 'Surrealism' }
]);
field.on('change', value => movementFilter.update(value));
```

The package also exports a build/config subpath:

```javascript
import config from '@arpadroid/list-manager/arpadroid.config';
```

## 📖 API Reference

### Exported Classes

- `ListManager` - Main configurable list manager custom element
- `ListManagerItem` - Renderable list item custom element
- `ListControls` - Container for list controls
- `ListSearch` - Search control
- `ListSort` - Sorting control
- `ListViews` - Predefined/custom view control
- `ListFilters` - Filter UI and submit payload source
- `ListInfo` - List metadata and status display
- `BatchOperations` - Batch actions UI

The package exports TypeScript configuration types including `ListManagerConfigType`, `ListControlsConfigType`, `ListSearchConfigType`, `ListViewConfigType`, `ListViewsConfigType`, `ListSortConfigType`, `ListFiltersConfigType`, `ListFiltersSubmitPayloadType`, `ListManagerItemConfigType`, `ListInfoConfigType`, and `BatchOperationsConfigType`.

### Custom Elements

| Tag                 | Export            |
| ------------------- | ----------------- |
| `list-manager`      | `ListManager`     |
| `list-manager-item` | `ListManagerItem` |
| `list-controls`     | `ListControls`    |
| `list-search`       | `ListSearch`      |
| `list-sort`         | `ListSort`        |
| `list-views`        | `ListViews`       |
| `list-filters`      | `ListFilters`     |
| `list-info`         | `ListInfo`        |
| `batch-operations`  | `BatchOperations` |

## 🎯 Module Format and Types

The package is ESM-only (`"type": "module"`). The package root resolves to `dist/arpadroid-list-manager.js`, with TypeScript declarations at `dist/@types/types.compiled.d.ts`. The `@arpadroid/list-manager/arpadroid.config` subpath is provided for Arpadroid build configuration and is not a browser runtime API.

Custom-element registration is package initialization behavior, so the package declares `sideEffects: true`. Consumers need its peer dependencies in the browser and bundler environment. `@arpadroid/module` is a development/build dependency only and is not required by packed runtime metadata or declarations.

The included `custom-elements.json` manifest describes the package's web components.

## 🧑‍💻 Development

```bash
npm ci
npm run clean
npm run build
npm run check:types
npm run lint
npm test
```

The `prepublishOnly` script restores dependencies before running the build, type, lint, and test gates against the installed release environment.

## 🌟 Arpadroid Ecosystem

This package is part of the [Arpadroid ecosystem](https://github.com/arpadroid):

- [@arpadroid/ui](https://github.com/arpadroid/ui) - Core UI components and design system
- [@arpadroid/lists](https://github.com/arpadroid/lists) - List and pagination components
- [@arpadroid/forms](https://github.com/arpadroid/forms) - Form components
- [@arpadroid/context](https://github.com/arpadroid/context) - Context services
- [@arpadroid/tools](https://github.com/arpadroid/tools) - JavaScript utilities

## 🤝 Contributing

Issues and contribution requests should be submitted through the [repository issue tracker](https://github.com/arpadroid/list-manager/issues).

## 📄 License

MIT
