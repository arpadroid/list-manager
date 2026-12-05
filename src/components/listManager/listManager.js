/**
 * @typedef {import('./listManager.types.js').ListManagerConfigType} ListManagerConfigType
 * @typedef {import('@arpadroid/messages').Messages} Messages
 * @typedef {import('@arpadroid/services').Router} Router
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('@arpadroid/forms').FieldOptionConfigType} FieldOptionConfigType
 * @typedef {import('../listSort/listSort.js').default} ListSort
 */

import { defineCustomElement, ucFirst, mergeObjects, editURL } from '@arpadroid/tools';
import { dummySignal, dummyListener, observerMixin } from '@arpadroid/tools';
import { getService } from '@arpadroid/context';
import { getArpaElementWithTag } from '@arpadroid/ui';
import { List } from '@arpadroid/lists';
import ListControls from '../listControls/listControls.js';
import ListManagerItem from '../listManagerItem/listManagerItem.js';

const html = String.raw;
class ListManager extends List {
    /** @type {ListManagerConfigType} */
    _config = this._config;

    ///////////////////////////
    // #region Initialization
    ///////////////////////////

    /**
     * Returns the default configuration for this component.
     * @returns {ListManagerConfigType}
     */
    getDefaultConfig() {
        const defaults = super.getDefaultConfig();
        /** @type {ListManagerConfigType} */
        const conf = {
            className: 'arpaList',
            controls: ['search', 'sort', 'views', 'batchOperations', 'filters'],
            controlsComponent: 'list-controls',
            hasControls: undefined,
            hasInfo: false,
            hasItemsTransition: true,
            hasMessages: false,
            hasMiniSearch: true,
            itemComponent: ListManagerItem,
            itemTag: 'list-manager-item',
            nodesConfig: super.getNodesConfig(),
            paramNamespace: '',
            perPageParam: 'perPage',
            searchParam: 'search',
            showResultsText: true,
            sortByParam: 'sortBy',
            sortDefault: undefined,
            sortDirParam: 'sortDir',
            sortOptions: [],
            tagName: 'list-manager'
        };
        return mergeObjects(defaults, conf);
    }

    $initialize() {
        this.signal = dummySignal;
        this.on = dummyListener;
        observerMixin(this);
        super.$initialize();
        const filterValue = this.getViewFilter()?.getValue();
        if (filterValue && typeof filterValue === 'string') {
            this.setView(filterValue);
        }
    }

    $renderBlueprint() {
        return html`
            ${super.$renderBlueprint()}
            <arpa-node
                name="controls"
                tag="${this.getProp('controlsComponent')}"
                can-render="hasControls()"
                controls="${this.getArrayProp('controls')?.toString() || ''}"
            ></arpa-node>

            <arpa-node name="info" tag="list-info" can-render="hasInfo"> </arpa-node>

            <arpa-node name="messages" tag="arpa-messages" id="{id}-messages" can-render="hasMessages"></arpa-node>
        `;
    }

    $renderTemplate() {
        return html`{header}{controls}{info}{messages}{body}{footer}`;
    }

    /**
     * Sets the configuration for the component.
     * @param {ListManagerConfigType} config
     * @returns {ListManagerConfigType}
     * @throws {Error} If the component has no id.
     */
    setConfig(config = {}) {
        super.setConfig(config);
        if (this.hasResource()) {
            /** @type {Router} */
            this.router = this.getRouter();
        }
        return this._config;
    }

    instantiateResource(id = this.getProp('id')) {
        return super.instantiateResource(id, {
            router: this.router
        });
    }

    _initializeTemplates() {
        super._initializeTemplates();
        this.viewTemplates = this._selectViewTemplates();
        this.viewTemplates.forEach(template => template.remove());
    }

    // #endregion

    /////////////////
    // #region has
    /////////////////

    /**
     * Returns true if the list has any controls enabled.
     * @returns {boolean}
     */
    hasControls() {
        const { hasControls } = this._config;
        if (typeof hasControls === 'boolean') return hasControls;
        if (this.getControls().length < 1) return false;
        return !this.hasHeaderControls();
    }

    /**
     * Returns true if the list has a specific control.
     * @param {string} control
     * @returns {boolean}
     */
    hasControl(control) {
        if (this.getRenderMode() === 'minimal') return false;
        return this.getControls()?.includes(control);
    }

    hasHeaderControls() {
        const controls = this.getControls();
        return controls?.length === 1 && controls[0] !== 'search';
    }

    // #endregion

    /////////////////
    // #region Get
    /////////////////

    /**
     * Returns the parent list component from a given element.
     * @param {import('@arpadroid/ui').ArpaElement} element
     * @returns {ListManager | null}
     */
    static getList(element) {
        return /** @type {ListManager | null} */ (getArpaElementWithTag(element, 'list-manager'));
    }

    getTemplateVars() {
        return {
            ...super.getTemplateVars(),
            headerControls: this.renderHeaderControls()
        };
    }

