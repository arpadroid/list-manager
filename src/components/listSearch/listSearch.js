/**
 * @typedef {import('../listManagerItem/listManagerItem.types.js').ListManagerItemConfigType} ListManagerItemConfigType
 * @typedef {import('../listManager/listManager.types.js').ListManagerConfigType} ListManagerConfigType
 * @typedef {import('../listManager/listManager.js').default} ListManager
 * @typedef {import('./listSearch.types.js').ListSearchConfigType} ListSearchConfigType
 * @typedef {import('@arpadroid/resources').ListResource} ListResource
 * @typedef {import('@arpadroid/forms').SearchField} SearchField
 * @typedef {import('@arpadroid/forms').SelectCombo} SelectCombo
 * @typedef {import('@arpadroid/forms').FormComponent} FormComponent
 * @typedef {import('@arpadroid/resources').ListFilter} ListFilter
 * @typedef {import('@arpadroid/services').Router} Router
 */

import { editURL, SearchTool, defineCustomElement } from '@arpadroid/tools';
import { ArpaElement, getArpaElementMatch } from '@arpadroid/ui';

const html = String.raw;
class ListSearch extends ArpaElement {
    /** @type {ListSearchConfigType} */
    _config = this._config;
    //////////////////////////
    // #region INITIALIZATION
    //////////////////////////

    /**
     * Default component config.
     * @returns {ListSearchConfigType}
     */
    getDefaultConfig() {
        this.bind('_onSubmit', '_onSearch');
        return {
            hasMiniSearch: true,
            searchSelector: '.listItem__title'
        };
    }

    async $initializeProperties() {
        this.list = /** @type {ListManager | null} */ (
            getArpaElementMatch(this, element => element.classList.contains('arpaList'))
        );
        /** @type {Router | undefined} */
        this.router = this.list?.getRouter();
        /** @type {ListResource | undefined} */
        this.listResource = this.list?.listResource;
        /** @type {ListFilter | undefined} searchFilter */
        this.searchFilter = this?.listResource?.getSearchFilter();
        this.urlParam = this.searchFilter?.getUrlName();
        return true;
    }

    // #endregion

    ////////////////////
    // #region ACCESSORS
    ////////////////////

    getFiltersWrapper() {
        return this.list?.querySelector('.list__filtersMenu');
    }

    getSearchPlaceholder() {
        return this.list?.getProp('search-placeholder') || this.getProp('placeholder') || 'Search';
    }

    // #endregion

    ////////////////////
    // #region RENDERING
    ////////////////////

    $renderTemplate() {
        return html`
            <arpa-node name="form" tag="arpa-form" on-submit="{_onSubmit}" id="{formId}" variant="mini">
                <search-field
                    id="search"
                    has-mini-search="{hasMiniSearch}"
                    placeholder="{getSearchPlaceholder()}"
                    value="${this.searchFilter?.getValue()}"
                ></search-field>
            </arpa-node>
        `;
    }

    getTemplateVars() {
        return {
            id: this.id,
            formId: `${this.list?.getProp('id')}-list-search-form`
        };
    }

    async $initializeNodes() {
        await super.$initializeNodes();
        /** @type {FormComponent | null} */
        this.form = /** @type {FormComponent | null} */ (this.nodes.form);
        if (!this.form) return true;
        await this.form?.onRendered?.();
        this.searchField = /** @type {SearchField | null} */ (this.form?.getField?.('search'));
        await this.searchField?.promise;
        this.listSort = this.querySelector('list-sort');
        return true;
    }

    async $onComplete() {
        if (!this.searchFilter) {
            return true;
        }
        if (this.searchField?.input instanceof HTMLInputElement) {
            this.search = new SearchTool(this.searchField?.input, {
                container: this.list?.itemsNode,
                searchSelector: this.getProp('search-selector'),
                debounceDelay: this.getProp('debounce-search'),
                hideNonMatches: false,
                getNodes: () => Array.from(this.list?.itemsNode?.querySelectorAll('list-manager-item') || [])
            });
        }
        this.searchField?.setValue(this.searchFilter.getValue());
        this.searchFilter.on('change', value => this.searchField?.setValue(value));
        return true;
    }

    // #endregion
    /**
     * Called when the form is submitted.
     * @returns {boolean}
     */
    _onSubmit() {
        this._onSearch();
        const searchValue = this.searchField?.getValue() || '';
        if (typeof this._config.onSubmit === 'function') {
            this._config.onSubmit(String(searchValue));
        }
        return true;
    }

    async _onSearch() {
        if (this.searchFilter) {
            const searchValue = this.searchField?.getValue() || '';
            this.searchFilter.setValue(searchValue);
            if (this.router) {
                const url = editURL(this.router.getRoute(), {
                    [this.list?.getParamName('search') || 'search']: searchValue,
                    [this.list?.getParamName('page') || 'page']: 1
                });
                await this.router.go(url);
            }

            this.list?.fetchPromise && (await this.list.fetchPromise);
            await this.list?.waitForNodes(this.list.nodes, { onRendered: true });
            await this.list?.promise;
            await this.list?.onRendered();
            await new Promise(resolve => setTimeout(resolve, 100));
            this.search?.doSearch();
        }
    }
}
defineCustomElement('list-search', ListSearch);

export default ListSearch;