    /**
     * Returns the router service.
     * @returns {Router}
     */
    getRouter() {
        return /** @type {Router} */ (this._config?.router || getService('router'));
    }

    /**
     * Returns the list of controls assigned to the list.
     * @returns {string[]}
     */
    getControls() {
        const arr = this.getArrayProp('controls');
        return Array.isArray(arr) ? arr : [];
    }

    /**
     * Returns the different options by which the list items can be sorted.
     * @returns {FieldOptionConfigType[]}
     */
    getSortOptions() {
        return this.getProp('sort-options');
    }

    /**
     * Returns the control element given its name.
     * @param {string} control
     * @returns {HTMLElement | null | undefined}
     */
    getControl(control) {
        return this.controls?.getControl(control);
    }

    /**
     * Returns the default sort option value.
     * @returns {string}
     */
    getSortDefault() {
        return this.getProp('sort-default');
    }

    // #endregion Get

    /////////////////
    // #region Set
    /////////////////

    /**
     * Sets the sort options for the list.
     * @param {FieldOptionConfigType[]} options
     * @param {string} defaultValue
     * @todo Fix finish this function. For starters FieldOptionConfigType is wrong.
     */
    async setSortOptions(options, defaultValue) {
        this._config.sortOptions = options;
        this._config.sortDefault = defaultValue;
        /**
         * @todo - Implement below functionality.
         */
        /** @type {ListSort | undefined} */
        // const listSort = /** @type {ListSort | undefined} */ (this.controls?.search?.listSort);
        // const sortField = listSort?.sortByMenu;
        // sortField?.setOptions(options, defaultValue);
    }

    // #endregion Set

    ////////////////////
    // #region Render
    ////////////////////

    renderHeaderControls() {
        if (!this.hasHeaderControls()) return '';
        /** @type {string[]} */
        const controls = /** @type {string[]} */ (this.getArrayProp('controls') || []);
        const control = controls?.[0];
        if (!control) return '';
        const fn = /** @type {keyof ListControls} */ (`render${ucFirst(control)}`);
        const method = /** @type {((...args: any[]) => string) | undefined} */ (ListControls.prototype[fn]);
        if (typeof method === 'function') return method(this);
        return '';
    }

    // #endregion Render

    //////////////////////
    // #region Lifecycle
    //////////////////////

    async $initializeNodes() {
        await super.$initializeNodes();
        this.controls = /** @type {ListControls} */ (this.nodes.controls);
        /** @type {Messages | null} */
        this.messages = /** @type {Messages} */ (this.nodes.messages);
        return true;
    }

    // #endregion Lifecycle

    ///////////////////
    // #region Events
    ///////////////////

    /**
     * Handles the pager change event.
     * @param {import('@arpadroid/ui').PagerCallbackPayloadType} payload
     */
    async onPagerChange(payload) {
        await super.onPagerChange(payload);
        const { page } = payload;
        const newURL = editURL(window.location.href, { [this.getParamName('page')]: String(page) });
        this.router?.go(newURL);
    }

    // #endregion Events

    //////////////////
    // #region Views
    //////////////////

    /**
     * Sets the view for the list.
     * @param {string} view
     */
    async setView(view) {
        await this.promise;
        this.resetScroll();
        this.initializeViewAttributes(view);
        this.getViewFilter()?.setValue(view);
        const itemNodes = /** @type {ListManagerItem[]} */ (this.getItemNodes() || []);
        itemNodes.forEach(item => item?.setView?.(view));
    }

    /**
     * Initializes view classes and attributes.
     * @param {string} view
     */
    initializeViewAttributes(view) {
        if (!view || typeof view !== 'string') return;
        const viewClasses = this.getViews().map(view => 'listView--' + view);
        this.classList.remove(...viewClasses);
        this.classList.add('listView--' + view);
        view === 'grid-compact' && this.classList.add('listView--grid');
        this.setAttribute('view', view);
    }

    /**
     * Returns the active view filter.
     * @returns {ListFilter | undefined}
     */
    getViewFilter() {
        return this.listResource?.getViewFilter({
            defaultValue: this.getProp('view') ?? 'list'
        });
    }

    getViews() {
        return this.getArrayProp('views') || [];
    }

    getView() {
        return this.getViewFilter()?.getValue() || this.getProp('view');
    }

    /**
     * Returns the view template for a given view.
     * @param {string} view
     * @returns {HTMLTemplateElement | undefined}
     */
    getViewTemplate(view) {
        return this.viewTemplates?.find(template => template.getAttribute('id') === view);
    }

    /**
     * Selects the view templates for the element.
     * @returns {HTMLTemplateElement[]} The selected view templates.
     */
    _selectViewTemplates() {
        return Array.from(this.querySelectorAll(':scope > template[template-type="view"]'));
    }

    // #endregion Views
}

defineCustomElement('list-manager', ListManager);

export default ListManager;
